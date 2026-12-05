import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate-request.js';
import { requireAuth, requireSameOrigin } from '../auth/auth.middleware.js';
import { notFound, recordAudit, sendData } from '../admin/admin.helpers.js';
import { SavedPassenger } from './passenger.model.js';
import { createSavedPassengerSchema, savedPassengerParamsSchema, updateSavedPassengerSchema } from './passenger.validation.js';

export const passengerRouter = Router();

passengerRouter.use(requireAuth);

passengerRouter.get('/', async (request, response) => {
  const passengers = await SavedPassenger.find({ userId: request.authUser!.id })
    .sort({ createdAt: -1 })
    .lean();
  sendData(response, passengers);
});

passengerRouter.post(
  '/',
  requireSameOrigin,
  validateRequest(createSavedPassengerSchema),
  async (request, response) => {
    const passenger = await SavedPassenger.create({
      ...request.body,
      userId: request.authUser!.id,
    });
    sendData(response, passenger, 201);
  },
);

passengerRouter.patch(
  '/:id',
  requireSameOrigin,
  validateRequest(savedPassengerParamsSchema, 'params'),
  validateRequest(updateSavedPassengerSchema),
  async (request, response) => {
    const { id } = request.params as z.infer<typeof savedPassengerParamsSchema>;
    const passenger = await SavedPassenger.findOneAndUpdate(
      { _id: id, userId: request.authUser!.id },
      request.body,
      { new: true, runValidators: true },
    ).lean();
    if (!passenger) {
      notFound(response, 'Passenger');
      return;
    }
    sendData(response, passenger);
  },
);

passengerRouter.delete(
  '/:id',
  requireSameOrigin,
  validateRequest(savedPassengerParamsSchema, 'params'),
  async (request, response) => {
    const { id } = request.params as z.infer<typeof savedPassengerParamsSchema>;
    const passenger = await SavedPassenger.findOneAndDelete({
      _id: id,
      userId: request.authUser!.id,
    }).lean();
    if (!passenger) {
      notFound(response, 'Passenger');
      return;
    }
    await recordAudit(
      request,
      'DELETE',
      'passenger',
      id,
      `Deleted saved passenger ${passenger.name}`,
    );
    response.json({ status: 'ok', message: 'Saved passenger deleted' });
  },
);
