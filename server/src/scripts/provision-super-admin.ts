import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { environment } from '../config/environment.js';
import { User } from '../modules/users/user.model.js';

const BOOTSTRAP_LOCK_ID = 'first-super-admin';
type SystemSetting = { _id: string; ownerToken: string; createdAt: Date; expiresAt?: Date; completedAt?: Date };

async function provisionFirstSuperAdmin(): Promise<void> {
  const emailArgument = process.argv[2]?.trim().toLowerCase();
  if (!emailArgument) {
    throw new Error('Usage: npm run provision:super-admin -- <registered-email>');
  }

  const prompt = createInterface({ input, output });
  try {
    const confirmation = await prompt.question(
      `Promote the active account ${emailArgument} to SUPER_ADMIN? Type the email to confirm: `,
    );
    if (confirmation.trim().toLowerCase() !== emailArgument) {
      throw new Error('Confirmation did not match; no account was changed.');
    }
  } finally {
    prompt.close();
  }

  await connectDatabase(environment.MONGODB_URI);

  const ownerToken = randomUUID();
  const settings = mongoose.connection.collection<SystemSetting>('system_settings');
  const now = new Date();
  try {
    // The unique _id makes the one-time bootstrap claim atomic across processes.
    await settings.findOneAndUpdate(
      { _id: BOOTSTRAP_LOCK_ID, expiresAt: { $lt: now } },
      {
        $set: { ownerToken, expiresAt: new Date(now.getTime() + 30 * 60 * 1000) },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true, returnDocument: 'after' },
    );
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new Error('First Super Admin has already been provisioned or another provisioning run is active.');
    }
    throw error;
  }

  let completed = false;
  try {
    const existingSuperAdmin = await User.exists({ role: 'SUPER_ADMIN' });
    if (existingSuperAdmin) {
      throw new Error('A SUPER_ADMIN already exists; this one-time command cannot replace or add one.');
    }

    const result = await User.updateOne(
      { email: emailArgument, role: 'PASSENGER', status: 'ACTIVE' },
      { $set: { role: 'SUPER_ADMIN' } },
    );
    if (result.modifiedCount !== 1) {
      throw new Error('No active passenger account matched that email; register and activate it first.');
    }

    await settings.updateOne(
      { _id: BOOTSTRAP_LOCK_ID, ownerToken },
      { $set: { completedAt: new Date() }, $unset: { expiresAt: '' } },
    );
    completed = true;
    console.info(`Provisioned ${emailArgument} as the first SUPER_ADMIN.`);
  } finally {
    if (!completed) {
      await settings.deleteOne({ _id: BOOTSTRAP_LOCK_ID, ownerToken });
    }
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}

provisionFirstSuperAdmin()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Super Admin provisioning failed.');
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
