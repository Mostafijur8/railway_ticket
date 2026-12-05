import { z } from 'zod';
import { objectIdSchema } from '../admin/admin.validation.js';

export const createCancellationSchema = z.object({
  bookingId: objectIdSchema,
  reason: z.string().trim().max(500).optional(),
});

export const cancellationParamsSchema = z.object({ id: objectIdSchema });
