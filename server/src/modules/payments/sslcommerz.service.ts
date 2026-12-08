import { z } from 'zod';
import { environment } from '../../config/environment.js';
import { Booking } from '../bookings/booking.model.js';
import { confirmSeats, expireStaleBookings } from '../bookings/booking.service.js';
import { User } from '../users/user.model.js';
import { issueTicketForBooking } from '../tickets/ticket.service.js';
import { generateReference } from '../../utils/reference.js';
import { ServiceError } from '../../utils/service-error.js';
import { Payment } from './payment.model.js';
import type { PaymentMode } from './payment.model.js';

const activePaymentStatuses = ['INITIATED', 'PENDING', 'PROCESSING', 'RECONCILIATION_REQUIRED'] as const;
const callbackSchema = z.object({
  tran_id: z.string().trim().min(1).max(30),
  val_id: z.string().trim().min(1).max(50).optional(),
  status: z.string().trim().max(20).optional(),
});

const validationResponseSchema = z.object({
  status: z.string().optional(),
  tran_id: z.string().optional(),
  val_id: z.string().optional(),
  amount: z.union([z.string(), z.number()]).optional(),
  currency_type: z.string().optional(),
  currency: z.string().optional(),
  risk_level: z.union([z.string(), z.number()]).optional(),
  bank_tran_id: z.string().optional(),
});

type SslCommerzValidation = z.infer<typeof validationResponseSchema>;

export function isExpectedSslCommerzGatewayUrl(value: string, mode: 'sandbox' | 'live'): boolean {
  try {
    const url = new URL(value);
    const expectedHost = mode === 'live' ? 'securepay.sslcommerz.com' : 'sandbox.sslcommerz.com';
    return url.protocol === 'https:' && url.hostname === expectedHost;
  } catch {
    return false;
  }
}

export function matchesSslCommerzPayment(
  validation: SslCommerzValidation,
  expected: { transactionReference: string; validationId: string; amount: number; currency: string },
): boolean {
  const validStatus = validation.status === 'VALID' || validation.status === 'VALIDATED';
  const amountMatches = Number.isFinite(Number(validation.amount))
    && Number(validation.amount).toFixed(2) === expected.amount.toFixed(2);
  return validStatus
    && amountMatches
    && (validation.currency_type ?? validation.currency) === expected.currency
    && validation.tran_id === expected.transactionReference
    && (!validation.val_id || validation.val_id === expected.validationId);
}

type BillingDetails = {
  address: string;
  city: string;
  postcode: string;
};

function getSslCommerzSettings() {
  const { SSLCOMMERZ_STORE_ID, SSLCOMMERZ_STORE_PASSWORD, SSLCOMMERZ_CALLBACK_BASE_URL, CLIENT_PUBLIC_URL } =
    environment;
  if (!SSLCOMMERZ_STORE_ID || !SSLCOMMERZ_STORE_PASSWORD || !SSLCOMMERZ_CALLBACK_BASE_URL || !CLIENT_PUBLIC_URL) {
    throw new ServiceError(503, 'PAYMENT_PROVIDER_NOT_CONFIGURED', 'SSLCommerz is not fully configured');
  }
  const baseUrl = environment.SSLCOMMERZ_MODE === 'live'
    ? 'https://securepay.sslcommerz.com'
    : 'https://sandbox.sslcommerz.com';
  return {
    storeId: SSLCOMMERZ_STORE_ID,
    storePassword: SSLCOMMERZ_STORE_PASSWORD,
    callbackBaseUrl: SSLCOMMERZ_CALLBACK_BASE_URL.replace(/\/$/, ''),
    clientPublicUrl: CLIENT_PUBLIC_URL.replace(/\/$/, ''),
    apiBaseUrl: baseUrl,
    mode: (environment.SSLCOMMERZ_MODE === 'live' ? 'LIVE' : 'SANDBOX') as PaymentMode,
  };
}

export function getPaymentProviderSettings(): { provider: 'DEMO' | 'SSLCOMMERZ'; mode: 'DEMO' | 'SANDBOX' | 'LIVE' } {
  if (environment.PAYMENT_PROVIDER === 'DEMO') return { provider: 'DEMO', mode: 'DEMO' };
  const { mode } = getSslCommerzSettings();
  return { provider: 'SSLCOMMERZ', mode };
}

export async function initiateSslCommerzPayment(
  userId: string,
  bookingId: string,
  billing: BillingDetails,
): Promise<Record<string, unknown>> {
  const settings = getSslCommerzSettings();
  await expireStaleBookings();

  const booking = await Booking.findById(bookingId).lean();
  if (!booking) throw new ServiceError(404, 'BOOKING_NOT_FOUND', 'Booking not found');
  if (booking.userId !== userId) throw new ServiceError(403, 'FORBIDDEN', 'You do not have access to this booking');
  if (booking.status !== 'PENDING' || booking.expiresAt <= new Date()) {
    throw new ServiceError(409, 'BOOKING_NOT_PAYABLE', 'This booking is no longer available for payment');
  }
  if (booking.currency !== 'BDT' || booking.totalAmount < 10 || booking.totalAmount > 500_000) {
    throw new ServiceError(400, 'INVALID_PAYMENT_AMOUNT', 'SSLCommerz accepts BDT payments from 10 to 500000');
  }

  const existing = await Payment.findOne({
    booking: booking._id,
    status: { $in: activePaymentStatuses },
  }).sort({ createdAt: -1 }).lean();
  if (existing) {
    if (existing.provider !== 'SSLCOMMERZ') {
      throw new ServiceError(409, 'PAYMENT_ALREADY_STARTED', 'Another payment attempt is still active for this booking');
    }
    if (existing.gatewayPageUrl) {
      return {
        paymentId: existing._id.toString(),
        bookingId: booking._id.toString(),
        mode: existing.mode,
        gatewayUrl: existing.gatewayPageUrl,
      };
    }
    throw new ServiceError(
      409,
      'PAYMENT_REQUIRES_REVIEW',
      'The previous payment attempt is being reconciled. Contact support before trying again.',
    );
  }

  const user = await User.findById(userId).select('name email phone').lean();
  if (!user) throw new ServiceError(404, 'USER_NOT_FOUND', 'Account information was not found');
  if (!user.email || !user.phone || !billing.address.trim() || !billing.city.trim() || !billing.postcode.trim()) {
    throw new ServiceError(400, 'BILLING_DETAILS_REQUIRED', 'Complete your billing name, email, phone, and address');
  }

  const payment = await Payment.create({
    paymentReference: generateReference('PAY'),
    transactionReference: generateReference('TXN'),
    booking: booking._id,
    bookingReference: booking.bookingReference,
    userId,
    provider: 'SSLCOMMERZ',
    mode: settings.mode,
    amount: booking.totalAmount,
    currency: booking.currency,
    status: 'INITIATED',
    initiatedAt: new Date(),
  });

  const callbackBase = `${settings.callbackBaseUrl}/api/v1/payments/sslcommerz`;
  const form = new URLSearchParams({
    store_id: settings.storeId,
    store_passwd: settings.storePassword,
    total_amount: booking.totalAmount.toFixed(2),
    currency: booking.currency,
    tran_id: payment.transactionReference,
    product_category: 'Travel',
    product_name: `Railway booking ${booking.bookingReference}`,
    product_profile: 'non-physical-goods',
    shipping_method: 'NO',
    success_url: `${callbackBase}/success`,
    fail_url: `${callbackBase}/fail`,
    cancel_url: `${callbackBase}/cancel`,
    ipn_url: `${callbackBase}/ipn`,
    cus_name: user.name,
    cus_email: user.email,
    cus_phone: user.phone,
    cus_add1: billing.address.trim(),
    cus_city: billing.city.trim(),
    cus_postcode: billing.postcode.trim(),
    cus_country: 'Bangladesh',
    num_of_item: String(booking.passengerCount),
    value_a: payment._id.toString(),
    value_b: booking._id.toString(),
  });

  let gatewayResponse: Response;
  try {
    gatewayResponse = await fetch(`${settings.apiBaseUrl}/gwprocess/v4/api.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    await markInitiationUncertain(payment.id, booking._id.toString());
    throw new ServiceError(
      503,
      'PAYMENT_PROVIDER_UNAVAILABLE',
      'Payment could not be confirmed as started. Do not retry until this attempt is reviewed.',
    );
  }

  let responseBody: unknown;
  try {
    responseBody = await gatewayResponse.json();
  } catch {
    await markInitiationFailed(payment.id, booking._id.toString());
    throw new ServiceError(502, 'INVALID_PAYMENT_PROVIDER_RESPONSE', 'SSLCommerz returned an invalid response');
  }

  const gatewayResult = z.object({
    status: z.string().optional(),
    failedreason: z.string().optional(),
    GatewayPageURL: z.string().url().optional(),
    sessionkey: z.string().optional(),
  }).safeParse(responseBody);
  if (!gatewayResponse.ok || !gatewayResult.success || gatewayResult.data.status !== 'SUCCESS' || !gatewayResult.data.GatewayPageURL) {
    await markInitiationFailed(payment.id, booking._id.toString());
    throw new ServiceError(
      502,
      'PAYMENT_PROVIDER_REJECTED',
      gatewayResult.success && gatewayResult.data.failedreason
        ? `SSLCommerz could not start payment: ${gatewayResult.data.failedreason}`
        : 'SSLCommerz could not start payment',
    );
  }

  if (!isExpectedSslCommerzGatewayUrl(gatewayResult.data.GatewayPageURL, environment.SSLCOMMERZ_MODE)) {
    await markInitiationFailed(payment.id, booking._id.toString());
    throw new ServiceError(502, 'INVALID_PAYMENT_GATEWAY_URL', 'SSLCommerz returned an unexpected payment URL');
  }
  const gatewayUrl = new URL(gatewayResult.data.GatewayPageURL);

  await Payment.updateOne(
    { _id: payment._id },
    {
      $set: {
        status: 'PENDING',
        providerSessionId: gatewayResult.data.sessionkey ?? '',
        gatewayPageUrl: gatewayUrl.toString(),
      },
    },
  );
  await Booking.updateOne(
    { _id: booking._id, status: 'PENDING' },
    { $set: { paymentStatus: 'PROCESSING' } },
  );

  return {
    paymentId: payment._id.toString(),
    bookingId: booking._id.toString(),
    mode: settings.mode,
    gatewayUrl: gatewayUrl.toString(),
  };
}

export async function processSslCommerzNotification(body: unknown): Promise<{
  paymentId: string;
  bookingId: string;
  status: string;
  ticketId?: string;
}> {
  const callback = callbackSchema.parse(body);
  const payment = await Payment.findOne({
    transactionReference: callback.tran_id,
    provider: 'SSLCOMMERZ',
  });
  if (!payment) throw new ServiceError(404, 'PAYMENT_NOT_FOUND', 'Payment reference was not found');

  if (payment.status === 'SUCCESS') {
    return { paymentId: payment.id, bookingId: String(payment.booking), status: payment.status };
  }
  if (!callback.val_id) {
    return {
      paymentId: payment.id,
      bookingId: String(payment.booking),
      status: payment.status,
    };
  }

  const settings = getSslCommerzSettings();
  const validationUrl = new URL(`${settings.apiBaseUrl}/validator/api/validationserverAPI.php`);
  validationUrl.search = new URLSearchParams({
    val_id: callback.val_id,
    store_id: settings.storeId,
    store_passwd: settings.storePassword,
    format: 'json',
  }).toString();

  let validationResponse: Response;
  try {
    validationResponse = await fetch(validationUrl, { signal: AbortSignal.timeout(12_000) });
  } catch {
    throw new ServiceError(503, 'PAYMENT_VALIDATION_UNAVAILABLE', 'SSLCommerz transaction verification is temporarily unavailable');
  }

  let validationBody: unknown;
  try {
    validationBody = await validationResponse.json();
  } catch {
    throw new ServiceError(502, 'INVALID_PAYMENT_VALIDATION_RESPONSE', 'SSLCommerz returned an invalid verification response');
  }
  const validation = validationResponseSchema.safeParse(validationBody);
  if (!validationResponse.ok || !validation.success) {
    throw new ServiceError(502, 'INVALID_PAYMENT_VALIDATION_RESPONSE', 'SSLCommerz returned an invalid verification response');
  }

  const verified = validation.data;
  const validStatus = verified.status === 'VALID' || verified.status === 'VALIDATED';

  if (!validStatus) {
    if (['FAILED', 'CANCELLED', 'EXPIRED', 'UNATTEMPTED'].includes(verified.status ?? '')) {
      payment.status = verified.status === 'CANCELLED' ? 'CANCELLED' : 'FAILED';
      payment.verificationStatus = 'REJECTED';
      payment.failureReason = `SSLCommerz status: ${verified.status}`;
      payment.completedAt = new Date();
      await payment.save();
      await Booking.updateOne(
        { _id: payment.booking, status: 'PENDING' },
        { $set: { paymentStatus: 'FAILED' } },
      );
    }
    return { paymentId: payment.id, bookingId: String(payment.booking), status: payment.status };
  }

  if (!matchesSslCommerzPayment(verified, {
    transactionReference: payment.transactionReference,
    validationId: callback.val_id,
    amount: payment.amount,
    currency: payment.currency,
  })) {
    await markPaymentForReview(payment.id, String(payment.booking), 'SSLCommerz validation data did not match the stored payment');
    throw new ServiceError(409, 'PAYMENT_REQUIRES_REVIEW', 'Payment verification did not match the booking. Contact support.');
  }

  if (String(verified.risk_level ?? '0') !== '0') {
    await markPaymentForReview(payment.id, String(payment.booking), 'SSLCommerz marked this transaction as high risk');
    return { paymentId: payment.id, bookingId: String(payment.booking), status: 'RECONCILIATION_REQUIRED' };
  }

  const booking = await Booking.findById(payment.booking);
  if (!booking) {
    await markPaymentForReview(payment.id, String(payment.booking), 'Booking was not found after successful provider validation');
    throw new ServiceError(404, 'BOOKING_NOT_FOUND', 'Booking was not found for this verified payment');
  }

  if (booking.status === 'PENDING' && booking.expiresAt > new Date()) {
    const confirmed = await Booking.findOneAndUpdate(
      { _id: booking._id, status: 'PENDING', expiresAt: { $gt: new Date() } },
      { $set: { status: 'CONFIRMED', paymentStatus: 'PAID', confirmedAt: new Date() } },
      { new: true },
    );
    if (!confirmed) {
      await markPaymentForReview(payment.id, booking.id, 'Seat hold expired during payment verification');
      return { paymentId: payment.id, bookingId: booking.id, status: 'RECONCILIATION_REQUIRED' };
    }
  } else if (booking.status !== 'CONFIRMED' || booking.paymentStatus !== 'PAID') {
    await markPaymentForReview(payment.id, booking.id, 'Payment succeeded after the booking was no longer payable');
    return { paymentId: payment.id, bookingId: booking.id, status: 'RECONCILIATION_REQUIRED' };
  }

  payment.status = 'SUCCESS';
  payment.verificationStatus = 'VERIFIED';
  payment.providerTransactionId = verified.bank_tran_id ?? payment.transactionReference;
  payment.validationId = callback.val_id;
  payment.completedAt = new Date();
  payment.failureReason = '';
  await payment.save();

  await confirmSeats(payment.booking);
  const ticket = await issueTicketForBooking(payment.booking);
  return {
    paymentId: payment.id,
    bookingId: booking.id,
    ticketId: String(ticket._id),
    status: 'SUCCESS',
  };
}

export function getSslCommerzReturnUrl(paymentId: string, bookingId: string, outcome: string): string {
  const { clientPublicUrl } = getSslCommerzSettings();
  const query = new URLSearchParams({ paymentId, bookingId, outcome });
  return `${clientPublicUrl}/payment/result?${query}`;
}

async function markInitiationFailed(paymentId: string, bookingId: string): Promise<void> {
  await Payment.updateOne(
    { _id: paymentId, status: 'INITIATED' },
    { $set: { status: 'FAILED', failureReason: 'SSLCommerz did not accept the payment session', completedAt: new Date() } },
  );
  await Booking.updateOne(
    { _id: bookingId, status: 'PENDING' },
    { $set: { paymentStatus: 'FAILED' } },
  );
}

async function markInitiationUncertain(paymentId: string, bookingId: string): Promise<void> {
  await markPaymentForReview(paymentId, bookingId, 'SSLCommerz session creation result could not be confirmed');
}

async function markPaymentForReview(paymentId: string, bookingId: string, reason: string): Promise<void> {
  await Payment.updateOne(
    { _id: paymentId, status: { $ne: 'SUCCESS' } },
    {
      $set: {
        status: 'RECONCILIATION_REQUIRED',
        verificationStatus: 'NOT_VERIFIED',
        failureReason: reason,
        completedAt: new Date(),
      },
    },
  );
  await Booking.updateOne(
    { _id: bookingId, status: 'PENDING' },
    { $set: { paymentStatus: 'RECONCILIATION_REQUIRED' } },
  );
}
