import { Router } from 'express';
import { validateRequest } from '../../middleware/validate-request.js';
import { Coach } from '../coaches/coach.model.js';
import { Schedule } from '../schedules/schedule.model.js';
import { idParamsSchema, searchQuerySchema } from '../admin/admin.validation.js';
import { conflict, notFound, recordAudit, searchRegex, sendData } from '../admin/admin.helpers.js';
import { Train } from './train.model.js';
import { createTrainSchema, updateTrainSchema } from './train.validation.js';

export const trainAdminRouter = Router();

trainAdminRouter.get('/', async (request, response) => {
  const { q } = searchQuerySchema.parse(request.query);
  const filter = q ? { $or: [{ name: searchRegex(q) }, { number: searchRegex(q) }] } : {};
  const trains = await Train.find(filter).sort({ number: 1 }).lean();
  sendData(response, trains);
});

trainAdminRouter.post('/', validateRequest(createTrainSchema), async (request, response) => {
  const train = await Train.create(request.body);
  await recordAudit(request, 'CREATE', 'train', train.id, `Created train ${train.name} (${train.number})`);
  sendData(response, train, 201);
});

trainAdminRouter.get('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const train = await Train.findById(String(request.params.id)).lean();
  if (!train) {
    notFound(response, 'Train');
    return;
  }
  sendData(response, train);
});

trainAdminRouter.patch(
  '/:id',
  validateRequest(idParamsSchema, 'params'),
  validateRequest(updateTrainSchema),
  async (request, response) => {
    const train = await Train.findByIdAndUpdate(String(request.params.id), request.body, {
      new: true,
      runValidators: true,
    }).lean();
    if (!train) {
      notFound(response, 'Train');
      return;
    }
    await recordAudit(request, 'UPDATE', 'train', String(request.params.id), `Updated train ${train.name} (${train.number})`);
    sendData(response, train);
  },
);

trainAdminRouter.delete('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const train = await Train.findById(String(request.params.id)).lean();
  if (!train) {
    notFound(response, 'Train');
    return;
  }
  const [usedBySchedule, usedByCoach] = await Promise.all([
    Schedule.exists({ train: String(request.params.id) }),
    Coach.exists({ train: String(request.params.id) }),
  ]);
  if (usedBySchedule || usedByCoach) {
    conflict(response, 'TRAIN_IN_USE', 'This train is used by a schedule or coach and cannot be deleted');
    return;
  }
  await Train.deleteOne({ _id: String(request.params.id) });
  await recordAudit(request, 'DELETE', 'train', String(request.params.id), `Deleted train ${train.name} (${train.number})`);
  response.json({ status: 'ok', message: 'Train deleted' });
});
