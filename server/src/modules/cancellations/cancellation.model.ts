import { Schema, model } from 'mongoose';

export const CANCELLATION_STATUSES = [
  'REQUESTED',
  'PROCESSING',
  'APPROVED',
  'REJECTED',
  'COMPLETED',
  'FAILED',
] as const;
export type CancellationStatus = (typeof CANCELLATION_STATUSES)[number];

const cancellationSchema = new Schema(
  {
    cancellationReference: { type: String, required: true, unique: true },
    booking: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    bookingReference: { type: String, required: true },
    ticket: { type: Schema.Types.ObjectId, ref: 'Ticket' },
    userId: { type: String, required: true, index: true },
    reason: { type: String, maxlength: 500, default: '' },
    status: { type: String, enum: CANCELLATION_STATUSES, default: 'REQUESTED', index: true },
    refundAmount: { type: Number, default: 0, min: 0 },
    currency: { type: String, enum: ['BDT'], default: 'BDT' },
    requestedAt: { type: Date, default: Date.now },
    processedAt: { type: Date },
  },
  { timestamps: true },
);

cancellationSchema.index({ userId: 1, createdAt: -1 });

export const Cancellation = model('Cancellation', cancellationSchema);
