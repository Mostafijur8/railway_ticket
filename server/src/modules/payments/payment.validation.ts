import { z } from 'zod';
import { objectIdSchema } from '../admin/admin.validation.js';

export const initiatePaymentSchema = z.object({
  bookingId: objectIdSchema,
  billing: z.object({
    address: z.string().trim().min(3).max(50),
    city: z.string().trim().min(2).max(50),
    postcode: z.string().trim().min(3).max(30),
  }).optional(),
});

export const paymentParamsSchema = z.object({ paymentId: objectIdSchema });

export const failPaymentSchema = z.object({
  reason: z.string().trim().max(300).optional(),
});
