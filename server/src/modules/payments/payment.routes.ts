import { Router, urlencoded } from 'express';
import { z } from 'zod';
import { environment } from '../../config/environment.js';
import { validateRequest } from '../../middleware/validate-request.js';
import { requireAuth, requireSameOrigin } from '../auth/auth.middleware.js';
import { recordAudit, sendData } from '../admin/admin.helpers.js';
import { ServiceError } from '../../utils/service-error.js';
import {
  confirmDemoPayment,
  failDemoPayment,
  getPaymentForUser,
  initiateDemoPayment,
} from './payment.service.js';
import {
  getPaymentProviderSettings,
  getSslCommerzReturnUrl,
  initiateSslCommerzPayment,
  processSslCommerzNotification,
} from './sslcommerz.service.js';
import {
  failPaymentSchema,
  initiatePaymentSchema,
  paymentParamsSchema,
} from './payment.validation.js';

export const paymentRouter = Router();

paymentRouter.post(
  '/sslcommerz/success',
  urlencoded({ extended: false, limit: '20kb' }),
  async (request, response) => {
    const result = await processSslCommerzNotification(request.body);
    const outcome = result.status === 'SUCCESS'
      ? 'success'
      : result.status === 'RECONCILIATION_REQUIRED'
        ? 'review'
        : 'pending';
    response.redirect(303, getSslCommerzReturnUrl(result.paymentId, result.bookingId, outcome));
  },
);

paymentRouter.post(
  '/sslcommerz/fail',
  urlencoded({ extended: false, limit: '20kb' }),
  async (request, response) => {
    const result = await processSslCommerzNotification(request.body);
    response.redirect(303, getSslCommerzReturnUrl(result.paymentId, result.bookingId, 'failed'));
  },
);

paymentRouter.post(
  '/sslcommerz/cancel',
  urlencoded({ extended: false, limit: '20kb' }),
  async (request, response) => {
    const result = await processSslCommerzNotification(request.body);
    response.redirect(303, getSslCommerzReturnUrl(result.paymentId, result.bookingId, 'cancelled'));
  },
);

paymentRouter.post(
  '/sslcommerz/ipn',
  urlencoded({ extended: false, limit: '20kb' }),
  async (request, response) => {
    await processSslCommerzNotification(request.body);
    response.status(200).send('IPN received');
  },
);

paymentRouter.use(requireSameOrigin, requireAuth);

paymentRouter.get('/config', (_request, response) => {
  sendData(response, getPaymentProviderSettings());
});

paymentRouter.post('/', validateRequest(initiatePaymentSchema), async (request, response) => {
  const { bookingId, billing } = request.body as z.infer<typeof initiatePaymentSchema>;
  let result: Record<string, unknown>;
  if (environment.PAYMENT_PROVIDER === 'SSLCOMMERZ') {
    if (!billing) {
      throw new ServiceError(400, 'BILLING_DETAILS_REQUIRED', 'Billing address, city, and postcode are required');
    }
    result = await initiateSslCommerzPayment(request.authUser!.id, bookingId, billing);
  } else {
    result = await initiateDemoPayment(request.authUser!.id, bookingId);
  }
  await recordAudit(
    request,
    'CREATE',
    'payment',
    String(result.paymentId ?? ''),
    `Initiated a ${String(result.mode ?? 'DEMO')} payment`,
  );
  sendData(response, result, 201);
});

paymentRouter.get(
  '/:paymentId',
  validateRequest(paymentParamsSchema, 'params'),
  async (request, response) => {
    if (environment.PAYMENT_PROVIDER !== 'DEMO') {
      throw new ServiceError(409, 'DEMO_PAYMENT_DISABLED', 'Demo payment confirmation is disabled');
    }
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
    if (environment.PAYMENT_PROVIDER !== 'DEMO') {
      throw new ServiceError(409, 'DEMO_PAYMENT_DISABLED', 'Demo payment failure simulation is disabled');
    }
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
