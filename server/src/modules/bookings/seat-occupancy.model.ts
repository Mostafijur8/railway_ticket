import { Schema, model } from 'mongoose';

const occupiedSegmentSchema = new Schema(
  {
    segment: { type: Number, required: true, min: 0 },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    bookingReference: { type: String, required: true },
    // null means the booking has been confirmed; a date is a temporary hold.
    expiresAt: { type: Date, default: null },
  },
  { _id: false },
);

const seatOccupancySchema = new Schema(
  {
    schedule: { type: Schema.Types.ObjectId, ref: 'Schedule', required: true },
    journeyDate: { type: String, required: true },
    seat: { type: Schema.Types.ObjectId, ref: 'Seat', required: true },
    occupiedSegments: { type: [occupiedSegmentSchema], default: [] },
  },
  { timestamps: true },
);

seatOccupancySchema.index({ schedule: 1, journeyDate: 1, seat: 1 }, { unique: true });
seatOccupancySchema.index({ schedule: 1, journeyDate: 1 });

export type OccupiedSegment = {
  segment: number;
  bookingId: Schema.Types.ObjectId;
  bookingReference: string;
  expiresAt: Date | null;
};

export const SeatOccupancy = model('SeatOccupancy', seatOccupancySchema);
