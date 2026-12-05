import { Schema, model } from 'mongoose';
import { PASSENGER_GENDERS } from '../bookings/booking.model.js';

const savedPassengerSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    age: { type: Number, required: true, min: 0, max: 120 },
    gender: { type: String, enum: PASSENGER_GENDERS, default: 'OTHER' },
  },
  { timestamps: true },
);

savedPassengerSchema.index({ userId: 1, createdAt: -1 });

export const SavedPassenger = model('SavedPassenger', savedPassengerSchema);
