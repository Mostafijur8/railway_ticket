import { Schema, model } from 'mongoose';

export const routeStopSchema = new Schema(
  {
    station: {
      type: Schema.Types.ObjectId,
      ref: 'Station',
      required: true,
    },
    sequence: {
      type: Number,
      required: true,
      min: 1,
    },
    distanceKm: {
      type: Number,
      required: true,
      min: 0,
    },
    arrivalOffsetMinutes: {
      type: Number,
      required: true,
      min: 0,
    },
    departureOffsetMinutes: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false },
);

const routeSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      unique: true,
      maxlength: 20,
    },
    stops: {
      type: [routeStopSchema],
      required: true,
      validate: {
        validator: (stops: unknown[]) => Array.isArray(stops) && stops.length >= 2,
        message: 'A route must contain at least two stops',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export const Route = model('Route', routeSchema);
