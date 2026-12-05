import { Router } from 'express';
import { validateRequest } from '../../middleware/validate-request.js';
import { Route } from '../routes/route.model.js';
import { idParamsSchema, searchQuerySchema } from '../admin/admin.validation.js';
import { conflict, notFound, recordAudit, searchRegex, sendData } from '../admin/admin.helpers.js';
import { Station } from './station.model.js';
import { createStationSchema, updateStationSchema } from './station.validation.js';

export const stationAdminRouter = Router();

stationAdminRouter.get('/', async (request, response) => {
  const { q } = searchQuerySchema.parse(request.query);
  const filter = q
    ? {
        $or: [
          { name: searchRegex(q) },
          { code: searchRegex(q) },
          { city: searchRegex(q) },
        ],
      }
    : {};
  const stations = await Station.find(filter).sort({ name: 1 }).lean();
  sendData(response, stations);
});

stationAdminRouter.post('/', validateRequest(createStationSchema), async (request, response) => {
  const station = await Station.create(request.body);
  await recordAudit(request, 'CREATE', 'station', station.id, `Created station ${station.name} (${station.code})`);
  sendData(response, station, 201);
});

stationAdminRouter.get('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const station = await Station.findById(String(request.params.id)).lean();
  if (!station) {
    notFound(response, 'Station');
    return;
  }
  sendData(response, station);
});

stationAdminRouter.patch(
  '/:id',
  validateRequest(idParamsSchema, 'params'),
  validateRequest(updateStationSchema),
  async (request, response) => {
    const station = await Station.findByIdAndUpdate(String(request.params.id), request.body, {
      new: true,
      runValidators: true,
    }).lean();
    if (!station) {
      notFound(response, 'Station');
      return;
    }
    await recordAudit(request, 'UPDATE', 'station', String(request.params.id), `Updated station ${station.name}`);
    sendData(response, station);
  },
);

stationAdminRouter.delete('/:id', validateRequest(idParamsSchema, 'params'), async (request, response) => {
  const station = await Station.findById(String(request.params.id)).lean();
  if (!station) {
    notFound(response, 'Station');
    return;
  }
  const usedByRoute = await Route.exists({ 'stops.station': String(request.params.id) });
  if (usedByRoute) {
    conflict(response, 'STATION_IN_USE', 'This station is used by a route and cannot be deleted');
    return;
  }
  await Station.deleteOne({ _id: String(request.params.id) });
  await recordAudit(request, 'DELETE', 'station', String(request.params.id), `Deleted station ${station.name}`);
  response.json({ status: 'ok', message: 'Station deleted' });
});
