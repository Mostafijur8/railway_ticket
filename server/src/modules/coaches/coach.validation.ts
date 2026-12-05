import { z } from 'zod';
import { objectIdSchema } from '../admin/admin.validation.js';
import { COACH_CLASSES } from './coach.model.js';

export const createCoachSchema = z.object({
  train: objectIdSchema,
  number: z
    .string()
    .trim()
    .min(1, 'Coach number is required')
    .max(20, 'Coach number must contain at most 20 characters')
    .transform((value) => value.toUpperCase()),
  class: z.enum(COACH_CLASSES),
  seatCount: z.coerce.number().int().min(1, 'A coach must have at least one seat').max(200),
  isActive: z.boolean().optional(),
});

export const updateCoachSchema = z
  .object({
    train: objectIdSchema.optional(),
    number: z.string().trim().min(1).max(20).transform((value) => value.toUpperCase()).optional(),
    class: z.enum(COACH_CLASSES).optional(),
    seatCount: z.coerce.number().int().min(1).max(200).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'Provide at least one field to update' });
