import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate-request.js';
import { requireAuth, requireSameOrigin } from '../auth/auth.middleware.js';
import { recordAudit, sendData } from '../admin/admin.helpers.js';
import {
  confirmDemoPayment,
  failDemoPayment,
  getPaymentForUser,
  initiateDemoPayment,
} from './payment.service.js';
import {
  failPaymentSchema,
  initiatePaymentSchema,
  paymentParamsSchema,
} from './payment.validation.js';

export const paymentRouter = Router();

paymentRouter.use(requireSameOrigin, requireAuth);

paymentRouter.post('/', validateRequest(initiatePaymentSchema), async (request, response) => {
  const { bookingId } = request.body as z.infer<typeof initiatePaymentSchema>;
  const result = await initiateDemoPayment(request.authUser!.id, bookingId);
  await recordAudit(
    request,
    'CREATE',
    'payment',
    String(result.paymentId ?? ''),
    'Initiated a demo payment',
  );
  sendData(response, result, 201);
});

paymentRouter.get(
  '/:paymentId',
  validateRequest(paymentParamsSchema, 'params'),
  async (request, response) => {
    const { paymentId } = request.params as z.infer<typeof paymentParamsSchema>;
    const isAdmin = request.authUser!.role === 'ADMIN' || request.authUser!.role === 'SUPER_ADMIN';
    const payment = await getPaymentForUser(paymentId, request.authUser!.id, isAdmin);
    sendData(response, payment);
  },
);

paymentRouter.post(
  '/:paymentId/demo/confirm',
  validateRequest(paymentParamsSchema, 'params'),
  async (request, response) => {
    const { paymentId } = request.params as z.infer<typeof paymentParamsSchema>;
    const isAdmin = request.authUser!.role === 'ADMIN' || request.authUser!.role === 'SUPER_ADMIN';
    const result = await confirmDemoPayment(request.authUser!.id, paymentId, isAdmin);
    await recordAudit(
      request,
      'UPDATE',
      'payment',
      paymentId,
      'Confirmed a demo payment and issued a ticket',
    );
    sendData(response, result);
  },
);

paymentRouter.post(
  '/:paymentId/demo/fail',
  validateRequest(paymentParamsSchema, 'params'),
  validateRequest(failPaymentSchema),
  async (request, response) => {
    const { paymentId } = request.params as z.infer<typeof paymentParamsSchema>;
    const { reason } = request.body as z.infer<typeof failPaymentSchema>;
    const result = await failDemoPayment(request.authUser!.id, paymentId, reason ?? '');
    await recordAudit(request, 'UPDATE', 'payment', paymentId, 'Marked a demo payment as failed');
    sendData(response, result);
  },
);
