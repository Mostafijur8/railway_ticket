import { z } from 'zod';
import { objectIdSchema } from '../admin/admin.validation.js';
import { COACH_CLASSES } from '../coaches/coach.model.js';

export const createFareSchema = z.object({
  route: objectIdSchema,
  class: z.enum(COACH_CLASSES),
  amount: z.coerce.number().min(0, 'Fare cannot be negative').max(1_000_000),
  currency: z.literal('BDT').optional(),
  isActive: z.boolean().optional(),
});

export const updateFareSchema = z
  .object({
    route: objectIdSchema.optional(),
    class: z.enum(COACH_CLASSES).optional(),
    amount: z.coerce.number().min(0).max(1_000_000).optional(),
    currency: z.literal('BDT').optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'Provide at least one field to update' });
