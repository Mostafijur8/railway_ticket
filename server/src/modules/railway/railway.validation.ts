import { z } from 'zod';
import { COACH_CLASSES } from '../coaches/coach.model.js';
import { objectIdSchema } from '../admin/admin.validation.js';
import { isPastJourneyDate, parseDateOnly } from '../../utils/time.js';

const journeyDateSchema = z
  .string()
  .trim()
  .refine((value) => parseDateOnly(value) !== null, 'Journey date must use YYYY-MM-DD format')
  .refine((value) => !isPastJourneyDate(value), 'Journey date cannot be in the past');

const stationPairSchema = z.object({
  fromStation: objectIdSchema,
  toStation: objectIdSchema,
});

export const stationListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const journeySearchQuerySchema = stationPairSchema
  .extend({ journeyDate: journeyDateSchema })
  .refine((value) => value.fromStation !== value.toStation, {
    message: 'Choose two different stations',
    path: ['toStation'],
  });

export const scheduleParamsSchema = z.object({ scheduleId: objectIdSchema });

export const scheduleDetailsQuerySchema = stationPairSchema
  .extend({ journeyDate: journeyDateSchema })
  .refine((value) => value.fromStation !== value.toStation, {
    message: 'Choose two different stations',
    path: ['toStation'],
  });

export const availabilityQuerySchema = stationPairSchema
  .extend({
    journeyDate: journeyDateSchema,
    scheduleId: objectIdSchema,
    classCode: z.enum(COACH_CLASSES).optional(),
  })
  .refine((value) => value.fromStation !== value.toStation, {
    message: 'Choose two different stations',
    path: ['toStation'],
  });
