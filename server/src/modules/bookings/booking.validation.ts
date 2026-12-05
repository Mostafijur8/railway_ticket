import { z } from 'zod';
import { COACH_CLASSES } from '../coaches/coach.model.js';
import { BOOKING_STATUSES, PASSENGER_GENDERS } from './booking.model.js';
import { objectIdSchema } from '../admin/admin.validation.js';
import { isPastJourneyDate, parseDateOnly } from '../../utils/time.js';
import { MAX_PASSENGERS_PER_BOOKING } from './booking.service.js';

const journeyDateSchema = z
  .string()
  .trim()
  .refine((value) => parseDateOnly(value) !== null, 'Journey date must use YYYY-MM-DD format')
  .refine((value) => !isPastJourneyDate(value), 'Journey date cannot be in the past');

const passengerSchema = z.object({
  name: z.string().trim().min(2, 'Passenger name is required').max(80),
  age: z.coerce.number().int().min(0, 'Passenger age cannot be negative').max(120),
  gender: z.enum(PASSENGER_GENDERS).optional(),
});

export const createBookingSchema = z.object({
  scheduleId: objectIdSchema,
  fromStation: objectIdSchema,
  toStation: objectIdSchema,
  journeyDate: journeyDateSchema,
  classCode: z.enum(COACH_CLASSES),
  passengers: z
    .array(passengerSchema)
    .min(1, 'At least one passenger is required')
    .max(MAX_PASSENGERS_PER_BOOKING, `A booking cannot contain more than ${MAX_PASSENGERS_PER_BOOKING} passengers`),
});

export const myBookingsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(BOOKING_STATUSES).optional(),
});

export const bookingParamsSchema = z.object({ id: objectIdSchema });
