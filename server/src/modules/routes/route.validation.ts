import { z } from 'zod';
import { objectIdSchema } from '../admin/admin.validation.js';

export const routeStopInputSchema = z.object({
  station: objectIdSchema,
  sequence: z.coerce.number().int().min(1, 'Sequence must start at 1'),
  distanceKm: z.coerce.number().min(0, 'Distance cannot be negative').max(5000),
  arrivalOffsetMinutes: z.coerce.number().int().min(0, 'Arrival offset cannot be negative').max(10080),
  departureOffsetMinutes: z.coerce.number().int().min(0, 'Departure offset cannot be negative').max(10080),
});

export const routeStopsSchema = z
  .array(routeStopInputSchema)
  .min(2, 'A route must contain at least two stops')
  .max(100, 'A route cannot contain more than 100 stops')
  .superRefine((stops, context) => {
    const ordered = stops
      .map((stop, index) => ({ stop, index }))
      .sort((left, right) => left.stop.sequence - right.stop.sequence);

    ordered.forEach(({ stop, index }, position) => {
      if (stop.sequence !== position + 1) {
        context.addIssue({
          code: 'custom',
          path: [index, 'sequence'],
          message: 'Stop sequences must be consecutive starting at 1',
        });
      }
      if (stop.departureOffsetMinutes < stop.arrivalOffsetMinutes) {
        context.addIssue({
          code: 'custom',
          path: [index, 'departureOffsetMinutes'],
          message: 'Departure offset cannot be earlier than arrival offset',
        });
      }
      if (position === 0 && stop.arrivalOffsetMinutes !== 0) {
        context.addIssue({
          code: 'custom',
          path: [index, 'arrivalOffsetMinutes'],
          message: 'The first stop must start at offset 0',
        });
      }
      if (position > 0) {
        const previous = ordered[position - 1].stop;
        if (stop.arrivalOffsetMinutes < previous.departureOffsetMinutes) {
          context.addIssue({
            code: 'custom',
            path: [index, 'arrivalOffsetMinutes'],
            message: 'Arrival offsets must increase along the route',
          });
        }
        if (stop.distanceKm < previous.distanceKm) {
          context.addIssue({
            code: 'custom',
            path: [index, 'distanceKm'],
            message: 'Distance must increase along the route',
          });
        }
      }
    });

    const stationIds = stops.map((stop) => stop.station);
    if (new Set(stationIds).size !== stationIds.length) {
      context.addIssue({
        code: 'custom',
        path: [],
        message: 'A station cannot appear more than once in a route',
      });
    }
  });

export const createRouteSchema = z.object({
  name: z.string().trim().min(2, 'Route name must be at least 2 characters').max(120),
  code: z
    .string()
    .trim()
    .min(2, 'Route code must be at least 2 characters')
    .max(20, 'Route code must contain at most 20 characters')
    .regex(/^[A-Za-z0-9-]+$/, 'Route code may contain letters, numbers, and dashes only')
    .transform((value) => value.toUpperCase()),
  stops: routeStopsSchema,
  isActive: z.boolean().optional(),
});

export const updateRouteSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    code: z
      .string()
      .trim()
      .min(2)
      .max(20)
      .regex(/^[A-Za-z0-9-]+$/, 'Route code may contain letters, numbers, and dashes only')
      .transform((value) => value.toUpperCase())
      .optional(),
    stops: routeStopsSchema.optional(),
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, { message: 'Provide at least one field to update' });
