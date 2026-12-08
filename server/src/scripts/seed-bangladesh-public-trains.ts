import 'dotenv/config';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import mongoose from 'mongoose';
import { z } from 'zod';
import { connectDatabase } from '../config/database.js';
import { environment } from '../config/environment.js';
import type { CoachClass } from '../modules/coaches/coach.model.js';
import { Coach } from '../modules/coaches/coach.model.js';
import { Fare } from '../modules/fares/fare.model.js';
import { Route } from '../modules/routes/route.model.js';
import { Schedule } from '../modules/schedules/schedule.model.js';
import { Seat } from '../modules/seats/seat.model.js';
import { Station } from '../modules/stations/station.model.js';
import { TRAIN_TYPES } from '../modules/trains/train.model.js';
import { Train } from '../modules/trains/train.model.js';

const timetableSchema = z.object({
  source: z.literal('TrainJatri'),
  sourceIndexUrl: z.string().url(),
  sourceLastUpdated: z.literal('2026-08-24'),
  retrievedAt: z.literal('2026-12-08'),
  distanceEstimateMethod: z.string().min(1),
  services: z.array(z.object({
    name: z.string().min(1).max(80),
    type: z.enum(TRAIN_TYPES),
    sourceUrl: z.string().url(),
    directions: z.array(z.object({
      number: z.string().regex(/^\d+$/),
      direction: z.string().min(1),
      departureTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
      daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1),
      durationMinutes: z.number().int().positive().max(1440),
      stops: z.array(z.object({
        station: z.string().min(1),
        arrivalOffsetMinutes: z.number().int().min(0),
        departureOffsetMinutes: z.number().int().min(0),
        distanceKm: z.number().min(0),
      })).min(2),
    })).length(2),
  })).length(25),
});

const timetable = timetableSchema.parse(JSON.parse(readFileSync(
  new URL('../data/bangladesh-public-timetable-2026-08-24.json', import.meta.url),
  'utf8',
)));
const directions = timetable.services.flatMap((service) =>
  service.directions.map((direction) => ({ service, direction })),
);
const trainNumbers = directions.map(({ direction }) => direction.number);
if (directions.length !== 50 || new Set(trainNumbers).size !== 50) {
  throw new Error('Public timetable snapshot must contain exactly 50 unique directional train numbers.');
}
for (const { direction } of directions) {
  if (new Set(direction.daysOfWeek).size !== direction.daysOfWeek.length) {
    throw new Error(`Train ${direction.number} has duplicate running-day entries in the source snapshot.`);
  }
  if (
    direction.stops[0].arrivalOffsetMinutes !== 0
    || direction.stops[0].departureOffsetMinutes !== 0
  ) {
    throw new Error(`Train ${direction.number} must start at offset zero.`);
  }

  let previousArrival = -1;
  let previousDistance = -1;
  for (const stop of direction.stops) {
    if (
      stop.arrivalOffsetMinutes < previousArrival
      || stop.departureOffsetMinutes < stop.arrivalOffsetMinutes
      || stop.distanceKm < previousDistance
    ) {
      throw new Error(`Train ${direction.number} has non-monotonic timetable stops.`);
    }
    previousArrival = stop.arrivalOffsetMinutes;
    previousDistance = stop.distanceKm;
  }
  if (previousDistance <= 0 || direction.durationMinutes < previousArrival) {
    throw new Error(`Train ${direction.number} has an invalid route distance or duration.`);
  }
}

const coachSpecs: { number: string; class: CoachClass; seatCount: number }[] = [
  { number: 'P1', class: 'SHOVAN', seatCount: 20 },
  { number: 'P2', class: 'SNIGDHA', seatCount: 16 },
];
const fareSpecs: { class: CoachClass; amount: number }[] = [
  { class: 'SHOVAN', amount: 500 },
  { class: 'SNIGDHA', amount: 800 },
];

function getStationCode(name: string): string {
  const digest = createHash('sha256').update(name.trim().toLowerCase()).digest('hex').slice(0, 10);
  return `TJ-${digest.toUpperCase()}`;
}

function getRouteCode(trainNumber: string): string {
  return `PUB-20260824-${trainNumber}`;
}

function hasExpectedDays(actual: number[], expected: number[]): boolean {
  return actual.length === expected.length && expected.every((day) => actual.includes(day));
}

async function seedBangladeshPublicTrains(): Promise<void> {
  const allowProduction = process.argv.includes('--allow-production');
  if (environment.NODE_ENV === 'production' && !allowProduction) {
    throw new Error('Production seeding requires the explicit --allow-production flag.');
  }

  await connectDatabase(environment.MONGODB_URI);

  const existingTrains = await Train.find({ number: { $in: trainNumbers } }).exec();
  const trainsByNumber = new Map(existingTrains.map((train) => [train.number, train]));
  for (const { service, direction } of directions) {
    const train = trainsByNumber.get(direction.number);
    if (train && (train.name !== service.name || train.type !== service.type || !train.isActive)) {
      throw new Error(`Train ${direction.number} already exists with different or inactive data; nothing was overwritten.`);
    }
  }

  const stationNames = [...new Set(directions.flatMap(({ direction }) =>
    direction.stops.map((stop) => stop.station),
  ))];
  const stationCodes = stationNames.map(getStationCode);
  if (new Set(stationCodes).size !== stationCodes.length) {
    throw new Error('Generated station codes are not unique; no records were changed.');
  }
  const [existingStations, stationCodeOwners] = await Promise.all([
    Station.find({ name: { $in: stationNames } }).exec(),
    Station.find({ code: { $in: stationCodes } }).exec(),
  ]);
  const stationsByName = new Map(existingStations.map((station) => [station.name, station]));
  const stationsByCode = new Map(stationCodeOwners.map((station) => [station.code, station]));
  for (const name of stationNames) {
    const existing = stationsByName.get(name);
    if (existing && !existing.isActive) {
      throw new Error(`Station ${name} is inactive; no existing data was changed.`);
    }
    const codeOwner = stationsByCode.get(getStationCode(name));
    if (codeOwner && codeOwner.name !== name) {
      throw new Error(`Generated station code for ${name} is already assigned; no records were changed.`);
    }
  }

  const routeCodes = trainNumbers.map(getRouteCode);
  const existingRoutes = await Route.find({ code: { $in: routeCodes } }).exec();
  const routesByCode = new Map(existingRoutes.map((route) => [route.code, route]));
  for (const { direction } of directions) {
    const route = routesByCode.get(getRouteCode(direction.number));
    const routeName = `${direction.stops[0].station} to ${direction.stops[direction.stops.length - 1].station}`;
    if (route) {
      const expectedStops = direction.stops.map((stop) => stationsByName.get(stop.station));
      const stopsMatch = expectedStops.every((station) => station !== undefined)
        && route.stops.length === direction.stops.length
        && route.stops.every((stop, index) => {
          const expected = direction.stops[index];
          const station = expectedStops[index];
          return station !== undefined
            && stop.station.toString() === station._id.toString()
            && stop.sequence === index + 1
            && stop.distanceKm === expected.distanceKm
            && stop.arrivalOffsetMinutes === expected.arrivalOffsetMinutes
            && stop.departureOffsetMinutes === expected.departureOffsetMinutes;
        });
      if (route.name !== routeName || !route.isActive || !stopsMatch) {
        throw new Error(`Route ${route.code} already exists with different or inactive data; no records were overwritten.`);
      }
    }
  }

  const existingTrainIds = existingTrains.map((train) => train._id);
  const existingRouteIds = existingRoutes.map((route) => route._id);
  const [existingSchedules, existingCoaches, existingFares] = await Promise.all([
    Schedule.find({ train: { $in: existingTrainIds }, route: { $in: existingRouteIds } }).exec(),
    Coach.find({
      train: { $in: existingTrainIds },
      number: { $in: coachSpecs.map((coach) => coach.number) },
    }).exec(),
    Fare.find({
      route: { $in: existingRouteIds },
      class: { $in: fareSpecs.map((fare) => fare.class) },
    }).exec(),
  ]);
  const existingTrainsById = new Map(existingTrains.map((train) => [train._id.toString(), train]));
  const existingRoutesById = new Map(existingRoutes.map((route) => [route._id.toString(), route]));
  for (const schedule of existingSchedules) {
    const train = existingTrainsById.get(schedule.train.toString());
    const route = existingRoutesById.get(schedule.route.toString());
    const expected = train && route
      ? directions.find(({ direction }) =>
        direction.number === train.number && getRouteCode(direction.number) === route.code,
      )?.direction
      : undefined;
    if (
      expected?.departureTime === schedule.departureTime
      && (!schedule.isActive || !hasExpectedDays(schedule.daysOfWeek, expected.daysOfWeek))
    ) {
      throw new Error(`Schedule for train ${train?.number} exists with different or inactive data; no records were changed.`);
    }
  }

  for (const coach of existingCoaches) {
    const expected = coachSpecs.find((spec) => spec.number === coach.number);
    if (!expected || !coach.isActive || coach.class !== expected.class || coach.seatCount !== expected.seatCount) {
      throw new Error(`Coach ${coach.number} for train ${coach.train.toString()} exists with different or inactive data; no records were changed.`);
    }
  }
  const existingSeats = await Seat.find({ coach: { $in: existingCoaches.map((coach) => coach._id) } }).exec();
  for (const coach of existingCoaches) {
    const expected = coachSpecs.find((spec) => spec.number === coach.number);
    const seats = existingSeats.filter((seat) => seat.coach.toString() === coach._id.toString());
    const expectedNumbers = expected
      ? Array.from({ length: expected.seatCount }, (_, index) => String(index + 1))
      : [];
    if (
      !expected
      || seats.length !== expectedNumbers.length
      || seats.some((seat) => !seat.isActive || !expectedNumbers.includes(seat.number))
    ) {
      throw new Error(`Seats for coach ${coach.number} on train ${coach.train.toString()} conflict with the import; no records were changed.`);
    }
  }

  for (const fare of existingFares) {
    const route = existingRoutesById.get(fare.route.toString());
    const expected = fareSpecs.find((spec) => spec.class === fare.class);
    if (
      !route
      || !expected
      || !fare.isActive
      || fare.amount !== expected.amount
      || fare.currency !== 'BDT'
    ) {
      throw new Error(`Fare for route ${route?.code ?? fare.route.toString()}/${fare.class} conflicts with the import; no records were changed.`);
    }
  }
  if (process.argv.includes('--dry-run')) {
    console.info(
      `Dry run passed: ${timetable.services.length} public train services, ${directions.length} directional trains, ` +
      `${stationNames.length} stations, and app-managed coaches/fares are ready.`,
    );
    return;
  }

  await Station.bulkWrite(stationNames.map((name) => ({
    updateOne: {
      filter: { name },
      update: {
        $setOnInsert: {
          name,
          code: getStationCode(name),
          city: name,
          isActive: true,
        },
      },
      upsert: true,
    },
  })));
  const stations = await Station.find({ name: { $in: stationNames } }).exec();
  const savedStationsByName = new Map(stations.map((station) => [station.name, station]));
  if (stations.length !== stationNames.length) {
    throw new Error(`Expected ${stationNames.length} stations after import, found ${stations.length}.`);
  }

  await Train.bulkWrite(directions.map(({ service, direction }) => ({
    updateOne: {
      filter: { number: direction.number },
      update: { $setOnInsert: { name: service.name, number: direction.number, type: service.type, isActive: true } },
      upsert: true,
    },
  })));
  const trains = await Train.find({ number: { $in: trainNumbers } }).exec();
  const savedTrainsByNumber = new Map(trains.map((train) => [train.number, train]));
  if (trains.length !== 50) throw new Error(`Expected 50 trains after import, found ${trains.length}.`);

  const routeOperations = directions.map(({ direction }) => {
    const train = savedTrainsByNumber.get(direction.number);
    if (!train) throw new Error(`Train ${direction.number} was not found after import.`);
    const stops = direction.stops.map((stop, index) => {
      const station = savedStationsByName.get(stop.station);
      if (!station) throw new Error(`Station ${stop.station} was not found after import.`);
      return {
        station: station._id,
        sequence: index + 1,
        distanceKm: stop.distanceKm,
        arrivalOffsetMinutes: stop.arrivalOffsetMinutes,
        departureOffsetMinutes: stop.departureOffsetMinutes,
      };
    });
    const routeName = `${direction.stops[0].station} to ${direction.stops[direction.stops.length - 1].station}`;
    return {
      updateOne: {
        filter: { code: getRouteCode(direction.number) },
        update: {
          $setOnInsert: {
            name: routeName,
            code: getRouteCode(direction.number),
            stops,
            isActive: true,
          },
        },
        upsert: true,
      },
    };
  });
  await Route.bulkWrite(routeOperations);
  const routes = await Route.find({ code: { $in: routeCodes } }).exec();
  const savedRoutesByCode = new Map(routes.map((route) => [route.code, route]));
  if (routes.length !== 50) throw new Error(`Expected 50 routes after import, found ${routes.length}.`);

  await Promise.all(directions.map(async ({ direction }) => {
    const train = savedTrainsByNumber.get(direction.number);
    const route = savedRoutesByCode.get(getRouteCode(direction.number));
    if (!train || !route) throw new Error(`Train or route ${direction.number} was not found after import.`);

    const schedule = await Schedule.findOne({
      train: train._id,
      route: route._id,
      departureTime: direction.departureTime,
    }).exec();
    if (schedule) {
      if (!schedule.isActive || !hasExpectedDays(schedule.daysOfWeek, direction.daysOfWeek)) {
        throw new Error(`Schedule for train ${direction.number} exists with different or inactive data.`);
      }
    } else {
      await Schedule.create({
        train: train._id,
        route: route._id,
        departureTime: direction.departureTime,
        daysOfWeek: direction.daysOfWeek,
        isActive: true,
      });
    }

    for (const coachSpec of coachSpecs) {
      let coach = await Coach.findOne({ train: train._id, number: coachSpec.number }).exec();
      if (coach) {
        if (!coach.isActive || coach.class !== coachSpec.class || coach.seatCount !== coachSpec.seatCount) {
          throw new Error(`Coach ${coachSpec.number} for train ${direction.number} exists with different data.`);
        }
      } else {
        coach = await Coach.create({ train: train._id, ...coachSpec, isActive: true });
      }

      await Seat.bulkWrite(Array.from({ length: coachSpec.seatCount }, (_, index) => {
        const number = String(index + 1);
        return {
          updateOne: {
            filter: { coach: coach._id, number },
            update: { $setOnInsert: { coach: coach._id, number, isActive: true } },
            upsert: true,
          },
        };
      }));
    }

    for (const fareSpec of fareSpecs) {
      const fare = await Fare.findOne({ route: route._id, class: fareSpec.class }).exec();
      if (fare) {
        if (!fare.isActive || fare.amount !== fareSpec.amount || fare.currency !== 'BDT') {
          throw new Error(`Fare for ${direction.number}/${fareSpec.class} exists with different data.`);
        }
      } else {
        await Fare.create({ route: route._id, ...fareSpec, currency: 'BDT', isActive: true });
      }
    }
  }));

  const activeSchedules = await Schedule.countDocuments({
    train: { $in: trains.map((train) => train._id) },
    route: { $in: routes.map((route) => route._id) },
    isActive: true,
  });
  const coaches = await Coach.find({
    train: { $in: trains.map((train) => train._id) },
    number: { $in: coachSpecs.map((coach) => coach.number) },
    isActive: true,
  }).exec();
  const activeSeats = await Seat.countDocuments({
    coach: { $in: coaches.map((coach) => coach._id) },
    isActive: true,
  });
  const activeFares = await Fare.countDocuments({
    route: { $in: routes.map((route) => route._id) },
    class: { $in: fareSpecs.map((fare) => fare.class) },
    isActive: true,
  });
  if (activeSchedules !== 50 || coaches.length !== 100 || activeSeats !== 1800 || activeFares !== 100) {
    throw new Error(
      `Import verification failed: schedules=${activeSchedules}, coaches=${coaches.length}, ` +
      `seats=${activeSeats}, fares=${activeFares}.`,
    );
  }

  console.info(
    `Ready: 25 public Bangladesh train services represented by 50 directional train numbers, ` +
    `${stationNames.length} stations, 1,800 app-managed seats, and 100 app-managed route/class fares.`,
  );
  console.info(`Timetable source: ${timetable.sourceIndexUrl} (updated ${timetable.sourceLastUpdated}).`);
  console.info('TrainJatri schedules are references only; seats, fares, and tickets are not official Railway products.');
  console.info('Approximate app-only distances are derived from schedule times; existing records were not overwritten or deleted.');
}

seedBangladeshPublicTrains()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Public Bangladesh train seeding failed.');
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
