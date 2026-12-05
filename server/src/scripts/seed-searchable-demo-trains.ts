import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { environment } from '../config/environment.js';
import { Coach } from '../modules/coaches/coach.model.js';
import { Fare } from '../modules/fares/fare.model.js';
import { Route } from '../modules/routes/route.model.js';
import { Schedule } from '../modules/schedules/schedule.model.js';
import { Seat } from '../modules/seats/seat.model.js';
import { Train } from '../modules/trains/train.model.js';

const TRAIN_COUNT = 100;
const FIRST_TRAIN_NUMBER = 101;
const ROUTE_CODE = 'DEMO-01';
const COACH_NUMBER = 'D1';
const SEAT_NUMBERS = ['1', '2', '3', '4'];
const DAYS_OF_WEEK = [0, 1, 2, 3, 4, 5, 6];
const TRAIN_TYPE = 'INTERCITY';
const CLASS_CODE = 'SNIGDHA';

const trainSpecs = Array.from({ length: TRAIN_COUNT }, (_, index) => {
  const sequence = index + 1;
  const trainNumber = FIRST_TRAIN_NUMBER + index;
  const departureMinutes = 6 * 60 + index * 10;

  return {
    name: `Demo Train ${String(sequence).padStart(3, '0')}`,
    number: `DMO-${trainNumber}`,
    type: TRAIN_TYPE,
    isActive: true,
    departureTime: `${String(Math.floor(departureMinutes / 60)).padStart(2, '0')}:${String(departureMinutes % 60).padStart(2, '0')}`,
  };
});

async function seedSearchableDemoTrains(): Promise<void> {
  if (environment.NODE_ENV === 'production') {
    throw new Error('Demo train seeding is disabled in production.');
  }

  await connectDatabase(environment.MONGODB_URI);

  const route = await Route.findOne({ code: ROUTE_CODE, isActive: true }).exec();
  if (!route) {
    throw new Error(`Active demo route ${ROUTE_CODE} was not found. Run "npm run seed:demo" first.`);
  }

  const fare = await Fare.findOne({ route: route._id, class: CLASS_CODE, isActive: true }).exec();
  if (!fare) {
    throw new Error(`Active ${CLASS_CODE} fare for ${ROUTE_CODE} was not found. Run "npm run seed:demo" first.`);
  }

  const specsByNumber = new Map(trainSpecs.map((spec) => [spec.number, spec]));
  const existingTrains = await Train.find({ number: { $in: trainSpecs.map((spec) => spec.number) } }).exec();
  for (const train of existingTrains) {
    const expected = specsByNumber.get(train.number);
    if (!expected || train.name !== expected.name || train.type !== expected.type || !train.isActive) {
      throw new Error(`Train number ${train.number} already exists with different or inactive data; nothing was overwritten.`);
    }
  }

  const existingTrainIds = existingTrains.map((train) => train._id);
  if (existingTrainIds.length > 0) {
    const existingSchedules = await Schedule.find({
      train: { $in: existingTrainIds },
      route: route._id,
    }).exec();
    const trainNumbersById = new Map(existingTrains.map((train) => [train._id.toString(), train.number]));
    for (const schedule of existingSchedules) {
      const trainNumber = trainNumbersById.get(schedule.train.toString());
      const expected = trainNumber ? specsByNumber.get(trainNumber) : undefined;
      if (
        expected?.departureTime !== schedule.departureTime
      ) {
        continue;
      }
      if (
        !schedule.isActive ||
        schedule.daysOfWeek.length !== DAYS_OF_WEEK.length ||
        DAYS_OF_WEEK.some((day) => !schedule.daysOfWeek.includes(day))
      ) {
        throw new Error(`A demo schedule at ${schedule.departureTime} already exists with different or inactive data.`);
      }
    }

    const existingCoaches = await Coach.find({ train: { $in: existingTrainIds }, number: COACH_NUMBER }).exec();
    for (const coach of existingCoaches) {
      if (!coach.isActive || coach.class !== CLASS_CODE || coach.seatCount !== SEAT_NUMBERS.length) {
        throw new Error(`A demo coach for train ${coach.train.toString()} already exists with different or inactive data.`);
      }
    }

    const existingSeats = await Seat.find({
      coach: { $in: existingCoaches.map((coach) => coach._id) },
      number: { $in: SEAT_NUMBERS },
    }).exec();
    if (existingSeats.some((seat) => !seat.isActive)) {
      throw new Error('An expected demo seat is inactive; no existing data was changed.');
    }
  }

  const newTrainCount = TRAIN_COUNT - existingTrains.length;
  if (process.argv.includes('--dry-run')) {
    console.info(`Dry run passed: ${newTrainCount} new searchable demo trains can be added; ${existingTrains.length} already exist.`);
    return;
  }

  await Train.bulkWrite(trainSpecs.map((spec) => ({
    updateOne: {
      filter: { number: spec.number },
      update: { $setOnInsert: spec },
      upsert: true,
    },
  })));

  const trains = await Train.find({ number: { $in: trainSpecs.map((spec) => spec.number) } }).exec();
  const trainsByNumber = new Map(trains.map((train) => [train.number, train]));
  if (trains.length !== TRAIN_COUNT) {
    throw new Error(`Expected ${TRAIN_COUNT} demo trains after seeding, found ${trains.length}.`);
  }

  await Promise.all([
    Schedule.bulkWrite(trainSpecs.map((spec) => {
      const train = trainsByNumber.get(spec.number);
      if (!train) throw new Error(`Train ${spec.number} was not found after insertion.`);
      return {
        updateOne: {
          filter: { train: train._id, route: route._id, departureTime: spec.departureTime },
          update: {
            $setOnInsert: {
              train: train._id,
              route: route._id,
              departureTime: spec.departureTime,
              daysOfWeek: DAYS_OF_WEEK,
              isActive: true,
            },
          },
          upsert: true,
        },
      };
    })),
    Coach.bulkWrite(trainSpecs.map((spec) => {
      const train = trainsByNumber.get(spec.number);
      if (!train) throw new Error(`Train ${spec.number} was not found after insertion.`);
      return {
        updateOne: {
          filter: { train: train._id, number: COACH_NUMBER },
          update: {
            $setOnInsert: {
              train: train._id,
              number: COACH_NUMBER,
              class: CLASS_CODE,
              seatCount: SEAT_NUMBERS.length,
              isActive: true,
            },
          },
          upsert: true,
        },
      };
    })),
  ]);

  const coaches = await Coach.find({
    train: { $in: trains.map((train) => train._id) },
    number: COACH_NUMBER,
  }).exec();
  if (coaches.length !== TRAIN_COUNT) {
    throw new Error(`Expected ${TRAIN_COUNT} demo coaches after seeding, found ${coaches.length}.`);
  }
  const seatOperations = coaches.flatMap((coach) =>
    SEAT_NUMBERS.map((number) => ({
      updateOne: {
        filter: { coach: coach._id, number },
        update: { $setOnInsert: { coach: coach._id, number, isActive: true } },
        upsert: true,
      },
    })),
  );
  await Seat.bulkWrite(seatOperations);

  const activeSchedules = await Schedule.find({
    train: { $in: trains.map((train) => train._id) },
    route: route._id,
    isActive: true,
  }).select('train departureTime').lean();
  const activeScheduleKeys = new Set(
    activeSchedules.map((schedule) => `${schedule.train.toString()}/${schedule.departureTime}`),
  );
  const missingScheduleCount = trainSpecs.filter((spec) => {
    const train = trainsByNumber.get(spec.number);
    return !train || !activeScheduleKeys.has(`${train._id.toString()}/${spec.departureTime}`);
  }).length;
  const activeSeats = await Seat.find({
    coach: { $in: coaches.map((coach) => coach._id) },
    number: { $in: SEAT_NUMBERS },
    isActive: true,
  }).select('_id').lean();
  if (missingScheduleCount > 0 || activeSeats.length !== TRAIN_COUNT * SEAT_NUMBERS.length) {
    throw new Error(`Verification failed: ${missingScheduleCount} schedules missing and ${activeSeats.length} active demo seats found.`);
  }

  console.info(`Ready: ${TRAIN_COUNT} synthetic demo trains on ${ROUTE_CODE}, with daily schedules and ${activeSeats.length} seats.`);
  console.info('Demo data only; existing records were not overwritten or deleted.');
}

seedSearchableDemoTrains()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Searchable demo train seeding failed.');
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
