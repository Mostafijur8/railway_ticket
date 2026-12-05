import { Router } from 'express';
import { validateRequest } from '../../middleware/validate-request.js';
import { Train } from '../trains/train.model.js';
import { Seat } from '../seats/seat.model.js';
import { idParamsSchema } from '../admin/admin.validation.js';
import { notFound, recordAudit, sendData } from '../admin/admin.helpers.js';
import { Coach } from './coach.model.js';
import { createCoachSchema, updateCoachSchema } from './coach.validation.js';

export const coachAdminRouter = Router();

const trainPopulation = { path: 'train', select: 'name number type isActive' };

coachAdminRouter.get('/', async (_request, response) => {
  const coaches = await Coach.find().populate(trainPopulation).sort({ number: 1 }).lean();
  sendData(response, coaches);
});

coachAdminRouter.post('/', validateRequest(createCoachSchema), async (request, response) => {
  const trainExists = await Train.exists({ _id: request.body.train });
  if (!trainExists) {
    response.status(400).json({
      status: 'error',
      error: { code: 'TRAIN_NOT_FOUND', message: 'Selected train does not exist' },
    });
    return;
  }

  const coach = await Coach.create(request.body);
  try {
    await createSeats(coach.id, coach.seatCount);
  } catch (error) {
    await Coach.deleteOne({ _id: coach.id });
    throw error;
  }

  await recordAudit(
    request,
    'CREATE',
    'coach',
    coach.id,
    `Created coach ${coach.number} (${coach.class}) with ${coach.seatCount} seats`,
  );
  const populated = await Coach.findById(coach.id).populate(trainPopulation).lean();
  sendData(response, populated, 201);
});

coachAdminRouter.get('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const coach = await Coach.findById(String(request.params.id)).populate(trainPopulation).lean();
  if (!coach) {
    notFound(response, 'Coach');
    return;
  }
  sendData(response, coach);
});

coachAdminRouter.patch(
  '/:id',
  validateRequest(idParamsSchema, 'params'),
  validateRequest(updateCoachSchema),
  async (request, response) => {
    if (request.body.train) {
      const trainExists = await Train.exists({ _id: request.body.train });
      if (!trainExists) {
        response.status(400).json({
          status: 'error',
          error: { code: 'TRAIN_NOT_FOUND', message: 'Selected train does not exist' },
        });
        return;
      }
    }

    const coach = await Coach.findByIdAndUpdate(String(request.params.id), request.body, {
      new: true,
      runValidators: true,
    }).lean();
    if (!coach) {
      notFound(response, 'Coach');
      return;
    }

    if (typeof request.body.seatCount === 'number') {
      await syncSeats(coach._id.toString(), coach.seatCount);
    }

    await recordAudit(request, 'UPDATE', 'coach', String(request.params.id), `Updated coach ${coach.number}`);
    const populated = await Coach.findById(coach._id).populate(trainPopulation).lean();
    sendData(response, populated);
  },
);

coachAdminRouter.delete('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const coach = await Coach.findById(String(request.params.id)).lean();
  if (!coach) {
    notFound(response, 'Coach');
    return;
  }
  await Seat.deleteMany({ coach: String(request.params.id) });
  await Coach.deleteOne({ _id: String(request.params.id) });
  await recordAudit(request, 'DELETE', 'coach', String(request.params.id), `Deleted coach ${coach.number}`);
  response.json({ status: 'ok', message: 'Coach and its seats deleted' });
});

async function createSeats(coachId: string, seatCount: number): Promise<void> {
  const seats = Array.from({ length: seatCount }, (_, index) => ({
    coach: coachId,
    number: String(index + 1),
  }));
  await Seat.insertMany(seats);
}

async function syncSeats(coachId: string, seatCount: number): Promise<void> {
  const seats = await Seat.find({ coach: coachId }).select('number').lean();
  const numericSeats = new Map<number, string>();
  for (const seat of seats) {
    const numeric = Number(seat.number);
    if (Number.isInteger(numeric) && String(numeric) === seat.number) {
      numericSeats.set(numeric, seat._id.toString());
    }
  }

  const missing = Array.from({ length: seatCount }, (_, index) => index + 1)
    .filter((number) => !numericSeats.has(number))
    .map((number) => ({ coach: coachId, number: String(number) }));
  const surplus = [...numericSeats.entries()]
    .filter(([number]) => number > seatCount)
    .map(([, id]) => id);

  if (missing.length > 0) await Seat.insertMany(missing);
  if (surplus.length > 0) await Seat.deleteMany({ _id: { $in: surplus } });
}
