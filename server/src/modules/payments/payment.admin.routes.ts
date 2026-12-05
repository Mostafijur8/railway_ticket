import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate-request.js';
import { searchRegex, sendData } from '../admin/admin.helpers.js';
import { PAYMENT_STATUSES, Payment } from './payment.model.js';

const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(PAYMENT_STATUSES).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
});

export const paymentAdminRouter = Router();

paymentAdminRouter.get('/', validateRequest(listQuerySchema, 'query'), async (request, response) => {
  const { q, status, limit } = request.query as unknown as z.infer<typeof listQuerySchema>;
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (q) {
    const expression = searchRegex(q);
    filter.$or = [
      { paymentReference: expression },
      { bookingReference: expression },
      { transactionReference: expression },
    ];
  }
  const payments = await Payment.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
  sendData(response, payments);
});

paymentAdminRouter.get('/:id', async (request, response) => {
  const payment = await Payment.findById(request.params.id).lean();
  if (!payment) {
    response.status(404).json({ status: 'error', error: { code: 'PAYMENT_NOT_FOUND', message: 'Payment not found' } });
    return;
  }
  sendData(response, payment);
});
