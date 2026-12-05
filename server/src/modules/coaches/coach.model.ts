import { Schema, model } from 'mongoose';

export const COACH_CLASSES = ['AC_BERTH', 'AC_SEAT', 'SNIGDHA', 'F_BERTH', 'F_SEAT', 'SHOVAN', 'SHULOV'] as const;
export type CoachClass = (typeof COACH_CLASSES)[number];

const coachSchema = new Schema(
  {
    train: {
      type: Schema.Types.ObjectId,
      ref: 'Train',
      required: true,
    },
    number: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 20,
    },
    class: {
      type: String,
      enum: COACH_CLASSES,
      required: true,
    },
    seatCount: {
      type: Number,
      required: true,
      min: 1,
      max: 200,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

coachSchema.index({ train: 1, number: 1 }, { unique: true });

export const Coach = model('Coach', coachSchema);
