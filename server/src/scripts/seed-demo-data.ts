import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { environment } from '../config/environment.js';
import { Coach } from '../modules/coaches/coach.model.js';
import { Fare } from '../modules/fares/fare.model.js';
import { Route } from '../modules/routes/route.model.js';
import { Schedule } from '../modules/schedules/schedule.model.js';
import { Seat } from '../modules/seats/seat.model.js';
import { Station } from '../modules/stations/station.model.js';
import { Train } from '../modules/trains/train.model.js';

let insertedCount = 0;
let existingCount = 0;

async function seedDemoData(): Promise<void> {
  await connectDatabase(environment.MONGODB_URI);

  const dhaka = await ensure(
    () => Station.findOne({ code: 'DEMODHK' }).exec(),
    () => Station.create({ name: 'Demo Dhaka Station', code: 'DEMODHK', city: 'Dhaka', isActive: true }),
  );
  const cumilla = await ensure(
    () => Station.findOne({ code: 'DEMOCUM' }).exec(),
    () => Station.create({ name: 'Demo Cumilla Station', code: 'DEMOCUM', city: 'Cumilla', isActive: true }),
  );
  const chattogram = await ensure(
    () => Station.findOne({ code: 'DEMOCTG' }).exec(),
    () => Station.create({ name: 'Demo Chattogram Station', code: 'DEMOCTG', city: 'Chattogram', isActive: true }),
  );

  const train = await ensure(
    () => Train.findOne({ number: 'DMX-001' }).exec(),
    () => Train.create({ name: 'Demo Express', number: 'DMX-001', type: 'INTERCITY', isActive: true }),
  );

  const route = await ensure(
    () => Route.findOne({ code: 'DEMO-01' }).exec(),
    () => Route.create({
      name: 'Demo Dhaka-Cumilla-Chattogram',
      code: 'DEMO-01',
      stops: [
        { station: dhaka._id, sequence: 1, distanceKm: 0, arrivalOffsetMinutes: 0, departureOffsetMinutes: 0 },
        { station: cumilla._id, sequence: 2, distanceKm: 190, arrivalOffsetMinutes: 150, departureOffsetMinutes: 155 },
        { station: chattogram._id, sequence: 3, distanceKm: 320, arrivalOffsetMinutes: 300, departureOffsetMinutes: 300 },
      ],
      isActive: true,
    }),
  );
  if (!route.isActive) {
    route.isActive = true;
    await route.save();
  }

  const schedule = await ensure(
    () => Schedule.findOne({ train: train._id, route: route._id, departureTime: '06:00' }).exec(),
    () => Schedule.create({
      train: train._id,
      route: route._id,
      departureTime: '06:00',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      isActive: true,
    }),
  );

  const coaches = await Promise.all([
    ensure(
      () => Coach.findOne({ train: train._id, number: 'D1' }).exec(),
      () => Coach.create({ train: train._id, number: 'D1', class: 'SNIGDHA', seatCount: 4, isActive: true }),
    ),
    ensure(
      () => Coach.findOne({ train: train._id, number: 'S1' }).exec(),
      () => Coach.create({ train: train._id, number: 'S1', class: 'SHOVAN', seatCount: 4, isActive: true }),
    ),
  ]);

  const seatTasks = coaches.flatMap((coach) =>
    Array.from({ length: 4 }, (_, index) => {
      const number = String(index + 1);
      return ensure(
        () => Seat.findOne({ coach: coach._id, number }).exec(),
        () => Seat.create({ coach: coach._id, number, isActive: true }),
      );
    }),
  );
  await Promise.all(seatTasks);

  await Promise.all([
    ensure(
      () => Fare.findOne({ route: route._id, class: 'SNIGDHA' }).exec(),
      () => Fare.create({ route: route._id, class: 'SNIGDHA', amount: 800, currency: 'BDT', isActive: true }),
    ),
    ensure(
      () => Fare.findOne({ route: route._id, class: 'SHOVAN' }).exec(),
      () => Fare.create({ route: route._id, class: 'SHOVAN', amount: 500, currency: 'BDT', isActive: true }),
    ),
  ]);

  console.info(`Demo data ready for schedule ${schedule.id}. Inserted: ${insertedCount}; already present: ${existingCount}.`);
  console.info('No user, booking, payment, or existing record was deleted or overwritten.');
}

async function ensure<T>(findExisting: () => Promise<T | null>, create: () => Promise<T>): Promise<T> {
  const existing = await findExisting();
  if (existing) {
    existingCount += 1;
    return existing;
  }

  const created = await create();
  insertedCount += 1;
  return created;
}

seedDemoData()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Demo data seeding failed.');
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
