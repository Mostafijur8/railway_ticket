import { z } from 'zod';
import { objectIdSchema } from '../admin/admin.validation.js';

const departureTimeSchema = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Departure time must use HH:mm format');

const daysOfWeekSchema = z
  .array(z.coerce.number().int().min(0).max(6))
  .min(1, 'Select at least one day of the week')
  .transform((days) => [...new Set(days)].sort((left, right) => left - right));

export const createScheduleSchema = z.object({
  train: objectIdSchema,
  route: objectIdSchema,
  departureTime: departureTimeSchema,
  daysOfWeek: daysOfWeekSchema,
  isActive: z.boolean().optional(),
});

export const updateScheduleSchema = z
  .object({
    train: objectIdSchema.optional(),
    route: objectIdSchema.optional(),
    departureTime: departureTimeSchema.optional(),
    daysOfWeek: daysOfWeekSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'Provide at least one field to update' });
