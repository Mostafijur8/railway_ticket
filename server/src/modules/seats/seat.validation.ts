import { z } from 'zod';
import { objectIdSchema } from '../admin/admin.validation.js';

export const createSeatSchema = z.object({
  coach: objectIdSchema,
  number: z.string().trim().min(1, 'Seat number is required').max(10),
  isActive: z.boolean().optional(),
});

export const updateSeatSchema = z
  .object({
    coach: objectIdSchema.optional(),
    number: z.string().trim().min(1).max(10).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'Provide at least one field to update' });
