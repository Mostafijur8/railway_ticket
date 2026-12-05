import { Schema, model } from 'mongoose';

export const REFUND_STATUSES = ['REQUESTED', 'PROCESSING', 'COMPLETED', 'FAILED', 'REJECTED'] as const;
export type RefundStatus = (typeof REFUND_STATUSES)[number];

const refundSchema = new Schema(
  {
    refundReference: { type: String, required: true, unique: true },
    booking: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    bookingReference: { type: String, required: true },
    payment: { type: Schema.Types.ObjectId, ref: 'Payment', required: true, unique: true },
    paymentReference: { type: String, required: true },
    cancellation: { type: Schema.Types.ObjectId, ref: 'Cancellation', required: true },
    userId: { type: String, required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ['BDT'], default: 'BDT' },
    method: { type: String, enum: ['DEMO'], default: 'DEMO' },
    status: { type: String, enum: REFUND_STATUSES, default: 'COMPLETED', index: true },
    requestedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true },
);

refundSchema.index({ userId: 1, createdAt: -1 });

export const Refund = model('Refund', refundSchema);
