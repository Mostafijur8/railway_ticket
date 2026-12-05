import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate-request.js';
import { searchRegex, sendData } from '../admin/admin.helpers.js';
import { REFUND_STATUSES, Refund } from './refund.model.js';

const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(REFUND_STATUSES).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
});

export const refundAdminRouter = Router();

refundAdminRouter.get('/', validateRequest(listQuerySchema, 'query'), async (request, response) => {
  const { q, status, limit } = request.query as unknown as z.infer<typeof listQuerySchema>;
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (q) {
    const expression = searchRegex(q);
    filter.$or = [
      { refundReference: expression },
      { bookingReference: expression },
      { paymentReference: expression },
    ];
  }
  const refunds = await Refund.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
  sendData(response, refunds);
});
