import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware.js';
import { sendData } from '../admin/admin.helpers.js';
import { Refund } from './refund.model.js';

export const refundRouter = Router();

refundRouter.use(requireAuth);

refundRouter.get('/my-refunds', async (request, response) => {
  const refunds = await Refund.find({ userId: request.authUser!.id })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  sendData(response, refunds);
});
