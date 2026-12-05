import { Types } from 'mongoose';
import { Booking } from '../bookings/booking.model.js';
import { Payment } from '../payments/payment.model.js';
import { generateReference } from '../../utils/reference.js';
import { ServiceError } from '../../utils/service-error.js';
import { Ticket } from './ticket.model.js';

export async function issueTicketForBooking(
  bookingId: Types.ObjectId | string,
): Promise<Record<string, unknown>> {
  const booking = await Booking.findById(bookingId).lean();
  if (!booking) throw new ServiceError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  if (booking.status !== 'CONFIRMED') {
    throw new ServiceError(409, 'BOOKING_NOT_CONFIRMED', 'A ticket can only be issued for a confirmed booking');
  }

  const existing = await Ticket.findOne({ booking: booking._id }).lean();
  if (existing) return existing as unknown as Record<string, unknown>;

  const payment = await Payment.findOne({ booking: booking._id, status: 'SUCCESS' })
    .sort({ createdAt: -1 })
    .lean();

  try {
    const ticket = await Ticket.create({
      ticketReference: generateReference('TKT'),
      booking: booking._id,
      bookingReference: booking.bookingReference,
      userId: booking.userId,
      payment: payment?._id,
      paymentReference: payment?.paymentReference ?? '',
      status: 'ISSUED',
      trainName: booking.trainName,
      trainNumber: booking.trainNumber,
      routeName: booking.routeName,
      fromStationName: booking.fromStationName,
      toStationName: booking.toStationName,
      journeyDate: booking.journeyDate,
      departureTime: booking.departureTime,
      arrivalTime: booking.arrivalTime,
      travelClass: booking.travelClass,
      passengers: booking.passengers.map((passenger) => ({
        name: passenger.name,
        age: passenger.age,
        gender: passenger.gender ?? 'OTHER',
        seatNumber: passenger.seatNumber,
        coachNumber: passenger.coachNumber,
        class: passenger.class,
      })),
      totalAmount: booking.totalAmount,
      currency: booking.currency,
      issuedAt: new Date(),
    });
    return ticket.toObject() as unknown as Record<string, unknown>;
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
      const duplicate = await Ticket.findOne({ booking: booking._id }).lean();
      if (duplicate) return duplicate as unknown as Record<string, unknown>;
    }
    throw error;
  }
}

export async function getTicketForUser(
  ticketId: string,
  userId: string,
  isAdmin: boolean,
): Promise<Record<string, unknown>> {
  const ticket = await Ticket.findById(ticketId).lean();
  if (!ticket) throw new ServiceError(404, 'TICKET_NOT_FOUND', 'Ticket not found');
  if (!isAdmin && ticket.userId !== userId) {
    throw new ServiceError(403, 'FORBIDDEN', 'You do not have access to this ticket');
  }
  return ticket as unknown as Record<string, unknown>;
}

export async function getTicketForBooking(
  bookingId: string,
  userId: string,
  isAdmin: boolean,
): Promise<Record<string, unknown>> {
  const ticket = await Ticket.findOne({ booking: bookingId }).lean();
  if (!ticket) throw new ServiceError(404, 'TICKET_NOT_FOUND', 'No ticket has been issued for this booking');
  if (!isAdmin && ticket.userId !== userId) {
    throw new ServiceError(403, 'FORBIDDEN', 'You do not have access to this ticket');
  }
  return ticket as unknown as Record<string, unknown>;
}
