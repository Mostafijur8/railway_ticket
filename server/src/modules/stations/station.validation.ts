import { z } from 'zod';

export const createStationSchema = z.object({
  name: z.string().trim().min(2, 'Station name must be at least 2 characters'),
  code: z
    .string()
    .trim()
    .min(2, 'Station code must be at least 2 characters')
  
    .transform((value) => value.toUpperCase()),
  city: z.string().trim().min(2, 'City name must be at least 2 characters'),
});

export type CreateStationInput = z.infer<typeof createStationSchema>;
