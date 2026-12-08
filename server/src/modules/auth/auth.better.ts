import { MongoClient } from 'mongodb';
import { betterAuth } from 'better-auth/minimal';
import { APIError } from 'better-auth/api';
import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { environment } from '../../config/environment.js';
import { sendPasswordResetEmail } from './password-reset-email.js';

const mongoClient = new MongoClient(environment.MONGODB_URI);
const database = mongoClient.db();

export const betterAuthInstance = betterAuth({
  appName: 'Railway Ticket',
  baseURL: environment.BETTER_AUTH_URL,
  basePath: '/api/auth',
  secret: environment.BETTER_AUTH_SECRET,
  trustedOrigins: environment.CLIENT_ORIGINS,
  database: mongodbAdapter(database, { transaction: false }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 1024,
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendPasswordResetEmail({ to: user.email, name: user.name, resetUrl: url });
    },
  },
  user: {
    modelName: 'users',
    additionalFields: {
      phone: { type: 'string', required: true, unique: true },
      role: { type: 'string', required: false, defaultValue: 'PASSENGER', input: false },
      status: { type: 'string', required: false, defaultValue: 'ACTIVE', input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const userWithPhone = user as typeof user & { phone?: unknown };
          const fullName = user.name.trim();
          const phone = normalizeBangladeshPhone(userWithPhone.phone);
          if (fullName.length < 2 || fullName.length > 50) {
            throw new APIError('BAD_REQUEST', { message: 'Name must be between 2 and 50 characters.' });
          }
          if (!phone) {
            throw new APIError('BAD_REQUEST', { message: 'Enter a valid Bangladesh mobile number.' });
          }
          const phoneOwner = await database.collection('users').findOne({ phone }, { projection: { _id: 1 } });
          if (phoneOwner) {
            throw new APIError('UNPROCESSABLE_ENTITY', {
              message: 'An account already uses this mobile number.',
              code: 'PHONE_ALREADY_EXISTS',
            });
          }
          return { data: { ...user, name: fullName, email: user.email.trim().toLowerCase(), phone, role: 'PASSENGER', status: 'ACTIVE' } };
        },
      },
    },
  },
});

function normalizeBangladeshPhone(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  let compact = value.trim().replace(/[\s()-]/g, '');
  if (compact.startsWith('+880')) compact = `0${compact.slice(4)}`;
  else if (compact.startsWith('880')) compact = `0${compact.slice(3)}`;
  return /^01[3-9]\d{8}$/.test(compact) ? compact : null;
}
