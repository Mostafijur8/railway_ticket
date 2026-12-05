import { Router } from 'express';
import { validateRequest } from '../../middleware/validate-request.js';
import { Train } from '../trains/train.model.js';
import { Route } from '../routes/route.model.js';
import { idParamsSchema } from '../admin/admin.validation.js';
import { notFound, recordAudit, sendData } from '../admin/admin.helpers.js';
import { Schedule } from './schedule.model.js';
import { createScheduleSchema, updateScheduleSchema } from './schedule.validation.js';

export const scheduleAdminRouter = Router();

const schedulePopulation = [
  { path: 'train', select: 'name number type isActive' },
  { path: 'route', select: 'name code isActive' },
];

scheduleAdminRouter.get('/', async (_request, response) => {
  const schedules = await Schedule.find()
    .populate(schedulePopulation)
    .sort({ departureTime: 1 })
    .lean();
  sendData(response, schedules);
});

scheduleAdminRouter.post('/', validateRequest(createScheduleSchema), async (request, response) => {
  const references = await resolveReferences(request.body.train, request.body.route);
  if (!references.valid) {
    response.status(400).json({ status: 'error', error: references.error });
    return;
  }

  const schedule = await Schedule.create(request.body);
  await recordAudit(
    request,
    'CREATE',
    'schedule',
    schedule.id,
    `Created schedule for train ${request.body.train} on route ${request.body.route} at ${schedule.departureTime}`,
  );
  const populated = await Schedule.findById(schedule.id).populate(schedulePopulation).lean();
  sendData(response, populated, 201);
});

scheduleAdminRouter.get('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const schedule = await Schedule.findById(String(request.params.id)).populate(schedulePopulation).lean();
  if (!schedule) {
    notFound(response, 'Schedule');
    return;
  }
  sendData(response, schedule);
});

scheduleAdminRouter.patch(
  '/:id',
  validateRequest(idParamsSchema, 'params'),
  validateRequest(updateScheduleSchema),
  async (request, response) => {
    const existing = await Schedule.findById(String(request.params.id)).lean();
    if (!existing) {
      notFound(response, 'Schedule');
      return;
    }
    const trainId = request.body.train ?? existing.train.toString();
    const routeId = request.body.route ?? existing.route.toString();
    const references = await resolveReferences(trainId, routeId);
    if (!references.valid) {
      response.status(400).json({ status: 'error', error: references.error });
      return;
    }

    const schedule = await Schedule.findByIdAndUpdate(String(request.params.id), request.body, {
      new: true,
      runValidators: true,
    })
      .populate(schedulePopulation)
      .lean();
    if (!schedule) {
      notFound(response, 'Schedule');
      return;
    }
    await recordAudit(request, 'UPDATE', 'schedule', String(request.params.id), `Updated schedule at ${schedule.departureTime}`);
    sendData(response, schedule);
  },
);

scheduleAdminRouter.delete('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const schedule = await Schedule.findByIdAndDelete(String(request.params.id)).lean();
  if (!schedule) {
    notFound(response, 'Schedule');
    return;
  }
  await recordAudit(
    request,
    'DELETE',
    'schedule',
    String(request.params.id),
    `Deleted schedule for train ${schedule.train} on route ${schedule.route}`,
  );
  response.json({ status: 'ok', message: 'Schedule deleted' });
});

async function resolveReferences(
  trainId: string,
  routeId: string,
): Promise<{ valid: true } | { valid: false; error: { code: string; message: string } }> {
  const [train, route] = await Promise.all([
    Train.exists({ _id: trainId }),
    Route.exists({ _id: routeId }),
  ]);
  if (!train) return { valid: false, error: { code: 'TRAIN_NOT_FOUND', message: 'Selected train does not exist' } };
  if (!route) return { valid: false, error: { code: 'ROUTE_NOT_FOUND', message: 'Selected route does not exist' } };
  return { valid: true };
}
