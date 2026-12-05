import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate-request.js';
import { searchRegex, sendData } from '../admin/admin.helpers.js';
import { CANCELLATION_STATUSES, Cancellation } from './cancellation.model.js';
import { Refund } from '../refunds/refund.model.js';

const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(CANCELLATION_STATUSES).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(100),
});

export const cancellationAdminRouter = Router();

cancellationAdminRouter.get('/', validateRequest(listQuerySchema, 'query'), async (request, response) => {
  const { q, status, limit } = request.query as unknown as z.infer<typeof listQuerySchema>;
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (q) {
    const expression = searchRegex(q);
    filter.$or = [
      { cancellationReference: expression },
      { bookingReference: expression },
      { reason: expression },
    ];
  }
  const cancellations = await Cancellation.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
  const refunds = await Refund.find({ cancellation: { $in: cancellations.map((entry) => entry._id) } }).lean();
  const refundByCancellation = new Map(refunds.map((refund) => [refund.cancellation.toString(), refund]));
  sendData(
    response,
    cancellations.map((cancellation) => ({
      ...cancellation,
      refund: refundByCancellation.get(cancellation._id.toString()) ?? null,
    })),
  );
});
