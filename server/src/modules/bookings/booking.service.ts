import { Types } from 'mongoose';
import { Booking, type BookingStatus, type JourneyPassenger } from './booking.model.js';
import { SeatOccupancy } from './seat-occupancy.model.js';
import { Payment } from '../payments/payment.model.js';
import { Ticket } from '../tickets/ticket.model.js';
import { Cancellation } from '../cancellations/cancellation.model.js';
import { getClassAvailability, getScheduleContext } from '../railway/railway.service.js';
import type { ScheduleContext, SeatCandidate } from '../railway/railway.types.js';
import { generateReference } from '../../utils/reference.js';
import { ServiceError } from '../../utils/service-error.js';
import type { CoachClass } from '../coaches/coach.model.js';
import type { PassengerGender } from './booking.model.js';

export const BOOKING_HOLD_MINUTES = 15;
export const MAX_PASSENGERS_PER_BOOKING = 6;

export type BookingPassengerInput = {
  name: string;
  age: number;
  gender?: PassengerGender;
};

export type CreateBookingInput = {
  scheduleId: string;
  fromStation: string;
  toStation: string;
  journeyDate: string;
  classCode: CoachClass;
  passengers: BookingPassengerInput[];
};

type ExpiredBooking = {
  _id: Types.ObjectId;
};

export async function createBooking(
  userId: string,
  input: CreateBookingInput,
  idempotencyKey: string,
): Promise<Record<string, unknown>> {
  const existing = await Booking.findOne({ userId, idempotencyKey }).lean();
  if (existing) return existing as unknown as Record<string, unknown>;

  const context = await getScheduleContext(
    input.scheduleId,
    input.fromStation,
    input.toStation,
    input.journeyDate,
  );
  const classes = await getClassAvailability(context);
  const selected = classes.find((entry) => entry.class === input.classCode);
  if (!selected) {
    throw new ServiceError(409, 'CLASS_NOT_AVAILABLE', 'The selected class is not available on this service');
  }
  if (selected.availableSeats < input.passengers.length) {
    throw new ServiceError(
      409,
      'SEAT_UNAVAILABLE',
      `Only ${selected.availableSeats} seat${selected.availableSeats === 1 ? ' is' : 's are'} available in this class`,
    );
  }

  const bookingId = new Types.ObjectId();
  const bookingReference = generateReference('BK');
  const expiresAt = new Date(Date.now() + BOOKING_HOLD_MINUTES * 60 * 1000);
  const allocated: SeatCandidate[] = [];

  try {
    for (const candidate of selected.seats) {
      if (allocated.length >= input.passengers.length) break;
      const acquired = await acquireSeat(context, bookingId, bookingReference, candidate, expiresAt);
      if (acquired) allocated.push(candidate);
    }

    if (allocated.length < input.passengers.length) {
      await releaseSeats(bookingId);
      throw new ServiceError(409, 'SEAT_UNAVAILABLE', 'Seats in this class were taken while your booking was being prepared. Try again.');
    }

    const passengers: JourneyPassenger[] = input.passengers.map((passenger, index) => ({
      name: passenger.name.trim(),
      age: passenger.age,
      gender: passenger.gender ?? 'OTHER',
      seatId: allocated[index].seatId,
      seatNumber: allocated[index].seatNumber,
      coachId: allocated[index].coachId,
      coachNumber: allocated[index].coachNumber,
      class: allocated[index].class,
    }));

    const booking = await Booking.create({
      _id: bookingId,
      bookingReference,
      userId,
      idempotencyKey,
      schedule: context.schedule._id,
      train: context.train._id,
      trainName: context.train.name,
      trainNumber: context.train.number,
      trainType: context.train.type,
      route: context.route._id,
      routeName: context.route.name,
      routeCode: context.route.code,
      fromStation: context.fromStop.station._id,
      fromStationName: context.fromStop.station.name,
      fromStationCode: context.fromStop.station.code,
      toStation: context.toStop.station._id,
      toStationName: context.toStop.station.name,
      toStationCode: context.toStop.station.code,
      journeyDate: context.journeyDate,
      travelClass: selected.class,
      fromSequence: context.fromStop.sequence,
      toSequence: context.toStop.sequence,
      departureTime: context.departureTime,
      departureDayOffset: context.departureDayOffset,
      arrivalTime: context.arrivalTime,
      arrivalDayOffset: context.arrivalDayOffset,
      durationMinutes: context.durationMinutes,
      distanceKm: context.distanceKm,
      passengerCount: passengers.length,
      passengers,
      baseFare: selected.baseFare,
      farePerPassenger: selected.fare,
      totalAmount: selected.fare * passengers.length,
      currency: 'BDT',
      status: 'PENDING',
      paymentStatus: 'PENDING',
      expiresAt,
    });

    return booking.toObject() as unknown as Record<string, unknown>;
  } catch (error) {
    await releaseSeats(bookingId);
    if (isDuplicateKeyError(error)) {
      const duplicate = await Booking.findOne({ userId, idempotencyKey }).lean();
      if (duplicate) return duplicate as unknown as Record<string, unknown>;
    }
    throw error;
  }
}

export async function expireStaleBookings(now = new Date()): Promise<number> {
  const stale = (await Booking.find({
    status: 'PENDING',
    expiresAt: { $lte: now },
  })
    .select('_id')
    .limit(200)
    .lean()) as unknown as ExpiredBooking[];

  let expired = 0;
  for (const booking of stale) {
    const updated = await Booking.findOneAndUpdate(
      { _id: booking._id, status: 'PENDING', expiresAt: { $lte: now } },
      { $set: { status: 'EXPIRED', paymentStatus: 'NOT_REQUIRED' } },
      { new: true },
    ).lean();
    if (!updated) continue;

    expired += 1;
    await releaseSeats(booking._id);
    await Payment.updateMany(
      { booking: booking._id, provider: 'DEMO', status: { $in: ['INITIATED', 'PENDING', 'PROCESSING'] } },
      { $set: { status: 'CANCELLED', failureReason: 'Booking payment window expired' } },
    );
    const livePayments = await Payment.updateMany(
      { booking: booking._id, provider: 'SSLCOMMERZ', status: { $in: ['INITIATED', 'PENDING', 'PROCESSING'] } },
      {
        $set: {
          status: 'RECONCILIATION_REQUIRED',
          failureReason: 'Booking hold expired before SSLCommerz payment could be confirmed',
        },
      },
    );
    const unresolvedLivePayment = livePayments.modifiedCount > 0
      || Boolean(await Payment.exists({
        booking: booking._id,
        provider: 'SSLCOMMERZ',
        status: 'RECONCILIATION_REQUIRED',
      }));
    if (unresolvedLivePayment) {
      await Booking.updateOne(
        { _id: booking._id },
        { $set: { paymentStatus: 'RECONCILIATION_REQUIRED' } },
      );
    }
  }

  return expired;
}

export async function getBookingForUser(
  bookingId: string,
  userId: string,
  isAdmin: boolean,
): Promise<Record<string, unknown>> {
  const booking = await Booking.findById(bookingId).lean();
  if (!booking) throw new ServiceError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  if (!isAdmin && booking.userId !== userId) {
    throw new ServiceError(403, 'FORBIDDEN', 'You do not have access to this booking');
  }

  const [payments, ticket, cancellation] = await Promise.all([
    Payment.find({ booking: booking._id }).sort({ createdAt: -1 }).lean(),
    Ticket.findOne({ booking: booking._id }).lean(),
    Cancellation.findOne({ booking: booking._id }).lean(),
  ]);

  return {
    ...booking,
    id: booking._id.toString(),
    paymentDeadline: booking.expiresAt,
    payments: payments.map((payment) => ({ ...payment, id: payment._id.toString() })),
    ticket: ticket ? { ...ticket, id: ticket._id.toString() } : null,
    ticketId: ticket?._id.toString() ?? null,
    cancellation,
  } as unknown as Record<string, unknown>;
}

export async function listMyBookings(
  userId: string,
  options: { page: number; limit: number; status?: BookingStatus },
): Promise<{ bookings: unknown[]; pagination: { page: number; limit: number; totalItems: number; totalPages: number } }> {
  await expireStaleBookings();

  const filter: Record<string, unknown> = { userId };
  if (options.status) filter.status = options.status;

  const [bookings, totalItems] = await Promise.all([
    Booking.find(filter)
      .sort({ createdAt: -1 })
      .skip((options.page - 1) * options.limit)
      .limit(options.limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  const tickets = bookings.length
    ? await Ticket.find({ booking: { $in: bookings.map((booking) => booking._id) } })
        .select('_id booking ticketReference status')
        .lean()
    : [];
  const ticketByBooking = new Map(tickets.map((ticket) => [ticket.booking.toString(), ticket]));

  return {
    bookings: bookings.map((booking) => {
      const ticket = ticketByBooking.get(booking._id.toString());
      return {
        ...booking,
        ticketId: ticket?._id.toString() ?? null,
        ticketReference: ticket?.ticketReference ?? null,
        ticketStatus: ticket?.status ?? null,
      };
    }),
    pagination: {
      page: options.page,
      limit: options.limit,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / options.limit)),
    },
  };
}

export async function releaseSeats(bookingId: Types.ObjectId | string): Promise<void> {
  await SeatOccupancy.updateMany(
    { 'occupiedSegments.bookingId': bookingId },
    { $pull: { occupiedSegments: { bookingId } } },
  );
}

export async function confirmSeats(bookingId: Types.ObjectId | string): Promise<void> {
  await SeatOccupancy.updateMany(
    { 'occupiedSegments.bookingId': bookingId },
    { $set: { 'occupiedSegments.$[entry].expiresAt': null } },
    { arrayFilters: [{ 'entry.bookingId': bookingId }] },
  );
}

async function acquireSeat(
  context: ScheduleContext,
  bookingId: Types.ObjectId,
  bookingReference: string,
  seat: SeatCandidate,
  expiresAt: Date,
): Promise<boolean> {
  const now = new Date();
  const entries = context.segments.map((segment) => ({
    segment,
    bookingId,
    bookingReference,
    expiresAt,
  }));

  try {
    await SeatOccupancy.findOneAndUpdate(
      {
        schedule: context.schedule._id,
        journeyDate: context.journeyDate,
        seat: seat.seatId,
        occupiedSegments: {
          $not: {
            $elemMatch: {
              segment: { $in: context.segments },
              $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
            },
          },
        },
      },
      {
        $setOnInsert: {
          schedule: context.schedule._id,
          journeyDate: context.journeyDate,
          seat: seat.seatId,
        },
        $push: { occupiedSegments: { $each: entries } },
      },
      { upsert: true, new: true },
    );
    return true;
  } catch (error) {
    if (isDuplicateKeyError(error)) return false;
    throw error;
  }
}

function isDuplicateKeyError(error: unknown): error is { code: number } {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}
