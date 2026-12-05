import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { environment } from '../config/environment.js';
import { Train } from '../modules/trains/train.model.js';

const FIRST_TRAIN_NUMBER = 101;
const TRAIN_COUNT = 100;
const trainNames = [
  'Subarna Express',
  'Mahanagar Prabhati',
  'Mahanagar Godhuli',
  'Ekota Express',
  'Tista Express',
  'Parabat Express',
  'Upakul Express',
  'Karatoya Express',
  'Kapotaksha Express',
  'Jayantika Express',
  'Paharika Express',
  'Mahanagar Express',
  'Udayan Express',
  'Sundarban Express',
  'Rupsha Express',
  'Meghna Express',
  'Barendra Express',
  'Titumir Express',
  'Agnibina Express',
  'Egarosindur Provati',
  'Upaban Express',
  'Turna Express',
  'Brahmaputra Express',
  'Jamuna Express',
  'Simanta Express',
  'Egarosindur Godhuli',
  'Lalmoni Express',
  'Silkcity Express',
  'Madhumati Express',
  'Drutojan Express',
  'Padma Express',
  'Sagardari Express',
  'Chitra Express',
  'Nilsagar Express',
  'Dolonchapa Express',
  'Dhumketu Express',
  'Rangpur Express',
  'Kalni Express',
  'Sirajganj Express',
  'Haor Express',
  'Dhalarchar Express',
  'Kishoreganj Express',
  'Tungipara Express',
  'Bijoy Express',
  'Shonar Bangla Express',
  'Mohanganj Express',
  'Banalata Express',
  'Panchagarh Express',
  'Benapole Express',
  'Kurigram Express',
];

async function seedBangladeshTrainNames(): Promise<void> {
  if (environment.NODE_ENV === 'production') {
    throw new Error('Test train-name seeding is disabled in production.');
  }

  if (trainNames.length * 2 !== TRAIN_COUNT) {
    throw new Error(`Expected ${TRAIN_COUNT} train names from ${trainNames.length} service pairs.`);
  }

  await connectDatabase(environment.MONGODB_URI);

  const operations = Array.from({ length: TRAIN_COUNT }, (_, index) => {
    const trainNumber = `DMO-${FIRST_TRAIN_NUMBER + index}`;
    const oldName = `Demo Train ${String(index + 1).padStart(3, '0')}`;
    const newName = trainNames[Math.floor(index / 2)];
    return { trainNumber, oldName, newName };
  });
  operations.push({ trainNumber: 'DMX-001', oldName: 'Demo Express', newName: 'Chattala Express' });

  const trains = await Train.find({ number: { $in: operations.map((entry) => entry.trainNumber) } }).exec();
  const trainsByNumber = new Map(trains.map((train) => [train.number, train]));

  if (trains.length !== operations.length) {
    throw new Error(`Expected ${operations.length} seeded trains, found ${trains.length}; no names were changed.`);
  }

  const updates = operations.filter(({ trainNumber, oldName, newName }) => {
    const train = trainsByNumber.get(trainNumber);
    if (!train) throw new Error(`Train ${trainNumber} was not found; no names were changed.`);
    if (train.name !== oldName && train.name !== newName) {
      throw new Error(`Train ${trainNumber} has a different name; no names were changed.`);
    }
    return train.name !== newName;
  });

  if (process.argv.includes('--dry-run')) {
    console.info(`Dry run passed: ${updates.length} train names can be changed; ${operations.length - updates.length} already match.`);
    return;
  }

  if (updates.length > 0) {
    await Train.bulkWrite(updates.map(({ trainNumber, newName }) => ({
      updateOne: {
        filter: { number: trainNumber },
        update: { $set: { name: newName } },
      },
    })));
  }

  const updatedTrains = await Train.find({ number: { $in: operations.map((entry) => entry.trainNumber) } })
    .select('number name')
    .lean();
  const verifiedNames = new Map(updatedTrains.map((train) => [train.number, train.name]));
  if (
    updatedTrains.length !== operations.length ||
    operations.some(({ trainNumber, newName }) => verifiedNames.get(trainNumber) !== newName) ||
    updatedTrains.some((train) => train.name.toLowerCase().includes('demo'))
  ) {
    throw new Error('Train-name verification failed.');
  }

  console.info(`Updated ${updates.length} train names to publicly listed Bangladesh passenger-train names.`);
  console.info('Train codes, routes, schedules, seats, and fares were not changed.');
}

seedBangladeshTrainNames()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Bangladesh train-name seeding failed.');
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
