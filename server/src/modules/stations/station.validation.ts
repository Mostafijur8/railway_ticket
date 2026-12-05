import { z } from 'zod';

export const createStationSchema = z.object({
  name: z.string().trim().min(2, 'Station name must be at least 2 characters').max(80),
  code: z
    .string()
    .trim()
    .min(2, 'Station code must be at least 2 characters')
    .max(10, 'Station code must contain at most 10 characters')
    .regex(/^[A-Za-z0-9]+$/, 'Station code may contain letters and numbers only')
    .transform((value) => value.toUpperCase()),
  city: z.string().trim().min(2, 'City name must be at least 2 characters').max(60),
  isActive: z.boolean().optional(),
});

export const updateStationSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    code: z
      .string()
      .trim()
      .min(2)
      .max(10)
      .regex(/^[A-Za-z0-9]+$/, 'Station code may contain letters and numbers only')
      .transform((value) => value.toUpperCase())
      .optional(),
    city: z.string().trim().min(2).max(60).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'Provide at least one field to update' });

export type CreateStationInput = z.infer<typeof createStationSchema>;
