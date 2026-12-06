import { Booking } from '../bookings/booking.model.js';
import { confirmSeats, expireStaleBookings, releaseSeats } from '../bookings/booking.service.js';
import { Ticket } from '../tickets/ticket.model.js';
import { issueTicketForBooking } from '../tickets/ticket.service.js';
import { generateReference } from '../../utils/reference.js';
import { ServiceError } from '../../utils/service-error.js';
import { Payment } from './payment.model.js';

export const DEMO_PAYMENT_NOTICE =
  'Demo payment only. This application is not connected to an official Bangladesh Railway payment system.';

export async function initiateDemoPayment(
  userId: string,
  bookingId: string,
): Promise<Record<string, unknown>> {
  await expireStaleBookings();

  const booking = await Booking.findById(bookingId).lean();
  if (!booking) throw new ServiceError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  if (booking.userId !== userId) {
    throw new ServiceError(403, 'FORBIDDEN', 'You do not have access to this booking');
  }
  if (booking.status === 'CONFIRMED') {
    throw new ServiceError(
      409,
      'BOOKING_ALREADY_CONFIRMED',
      'This booking has already been paid and confirmed',
    );
  }
  if (booking.status !== 'PENDING') {
    throw new ServiceError(
      409,
      'BOOKING_NOT_PAYABLE',
      `Bookings with status ${booking.status} cannot be paid`,
    );
  }

  const existing = await Payment.findOne({
    booking: booking._id,
    status: { $in: ['INITIATED', 'PENDING', 'PROCESSING'] },
  })
    .sort({ createdAt: -1 })
    .lean();
  if (existing) {
    return toPaymentResponse(existing, booking);
  }

  const payment = await Payment.create({
    paymentReference: generateReference('PAY'),
    transactionReference: generateReference('TXN'),
    booking: booking._id,
    bookingReference: booking.bookingReference,
    userId,
    provider: 'DEMO',
    mode: 'DEMO',
    amount: booking.totalAmount,
    currency: booking.currency,
    status: 'PENDING',
    initiatedAt: new Date(),
  });

  await Booking.updateOne(
    { _id: booking._id, status: 'PENDING' },
    { $set: { paymentStatus: 'PROCESSING' } },
  );

  return toPaymentResponse(payment.toObject(), booking);
}

export async function confirmDemoPayment(
  userId: string,
  paymentId: string,
  isAdmin = false,
): Promise<Record<string, unknown>> {
  const payment = await Payment.findById(paymentId);
  if (!payment) throw new ServiceError(404, 'PAYMENT_NOT_FOUND', 'Payment not found');
  if (!isAdmin && payment.userId !== userId) {
    throw new ServiceError(403, 'FORBIDDEN', 'You do not have access to this payment');
  }
  if (payment.mode !== 'DEMO' || payment.provider !== 'DEMO') {
    throw new ServiceError(
      400,
      'LIVE_PAYMENT_NOT_SUPPORTED',
      'Only demo payments can be confirmed in this application',
    );
  }

  if (payment.status === 'SUCCESS') {
    const ticket = await Ticket.findOne({ booking: payment.booking }).lean();
    const booking = await Booking.findById(payment.booking).lean();
    return {
      payment,
      booking,
      ticket,
      ticketId: ticket?._id.toString() ?? null,
      notice: DEMO_PAYMENT_NOTICE,
    };
  }

  if (!['INITIATED', 'PENDING', 'PROCESSING'].includes(payment.status)) {
    throw new ServiceError(
      409,
      'PAYMENT_NOT_CONFIRMABLE',
      `Payments with status ${payment.status} cannot be confirmed`,
    );
  }

  const booking = await Booking.findById(payment.booking);
  if (!booking) throw new ServiceError(404, 'BOOKING_NOT_FOUND', 'Booking not found');

  if (booking.status !== 'CONFIRMED') {
    if (booking.status !== 'PENDING') {
      payment.status = 'CANCELLED';
      payment.failureReason = `Booking is ${booking.status}`;
      payment.completedAt = new Date();
      await payment.save();
      throw new ServiceError(409, 'BOOKING_NOT_PAYABLE', 'This booking can no longer be paid');
    }

    const now = new Date();
    const confirmed = await Booking.findOneAndUpdate(
      { _id: booking._id, status: 'PENDING', expiresAt: { $gt: now } },
      { $set: { status: 'CONFIRMED', paymentStatus: 'PAID', confirmedAt: now } },
      { new: true },
    );

    if (!confirmed) {
      const current = await Booking.findById(booking._id).lean();
      if (current && current.status === 'PENDING' && current.expiresAt <= now) {
        await Booking.updateOne(
          { _id: current._id, status: 'PENDING' },
          { $set: { status: 'EXPIRED', paymentStatus: 'NOT_REQUIRED' } },
        );
        await releaseSeats(current._id);
      }
      payment.status = 'CANCELLED';
      payment.failureReason = 'The seat hold expired before payment was confirmed';
      payment.completedAt = new Date();
      await payment.save();
      throw new ServiceError(
        409,
        'BOOKING_EXPIRED',
        'The seat hold expired before payment was confirmed',
      );
    }
  }

  payment.status = 'SUCCESS';
  payment.verificationStatus = 'VERIFIED';
  payment.providerTransactionId =
    payment.providerTransactionId || `DEMO-${payment.transactionReference}`;
  payment.completedAt = new Date();
  payment.failureReason = '';
  await payment.save();

  await confirmSeats(payment.booking);
  const ticket = await issueTicketForBooking(payment.booking);
  const confirmedBooking = await Booking.findById(payment.booking).lean();

  return {
    payment: payment.toObject(),
    booking: confirmedBooking,
    ticket,
    ticketId: String(ticket._id ?? ''),
    notice: DEMO_PAYMENT_NOTICE,
  };
}

export async function failDemoPayment(
  userId: string,
  paymentId: string,
  reason: string,
): Promise<Record<string, unknown>> {
  const payment = await Payment.findById(paymentId);
  if (!payment) throw new ServiceError(404, 'PAYMENT_NOT_FOUND', 'Payment not found');
  if (payment.userId !== userId) {
    throw new ServiceError(403, 'FORBIDDEN', 'You do not have access to this payment');
  }
  if (payment.mode !== 'DEMO') {
    throw new ServiceError(
      400,
      'LIVE_PAYMENT_NOT_SUPPORTED',
      'Only demo payments can be updated here',
    );
  }
  if (payment.status === 'SUCCESS') {
    throw new ServiceError(
      409,
      'PAYMENT_ALREADY_SUCCESSFUL',
      'A successful payment cannot be marked as failed',
    );
  }
  if (!['INITIATED', 'PENDING', 'PROCESSING'].includes(payment.status)) {
    return { payment: payment.toObject(), notice: DEMO_PAYMENT_NOTICE };
  }

  payment.status = 'FAILED';
  payment.failureReason = reason || 'Demo payment was declined by the passenger';
  payment.completedAt = new Date();
  await payment.save();

  await Booking.updateOne(
    { _id: payment.booking, status: 'PENDING' },
    { $set: { paymentStatus: 'FAILED' } },
  );

  return { payment: payment.toObject(), notice: DEMO_PAYMENT_NOTICE };
}

export async function getPaymentForUser(
  paymentId: string,
  userId: string,
  isAdmin: boolean,
): Promise<Record<string, unknown>> {
  const payment = await Payment.findById(paymentId).lean();
  if (!payment) throw new ServiceError(404, 'PAYMENT_NOT_FOUND', 'Payment not found');
  if (!isAdmin && payment.userId !== userId) {
    throw new ServiceError(403, 'FORBIDDEN', 'You do not have access to this payment');
  }
  const ticket = await Ticket.findOne({ booking: payment.booking }).lean();
  return { payment, ticket, ticketId: ticket?._id.toString() ?? null, notice: DEMO_PAYMENT_NOTICE };
}

function toPaymentResponse(
  payment: { _id: unknown },
  booking: { _id: unknown },
): Record<string, unknown> {
  return {
    payment,
    paymentId: String(payment._id),
    bookingId: String(booking._id),
    mode: 'DEMO',
    notice: DEMO_PAYMENT_NOTICE,
  };
}
