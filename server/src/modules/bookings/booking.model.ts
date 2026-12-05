import { Schema, model } from 'mongoose';
import { COACH_CLASSES, type CoachClass } from '../coaches/coach.model.js';

export const BOOKING_STATUSES = [
  'INITIATED',
  'PENDING',
  'CONFIRMED',
  'FAILED',
  'CANCELLED',
  'EXPIRED',
  'RECONCILIATION_REQUIRED',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const BOOKING_PAYMENT_STATUSES = [
  'NOT_REQUIRED',
  'PENDING',
  'PROCESSING',
  'PAID',
  'FAILED',
  'REFUND_PENDING',
  'PARTIALLY_REFUNDED',
  'REFUNDED',
  'RECONCILIATION_REQUIRED',
] as const;
export type BookingPaymentStatus = (typeof BOOKING_PAYMENT_STATUSES)[number];

export const PASSENGER_GENDERS = ['MALE', 'FEMALE', 'OTHER'] as const;
export type PassengerGender = (typeof PASSENGER_GENDERS)[number];

const journeyPassengerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    age: { type: Number, required: true, min: 0, max: 120 },
    gender: { type: String, enum: PASSENGER_GENDERS, default: 'OTHER' },
    seatId: { type: Schema.Types.ObjectId, ref: 'Seat', required: true },
    seatNumber: { type: String, required: true },
    coachId: { type: Schema.Types.ObjectId, ref: 'Coach', required: true },
    coachNumber: { type: String, required: true },
    class: { type: String, enum: COACH_CLASSES, required: true },
  },
  { _id: false },
);

const bookingSchema = new Schema(
  {
    bookingReference: { type: String, required: true, unique: true },
    userId: { type: String, required: true, index: true },
    idempotencyKey: { type: String, required: true },
    schedule: { type: Schema.Types.ObjectId, ref: 'Schedule', required: true, index: true },
    train: { type: Schema.Types.ObjectId, ref: 'Train', required: true },
    trainName: { type: String, required: true },
    trainNumber: { type: String, required: true },
    trainType: { type: String, default: '' },
    route: { type: Schema.Types.ObjectId, ref: 'Route', required: true },
    routeName: { type: String, required: true },
    routeCode: { type: String, required: true },
    fromStation: { type: Schema.Types.ObjectId, ref: 'Station', required: true },
    fromStationName: { type: String, required: true },
    fromStationCode: { type: String, required: true },
    toStation: { type: Schema.Types.ObjectId, ref: 'Station', required: true },
    toStationName: { type: String, required: true },
    toStationCode: { type: String, required: true },
    journeyDate: { type: String, required: true, index: true },
    travelClass: { type: String, enum: COACH_CLASSES, required: true },
    fromSequence: { type: Number, required: true },
    toSequence: { type: Number, required: true },
    departureTime: { type: String, required: true },
    departureDayOffset: { type: Number, default: 0 },
    arrivalTime: { type: String, required: true },
    arrivalDayOffset: { type: Number, default: 0 },
    durationMinutes: { type: Number, required: true },
    distanceKm: { type: Number, required: true },
    passengerCount: { type: Number, required: true, min: 1, max: 6 },
    passengers: { type: [journeyPassengerSchema], required: true },
    baseFare: { type: Number, required: true, min: 0 },
    farePerPassenger: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ['BDT'], default: 'BDT' },
    status: { type: String, enum: BOOKING_STATUSES, default: 'INITIATED', index: true },
    paymentStatus: { type: String, enum: BOOKING_PAYMENT_STATUSES, default: 'PENDING' },
    expiresAt: { type: Date, required: true, index: true },
    confirmedAt: { type: Date },
    cancelledAt: { type: Date },
    failureReason: { type: String, default: '' },
  },
  { timestamps: true },
);

bookingSchema.index({ userId: 1, idempotencyKey: 1 }, { unique: true });
bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ status: 1, createdAt: -1 });

export type JourneyPassenger = {
  name: string;
  age: number;
  gender?: PassengerGender;
  seatId: Schema.Types.ObjectId | string;
  seatNumber: string;
  coachId: Schema.Types.ObjectId | string;
  coachNumber: string;
  class: CoachClass;
};

export const Booking = model('Booking', bookingSchema);
