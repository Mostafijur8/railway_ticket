import { Router } from 'express';
import { z } from 'zod';
import { validateRequest } from '../../middleware/validate-request.js';
import { sendData } from '../admin/admin.helpers.js';
import { Station } from '../stations/station.model.js';
import { Train } from '../trains/train.model.js';
import {
  getClassAvailability,
  getScheduleContext,
  getScheduleDetails,
  searchSchedules,
} from './railway.service.js';
import {
  availabilityQuerySchema,
  journeySearchQuerySchema,
  scheduleDetailsQuerySchema,
  scheduleParamsSchema,
  stationListQuerySchema,
} from './railway.validation.js';

export const railwayRouter = Router();

railwayRouter.get(
  '/stations',
  validateRequest(stationListQuerySchema, 'query'),
  async (request, response) => {
    const { search, page, limit } = request.query as unknown as z.infer<typeof stationListQuerySchema>;
    const filter: Record<string, unknown> = { isActive: true };
    if (search) {
      const expression = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: expression }, { code: expression }, { city: expression }];
    }
    const stations = await Station.find(filter)
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('name code city')
      .lean();
    sendData(response, stations);
  },
);

railwayRouter.get('/trains/active', async (_request, response) => {
  const trains = await Train.find({ isActive: true })
    .sort({ number: 1 })
    .select('name number type isActive')
    .lean();
  sendData(response, trains);
});

railwayRouter.get(
  '/trains/search',
  validateRequest(journeySearchQuerySchema, 'query'),
  async (request, response) => {
    const { fromStation, toStation, journeyDate } = request.query as unknown as z.infer<
      typeof journeySearchQuerySchema
    >;
    const schedules = await searchSchedules({ fromStation, toStation, journeyDate });
    sendData(response, schedules);
  },
);

railwayRouter.get(
  '/schedules/:scheduleId',
  validateRequest(scheduleParamsSchema, 'params'),
  validateRequest(scheduleDetailsQuerySchema, 'query'),
  async (request, response) => {
    const { scheduleId } = request.params as z.infer<typeof scheduleParamsSchema>;
    const { fromStation, toStation, journeyDate } = request.query as unknown as z.infer<
      typeof scheduleDetailsQuerySchema
    >;
    const details = await getScheduleDetails(scheduleId, fromStation, toStation, journeyDate);
    sendData(response, details);
  },
);

railwayRouter.get(
  '/availability',
  validateRequest(availabilityQuerySchema, 'query'),
  async (request, response) => {
    const { scheduleId, fromStation, toStation, journeyDate, classCode } = request.query as unknown as z.infer<
      typeof availabilityQuerySchema
    >;
    const context = await getScheduleContext(scheduleId, fromStation, toStation, journeyDate);
    const availability = await getClassAvailability(context);
    sendData(response, {
      scheduleId,
      journeyDate,
      classes: classCode ? availability.filter((entry) => entry.class === classCode) : availability,
    });
  },
);
