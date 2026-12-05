import { z } from 'zod';
import { objectIdSchema } from '../admin/admin.validation.js';
import { PASSENGER_GENDERS } from '../bookings/booking.model.js';

export const savedPassengerParamsSchema = z.object({ id: objectIdSchema });

export const createSavedPassengerSchema = z.object({
  name: z.string().trim().min(2, 'Passenger name is required').max(80),
  age: z.coerce.number().int().min(0, 'Passenger age cannot be negative').max(120),
  gender: z.enum(PASSENGER_GENDERS).optional(),
});

export const updateSavedPassengerSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    age: z.coerce.number().int().min(0).max(120).optional(),
    gender: z.enum(PASSENGER_GENDERS).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'Provide at least one field to update' });
