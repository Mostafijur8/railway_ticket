import { Router } from 'express';
import { validateRequest } from '../../middleware/validate-request.js';
import { Route } from '../routes/route.model.js';
import { idParamsSchema } from '../admin/admin.validation.js';
import { notFound, recordAudit, sendData } from '../admin/admin.helpers.js';
import { Fare } from './fare.model.js';
import { createFareSchema, updateFareSchema } from './fare.validation.js';

export const fareAdminRouter = Router();

const routePopulation = { path: 'route', select: 'name code isActive' };

fareAdminRouter.get('/', async (_request, response) => {
  const fares = await Fare.find().populate(routePopulation).sort({ amount: 1 }).lean();
  sendData(response, fares);
});

fareAdminRouter.post('/', validateRequest(createFareSchema), async (request, response) => {
  const routeExists = await Route.exists({ _id: request.body.route });
  if (!routeExists) {
    response.status(400).json({
      status: 'error',
      error: { code: 'ROUTE_NOT_FOUND', message: 'Selected route does not exist' },
    });
    return;
  }

  const fare = await Fare.create(request.body);
  await recordAudit(
    request,
    'CREATE',
    'fare',
    fare.id,
    `Created ${fare.class} fare of ${fare.amount} ${fare.currency}`,
  );
  const populated = await Fare.findById(fare.id).populate(routePopulation).lean();
  sendData(response, populated, 201);
});

fareAdminRouter.get('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const fare = await Fare.findById(String(request.params.id)).populate(routePopulation).lean();
  if (!fare) {
    notFound(response, 'Fare');
    return;
  }
  sendData(response, fare);
});

fareAdminRouter.patch(
  '/:id',
  validateRequest(idParamsSchema, 'params'),
  validateRequest(updateFareSchema),
  async (request, response) => {
    if (request.body.route) {
      const routeExists = await Route.exists({ _id: request.body.route });
      if (!routeExists) {
        response.status(400).json({
          status: 'error',
          error: { code: 'ROUTE_NOT_FOUND', message: 'Selected route does not exist' },
        });
        return;
      }
    }

    const fare = await Fare.findByIdAndUpdate(String(request.params.id), request.body, {
      new: true,
      runValidators: true,
    })
      .populate(routePopulation)
      .lean();
    if (!fare) {
      notFound(response, 'Fare');
      return;
    }
    await recordAudit(request, 'UPDATE', 'fare', String(request.params.id), `Updated ${fare.class} fare`);
    sendData(response, fare);
  },
);

fareAdminRouter.delete('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const fare = await Fare.findByIdAndDelete(String(request.params.id)).lean();
  if (!fare) {
    notFound(response, 'Fare');
    return;
  }
  await recordAudit(request, 'DELETE', 'fare', String(request.params.id), `Deleted ${fare.class} fare`);
  response.json({ status: 'ok', message: 'Fare deleted' });
});
