import { Schema, model } from 'mongoose';
import { COACH_CLASSES } from '../coaches/coach.model.js';

const fareSchema = new Schema(
  {
    route: {
      type: Schema.Types.ObjectId,
      ref: 'Route',
      required: true,
    },
    class: {
      type: String,
      enum: COACH_CLASSES,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      enum: ['BDT'],
      default: 'BDT',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

fareSchema.index({ route: 1, class: 1 }, { unique: true });

export const Fare = model('Fare', fareSchema);
