import 'dotenv/config';
import { randomBytes, randomInt } from 'node:crypto';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { environment } from '../config/environment.js';
import { hashPassword } from '../modules/auth/auth.security.js';
import { User } from '../modules/users/user.model.js';

async function provisionDemoAdmin(): Promise<void> {
  if (environment.NODE_ENV === 'production') {
    throw new Error('Demo admin provisioning is disabled in production.');
  }

  const email = (process.argv[2] ?? 'admin@gmail.com').trim().toLowerCase();
  await connectDatabase(environment.MONGODB_URI);

  if (await User.exists({ email })) {
    throw new Error(`An account already uses ${email}; no account or password was changed.`);
  }

  const phone = await findAvailableDemoPhone();
  const password = randomBytes(24).toString('base64url');
  await User.create({
    name: 'Demo Admin',
    email,
    phone,
    passwordHash: await hashPassword(password),
    role: 'ADMIN',
    status: 'ACTIVE',
  });

  console.info(`Demo admin created. Login ID: ${email}`);
  console.info(`Temporary password (shown once): ${password}`);
  console.info(
    'Change the password after first sign-in. No existing records were changed or deleted.',
  );
}

async function findAvailableDemoPhone(): Promise<string> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const phone = `${String(randomInt(0, 100_000_000)).padStart(8, '0')}`;
    if (!(await User.exists({ phone }))) return phone;
  }
  throw new Error('Could not allocate an unused demo phone number.');
}

provisionDemoAdmin()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : 'Demo admin provisioning failed.');
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
