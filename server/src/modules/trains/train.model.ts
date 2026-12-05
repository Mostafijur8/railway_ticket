import { Schema, model } from 'mongoose';

export const TRAIN_TYPES = ['INTERCITY', 'MAIL_EXPRESS', 'EXPRESS', 'LOCAL', 'COMMUTER'] as const;
export type TrainType = (typeof TRAIN_TYPES)[number];

const trainSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    number: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      unique: true,
      maxlength: 10,
    },
    type: {
      type: String,
      enum: TRAIN_TYPES,
      default: 'INTERCITY',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export const Train = model('Train', trainSchema);
