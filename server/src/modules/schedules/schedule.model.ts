import { Schema, model } from 'mongoose';

const scheduleSchema = new Schema(
  {
    train: {
      type: Schema.Types.ObjectId,
      ref: 'Train',
      required: true,
    },
    route: {
      type: Schema.Types.ObjectId,
      ref: 'Route',
      required: true,
    },
    departureTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    daysOfWeek: {
      type: [Number],
      required: true,
      validate: {
        validator: (days: number[]) =>
          Array.isArray(days) && days.length > 0 && days.every((day) => Number.isInteger(day) && day >= 0 && day <= 6),
        message: 'Select at least one valid day of the week',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

scheduleSchema.index({ train: 1, route: 1, departureTime: 1 }, { unique: true });

export const Schedule = model('Schedule', scheduleSchema);
