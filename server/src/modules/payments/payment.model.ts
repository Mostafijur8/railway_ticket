import { Schema, model } from 'mongoose';

export const PAYMENT_PROVIDERS = ['DEMO', 'BKASH', 'NAGAD', 'SSLCOMMERZ'] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const PAYMENT_STATUSES = [
  'INITIATED',
  'PENDING',
  'PROCESSING',
  'SUCCESS',
  'FAILED',
  'CANCELLED',
  'REFUNDED',
  'RECONCILIATION_REQUIRED',
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export const PAYMENT_MODES = ['DEMO', 'SANDBOX', 'LIVE'] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

export const PAYMENT_VERIFICATION_STATUSES = ['NOT_VERIFIED', 'VERIFIED', 'REJECTED'] as const;
export type PaymentVerificationStatus = (typeof PAYMENT_VERIFICATION_STATUSES)[number];

const paymentSchema = new Schema(
  {
    paymentReference: { type: String, required: true, unique: true },
    transactionReference: { type: String, required: true, unique: true },
    booking: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    bookingReference: { type: String, required: true },
    userId: { type: String, required: true, index: true },
    provider: { type: String, enum: PAYMENT_PROVIDERS, required: true },
    mode: { type: String, enum: PAYMENT_MODES, default: 'DEMO' },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ['BDT'], default: 'BDT' },
    status: { type: String, enum: PAYMENT_STATUSES, default: 'PENDING', index: true },
    verificationStatus: { type: String, enum: PAYMENT_VERIFICATION_STATUSES, default: 'NOT_VERIFIED' },
    providerTransactionId: { type: String, default: '' },
    providerSessionId: { type: String, default: '' },
    gatewayPageUrl: { type: String, default: '' },
    validationId: { type: String, default: '' },
    failureReason: { type: String, default: '' },
    initiatedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true },
);

paymentSchema.index({ booking: 1, createdAt: -1 });
paymentSchema.index({ status: 1, createdAt: -1 });

export const Payment = model('Payment', paymentSchema);
