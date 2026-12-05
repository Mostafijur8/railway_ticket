import { Schema, model } from 'mongoose';
import { COACH_CLASSES } from '../coaches/coach.model.js';

export const TICKET_STATUSES = ['ISSUED', 'CANCELLED'] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

const issuedPassengerSchema = new Schema(
  {
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, default: 'OTHER' },
    seatNumber: { type: String, required: true },
    coachNumber: { type: String, required: true },
    class: { type: String, enum: COACH_CLASSES, required: true },
  },
  { _id: false },
);

const ticketSchema = new Schema(
  {
    ticketReference: { type: String, required: true, unique: true },
    booking: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    bookingReference: { type: String, required: true },
    userId: { type: String, required: true, index: true },
    payment: { type: Schema.Types.ObjectId, ref: 'Payment' },
    paymentReference: { type: String, default: '' },
    status: { type: String, enum: TICKET_STATUSES, default: 'ISSUED', index: true },
    trainName: { type: String, required: true },
    trainNumber: { type: String, required: true },
    routeName: { type: String, required: true },
    fromStationName: { type: String, required: true },
    toStationName: { type: String, required: true },
    journeyDate: { type: String, required: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    travelClass: { type: String, enum: COACH_CLASSES, required: true },
    passengers: { type: [issuedPassengerSchema], required: true },
    totalAmount: { type: Number, required: true },
    currency: { type: String, enum: ['BDT'], default: 'BDT' },
    issuedAt: { type: Date, default: Date.now },
    cancelledAt: { type: Date },
  },
  { timestamps: true },
);

ticketSchema.index({ userId: 1, createdAt: -1 });

export const Ticket = model('Ticket', ticketSchema);
