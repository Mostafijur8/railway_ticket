import { z } from 'zod';
import { TRAIN_TYPES } from './train.model.js';

export const createTrainSchema = z.object({
  name: z.string().trim().min(2, 'Train name must be at least 2 characters').max(80),
  number: z
    .string()
    .trim()
    .min(1, 'Train number is required')
    .max(10, 'Train number must contain at most 10 characters')
    .regex(/^[A-Za-z0-9-]+$/, 'Train number may contain letters, numbers, and dashes only')
    .transform((value) => value.toUpperCase()),
  type: z.enum(TRAIN_TYPES).optional(),
  isActive: z.boolean().optional(),
});

export const updateTrainSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    number: z
      .string()
      .trim()
      .min(1)
      .max(10)
      .regex(/^[A-Za-z0-9-]+$/, 'Train number may contain letters, numbers, and dashes only')
      .transform((value) => value.toUpperCase())
      .optional(),
    type: z.enum(TRAIN_TYPES).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'Provide at least one field to update' });
