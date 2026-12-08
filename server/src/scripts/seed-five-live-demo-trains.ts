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

const ROUTE_CODE = 'DEMO-01';
const DAYS_OF_WEEK = [0, 1, 2, 3, 4, 5, 6];

const trainSpecs = [
  { name: 'Subarna Express', number: '701', departureTime: '07:00', type: 'INTERCITY' as const },
  { name: 'Turna Express', number: '741', departureTime: '09:30', type: 'INTERCITY' as const },
  { name: 'Sundarban Express', number: '726', departureTime: '12:15', type: 'INTERCITY' as const },
  { name: 'Paharika Express', number: '719', departureTime: '15:45', type: 'MAIL_EXPRESS' as const },
  { name: 'Sonar Bangla Express', number: '787', departureTime: '18:30', type: 'INTERCITY' as const },
];

async function seedFiveLiveDemoTrains(): Promise<void> {
  if (environment.NODE_ENV === 'production') {
    throw new Error('This demo seeding command is disabled in production.');
  }

  await connectDatabase(environment.MONGODB_URI);

  const route = await Route.findOne({ code: ROUTE_CODE, isActive: true }).exec();
  if (!route) {
    throw new Error(`Active route ${ROUTE_CODE} was not found. Run "npm run seed:demo" first.`);
  }

  for (const spec of trainSpecs) {
    let train = await Train.findOne({ number: spec.number }).exec();
    if (train) {
      if (train.name !== spec.name || train.type !== spec.type || !train.isActive) {
        throw new Error(`Train ${spec.number} already exists with different data; no records were overwritten.`);
      }
    } else {
      train = await Train.create({
        name: spec.name,
        number: spec.number,
        type: spec.type,
        isActive: true,
      });
    }

    await Schedule.updateOne(
      { train: train._id, route: route._id, departureTime: spec.departureTime },
      {
        $setOnInsert: {
          train: train._id,
          route: route._id,
          departureTime: spec.departureTime,
          daysOfWeek: DAYS_OF_WEEK,
          isActive: true,
        },
      },
      { upsert: true },
    );

    for (const coachSpec of [
      { number: 'S1', class: 'SHOVAN' as const, seatCount: 20 },
      { number: 'N1', class: 'SNIGDHA' as const, seatCount: 16 },
    ]) {
      let coach = await Coach.findOne({ train: train._id, number: coachSpec.number }).exec();
      if (coach) {
        if (
          !coach.isActive ||
          coach.class !== coachSpec.class ||
          coach.seatCount !== coachSpec.seatCount
        ) {
          throw new Error(`Coach ${coachSpec.number} on train ${spec.number} exists with different data.`);
        }
      } else {
        coach = await Coach.create({
          train: train._id,
          number: coachSpec.number,
          class: coachSpec.class,
          seatCount: coachSpec.seatCount,
          isActive: true,
        });
      }

      await Seat.bulkWrite(
        Array.from({ length: coachSpec.seatCount }, (_, index) => {
          const seatNumber = String(index + 1);
          return {
            updateOne: {
              filter: { coach: coach!._id, number: seatNumber },
              update: { $setOnInsert: { coach: coach!._id, number: seatNumber, isActive: true } },
              upsert: true,
            },
          };
        }),
      );
    }

    for (const fareSpec of [
      { class: 'SHOVAN' as const, amount: 500 },
      { class: 'SNIGDHA' as const, amount: 800 },
    ]) {
      await Fare.updateOne(
        { route: route._id, class: fareSpec.class },
        {
          $setOnInsert: {
            route: route._id,
            class: fareSpec.class,
            amount: fareSpec.amount,
            currency: 'BDT',
            isActive: true,
          },
        },
        { upsert: true },
      );
    }
  }

  for (const spec of trainSpecs) {
    const train = await Train.findOne({ number: spec.number }).lean();
    if (!train) throw new Error(`Verification failed: train ${spec.number} was not found.`);
    const schedule = await Schedule.findOne({
      train: train._id,
      route: route._id,
      departureTime: spec.departureTime,
      isActive: true,
    }).lean();
    if (!schedule) throw new Error(`Verification failed: schedule for train ${spec.number} was not found.`);

    const coachCount = await Coach.countDocuments({ train: train._id, isActive: true });
    if (coachCount !== 2) throw new Error(`Verification failed: train ${spec.number} should have 2 active coaches.`);

    const coaches = await Coach.find({ train: train._id, isActive: true }).select('_id').lean();
    const seatCount = await Seat.countDocuments({
      coach: { $in: coaches.map((coach) => coach._id) },
      isActive: true,
    });
    if (seatCount !== 36) throw new Error(`Verification failed: train ${spec.number} should have 36 active seats.`);
  }

  console.info(`Ready: ${trainSpecs.length} searchable application-managed trains configured on ${ROUTE_CODE}.`);
  console.info('Each train has 2 active coaches, 36 seats, 2 fares, and a daily schedule.');
  console.info('Existing records were not deleted or overwritten.');
}

seedFiveLiveDemoTrains()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Five-train demo seeding failed.');
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
