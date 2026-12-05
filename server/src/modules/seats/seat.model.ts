import { Schema, model } from 'mongoose';

const seatSchema = new Schema(
  {
    coach: {
      type: Schema.Types.ObjectId,
      ref: 'Coach',
      required: true,
    },
    number: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

seatSchema.index({ coach: 1, number: 1 }, { unique: true });

export const Seat = model('Seat', seatSchema);
