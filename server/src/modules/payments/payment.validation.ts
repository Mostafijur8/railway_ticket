import { z } from 'zod';
import { objectIdSchema } from '../admin/admin.validation.js';

export const initiatePaymentSchema = z.object({
  bookingId: objectIdSchema,
});

export const paymentParamsSchema = z.object({ paymentId: objectIdSchema });

export const failPaymentSchema = z.object({
  reason: z.string().trim().max(300).optional(),
});
