import { Router } from 'express';
import { validateRequest } from '../../middleware/validate-request.js';
import { Fare } from '../fares/fare.model.js';
import { Schedule } from '../schedules/schedule.model.js';
import { Station } from '../stations/station.model.js';
import { idParamsSchema, searchQuerySchema } from '../admin/admin.validation.js';
import { conflict, notFound, recordAudit, searchRegex, sendData } from '../admin/admin.helpers.js';
import { Route } from './route.model.js';
import { createRouteSchema, updateRouteSchema } from './route.validation.js';

export const routeAdminRouter = Router();

const stationPopulation = { path: 'stops.station', select: 'name code city isActive' };

routeAdminRouter.get('/', async (request, response) => {
  const { q } = searchQuerySchema.parse(request.query);
  const filter = q ? { $or: [{ name: searchRegex(q) }, { code: searchRegex(q) }] } : {};
  const routes = await Route.find(filter)
    .populate(stationPopulation)
    .sort({ name: 1 })
    .lean();
  sendData(response, routes);
});

routeAdminRouter.post('/', validateRequest(createRouteSchema), async (request, response) => {
  const stationsExist = await assertStationsExist(request.body.stops);
  if (!stationsExist) {
    response.status(400).json({
      status: 'error',
      error: { code: 'STATION_NOT_FOUND', message: 'One or more selected stations do not exist' },
    });
    return;
  }

  const route = await Route.create(request.body);
  await recordAudit(request, 'CREATE', 'route', route.id, `Created route ${route.name} (${route.code})`);
  const populated = await Route.findById(route.id).populate(stationPopulation).lean();
  sendData(response, populated, 201);
});

routeAdminRouter.get('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const route = await Route.findById(String(request.params.id)).populate(stationPopulation).lean();
  if (!route) {
    notFound(response, 'Route');
    return;
  }
  sendData(response, route);
});

routeAdminRouter.patch(
  '/:id',
  validateRequest(idParamsSchema, 'params'),
  validateRequest(updateRouteSchema),
  async (request, response) => {
    if (request.body.stops) {
      const stationsExist = await assertStationsExist(request.body.stops);
      if (!stationsExist) {
        response.status(400).json({
          status: 'error',
          error: { code: 'STATION_NOT_FOUND', message: 'One or more selected stations do not exist' },
        });
        return;
      }
    }

    const route = await Route.findByIdAndUpdate(String(request.params.id), request.body, {
      new: true,
      runValidators: true,
    })
      .populate(stationPopulation)
      .lean();
    if (!route) {
      notFound(response, 'Route');
      return;
    }
    await recordAudit(request, 'UPDATE', 'route', String(request.params.id), `Updated route ${route.name}`);
    sendData(response, route);
  },
);

routeAdminRouter.delete('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const route = await Route.findById(String(request.params.id)).lean();
  if (!route) {
    notFound(response, 'Route');
    return;
  }
  const [usedBySchedule, usedByFare] = await Promise.all([
    Schedule.exists({ route: String(request.params.id) }),
    Fare.exists({ route: String(request.params.id) }),
  ]);
  if (usedBySchedule || usedByFare) {
    conflict(response, 'ROUTE_IN_USE', 'This route is used by a schedule or fare and cannot be deleted');
    return;
  }
  await Route.deleteOne({ _id: String(request.params.id) });
  await recordAudit(request, 'DELETE', 'route', String(request.params.id), `Deleted route ${route.name}`);
  response.json({ status: 'ok', message: 'Route deleted' });
});

async function assertStationsExist(stops: Array<{ station: string }>): Promise<boolean> {
  const stationIds = [...new Set(stops.map((stop) => stop.station))];
  const count = await Station.countDocuments({ _id: { $in: stationIds } });
  return count === stationIds.length;
}
