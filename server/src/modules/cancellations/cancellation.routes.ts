import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate-request.js';
import { requireAuth, requireSameOrigin } from '../auth/auth.middleware.js';
import { recordAudit, sendData } from '../admin/admin.helpers.js';
import {
  cancelBooking,
  getCancellationForUser,
  listMyCancellations,
} from './cancellation.service.js';
import {
  cancellationParamsSchema,
  createCancellationSchema,
} from './cancellation.validation.js';

export const cancellationRouter = Router();

cancellationRouter.use(requireSameOrigin, requireAuth);

cancellationRouter.post('/', validateRequest(createCancellationSchema), async (request, response) => {
  const { bookingId, reason } = request.body as z.infer<typeof createCancellationSchema>;
  const result = await cancelBooking(request.authUser!.id, bookingId, reason ?? 'Passenger cancellation');
  const cancellation = result.cancellation as { _id?: unknown; cancellationReference?: string } | undefined;
  await recordAudit(
    request,
    'UPDATE',
    'booking',
    bookingId,
    `Cancelled booking via ${String(cancellation?.cancellationReference ?? 'cancellation record')}`,
  );
  sendData(response, result, 201);
});

cancellationRouter.get('/my-cancellations', async (request, response) => {
  const cancellations = await listMyCancellations(request.authUser!.id);
  sendData(response, cancellations);
});

cancellationRouter.get(
  '/:id',
  validateRequest(cancellationParamsSchema, 'params'),
  async (request, response) => {
    const { id } = request.params as z.infer<typeof cancellationParamsSchema>;
    const isAdmin = request.authUser!.role === 'ADMIN' || request.authUser!.role === 'SUPER_ADMIN';
    const cancellation = await getCancellationForUser(id, request.authUser!.id, isAdmin);
    sendData(response, cancellation);
  },
);
