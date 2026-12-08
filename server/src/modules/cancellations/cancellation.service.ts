import { Types } from 'mongoose';
import { Booking } from '../bookings/booking.model.js';
import { releaseSeats } from '../bookings/booking.service.js';
import { Payment } from '../payments/payment.model.js';
import { Ticket } from '../tickets/ticket.model.js';
import { journeyDateTime } from '../../utils/time.js';
import { generateReference } from '../../utils/reference.js';
import { ServiceError } from '../../utils/service-error.js';
import { Cancellation } from './cancellation.model.js';
import { Refund } from '../refunds/refund.model.js';

export const CANCELLATION_POLICY =
  'Cancellation is available until the scheduled departure time. Demo payments are refunded in full immediately. SSLCommerz refunds are not configured, so bookings paid through SSLCommerz cannot currently be cancelled in-app.';

export async function cancelBooking(
  userId: string,
  bookingId: string,
  reason: string,
): Promise<Record<string, unknown>> {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new ServiceError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  if (booking.userId !== userId) {
    throw new ServiceError(403, 'FORBIDDEN', 'You do not have access to this booking');
  }

  const existing = await Cancellation.findOne({ booking: bookingId }).lean();
  if (existing) return withRefund(existing);

  if (booking.status !== 'CONFIRMED') {
    throw new ServiceError(409, 'BOOKING_NOT_CANCELLABLE', `Bookings with status ${booking.status} cannot be cancelled`);
  }
  const successfulPayment = await Payment.findOne({ booking: booking._id, status: 'SUCCESS' })
    .sort({ createdAt: -1 })
    .lean();
  if (successfulPayment?.provider === 'SSLCOMMERZ') {
    throw new ServiceError(
      409,
      'LIVE_REFUND_NOT_CONFIGURED',
      'SSLCommerz refunds are not configured. Contact support before cancelling this booking.',
    );
  }

  const departure = journeyDateTime(
    booking.journeyDate,
    booking.departureTime,
    booking.departureDayOffset ?? 0,
  );
  if (departure.getTime() <= Date.now()) {
    throw new ServiceError(409, 'DEPARTURE_PASSED', 'This journey has already departed and can no longer be cancelled');
  }

  let cancellation;
  try {
    cancellation = await Cancellation.create({
      cancellationReference: generateReference('CXL'),
      booking: booking._id,
      bookingReference: booking.bookingReference,
      userId,
      reason,
      status: 'REQUESTED',
      currency: booking.currency,
      requestedAt: new Date(),
    });
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
      const duplicate = await Cancellation.findOne({ booking: bookingId }).lean();
      if (duplicate) return withRefund(duplicate);
    }
    throw error;
  }

  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'CONFIRMED' },
    {
      $set: {
        status: 'CANCELLED',
        paymentStatus: 'REFUND_PENDING',
        cancelledAt: new Date(),
      },
    },
    { new: true },
  );

  if (!cancelled) {
    cancellation.status = 'REJECTED';
    cancellation.processedAt = new Date();
    await cancellation.save();
    const current = await Booking.findById(booking._id).lean();
    if (current?.status === 'CANCELLED') {
      const duplicate = await Cancellation.findOne({ booking: booking._id }).lean();
      if (duplicate) return withRefund(duplicate);
    }
    throw new ServiceError(409, 'BOOKING_NOT_CANCELLABLE', 'This booking can no longer be cancelled');
  }

  await releaseSeats(booking._id);
  const ticket = await Ticket.findOneAndUpdate(
    { booking: booking._id },
    { $set: { status: 'CANCELLED', cancelledAt: new Date() } },
    { new: true },
  ).lean();
  if (ticket) cancellation.ticket = ticket._id;

  const payment = successfulPayment;

  let refund = null;
  if (payment) {
    refund = await Refund.create({
      refundReference: generateReference('RFD'),
      booking: booking._id,
      bookingReference: booking.bookingReference,
      payment: payment._id,
      paymentReference: payment.paymentReference,
      cancellation: cancellation._id,
      userId,
      amount: payment.amount,
      currency: payment.currency,
      method: 'DEMO',
      status: 'COMPLETED',
      requestedAt: new Date(),
      completedAt: new Date(),
    });

    await Payment.updateOne(
      { _id: payment._id },
      { $set: { status: 'REFUNDED' } },
    );
    await Booking.updateOne(
      { _id: booking._id },
      { $set: { paymentStatus: 'REFUNDED' } },
    );
  } else {
    await Booking.updateOne(
      { _id: booking._id },
      { $set: { paymentStatus: 'NOT_REQUIRED' } },
    );
  }

  cancellation.status = 'COMPLETED';
  cancellation.refundAmount = refund?.amount ?? 0;
  cancellation.processedAt = new Date();
  await cancellation.save();

  const enriched = await Cancellation.findById(cancellation._id).lean();
  return {
    cancellation: enriched,
    refund,
    ticket,
    policy: CANCELLATION_POLICY,
  };
}

export async function listMyCancellations(userId: string): Promise<unknown[]> {
  return Cancellation.find({ userId }).sort({ createdAt: -1 }).limit(100).lean();
}

export async function getCancellationForUser(
  cancellationId: string,
  userId: string,
  isAdmin: boolean,
): Promise<Record<string, unknown>> {
  const cancellation = await Cancellation.findById(cancellationId).lean();
  if (!cancellation) throw new ServiceError(404, 'CANCELLATION_NOT_FOUND', 'Cancellation not found');
  if (!isAdmin && cancellation.userId !== userId) {
    throw new ServiceError(403, 'FORBIDDEN', 'You do not have access to this cancellation');
  }
  return withRefund(cancellation);
}

async function withRefund(cancellation: { _id: Types.ObjectId | string; booking: unknown }): Promise<Record<string, unknown>> {
  const refund = await Refund.findOne({ cancellation: cancellation._id as Types.ObjectId }).lean();
  return {
    cancellation,
    refund,
    policy: CANCELLATION_POLICY,
  } as unknown as Record<string, unknown>;
}
