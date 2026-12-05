import { z } from 'zod';

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-f]{24}$/i, 'A valid identifier is required');

export const idParamsSchema = z.object({ id: objectIdSchema });

export const searchQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
});

export const userStatusUpdateSchema = z.object({
  status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']),
});

export const userRoleUpdateSchema = z.object({
  role: z.enum(['PASSENGER', 'ADMIN', 'SUPER_ADMIN']),
});
