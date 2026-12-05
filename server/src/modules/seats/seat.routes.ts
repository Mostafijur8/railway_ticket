import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate-request.js';
import { Coach } from '../coaches/coach.model.js';
import { idParamsSchema, objectIdSchema } from '../admin/admin.validation.js';
import { notFound, recordAudit, sendData } from '../admin/admin.helpers.js';
import { Seat } from './seat.model.js';
import { createSeatSchema, updateSeatSchema } from './seat.validation.js';

export const seatAdminRouter = Router();

const seatQuerySchema = z.object({ coach: objectIdSchema.optional() });
const coachPopulation = {
  path: 'coach',
  select: 'number class seatCount train',
  populate: { path: 'train', select: 'name number' },
};

seatAdminRouter.get('/', validateRequest(seatQuerySchema, 'query'), async (request, response) => {
  const { coach } = request.query as z.infer<typeof seatQuerySchema>;
  const filter = coach ? { coach } : {};
  const seats = await Seat.find(filter).populate(coachPopulation).sort({ number: 1 }).lean();
  sendData(response, seats);
});

seatAdminRouter.post('/', validateRequest(createSeatSchema), async (request, response) => {
  const coachExists = await Coach.exists({ _id: request.body.coach });
  if (!coachExists) {
    response.status(400).json({
      status: 'error',
      error: { code: 'COACH_NOT_FOUND', message: 'Selected coach does not exist' },
    });
    return;
  }

  const seat = await Seat.create(request.body);
  await recordAudit(request, 'CREATE', 'seat', seat.id, `Created seat ${seat.number}`);
  const populated = await Seat.findById(seat.id).populate(coachPopulation).lean();
  sendData(response, populated, 201);
});

seatAdminRouter.get('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const seat = await Seat.findById(String(request.params.id)).populate(coachPopulation).lean();
  if (!seat) {
    notFound(response, 'Seat');
    return;
  }
  sendData(response, seat);
});

seatAdminRouter.patch(
  '/:id',
  validateRequest(idParamsSchema, 'params'),
  validateRequest(updateSeatSchema),
  async (request, response) => {
    if (request.body.coach) {
      const coachExists = await Coach.exists({ _id: request.body.coach });
      if (!coachExists) {
        response.status(400).json({
          status: 'error',
          error: { code: 'COACH_NOT_FOUND', message: 'Selected coach does not exist' },
        });
        return;
      }
    }

    const seat = await Seat.findByIdAndUpdate(String(request.params.id), request.body, {
      new: true,
      runValidators: true,
    })
      .populate(coachPopulation)
      .lean();
    if (!seat) {
      notFound(response, 'Seat');
      return;
    }
    await recordAudit(request, 'UPDATE', 'seat', String(request.params.id), `Updated seat ${seat.number}`);
    sendData(response, seat);
  },
);

seatAdminRouter.delete('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const seat = await Seat.findByIdAndDelete(String(request.params.id)).lean();
  if (!seat) {
    notFound(response, 'Seat');
    return;
  }
  await recordAudit(request, 'DELETE', 'seat', String(request.params.id), `Deleted seat ${seat.number}`);
  response.json({ status: 'ok', message: 'Seat deleted' });
});
