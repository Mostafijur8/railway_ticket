import { z } from 'zod';
import { randomBytes } from 'node:crypto';

const environmentSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(5000),
    CLIENT_ORIGIN: z.string().min(1).default('http://localhost:3000'),
    MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
    JWT_SECRET: z.string().min(32, 'JWT_SECRET must contain at least 32 characters').optional(),
    BETTER_AUTH_SECRET: z
      .string()
      .min(32, 'BETTER_AUTH_SECRET must contain at least 32 characters')
      .optional(),
    BETTER_AUTH_URL: z.string().url().default('http://localhost:5000'),
    JWT_EXPIRES_IN: z.coerce.number().int().positive().max(86_400).default(900),
    PAYMENT_PROVIDER: z.enum(['DEMO', 'SSLCOMMERZ']).default('DEMO'),
    SSLCOMMERZ_MODE: z.enum(['sandbox', 'live']).default('sandbox'),
    SSLCOMMERZ_STORE_ID: z.string().trim().min(1).max(30).optional(),
    SSLCOMMERZ_STORE_PASSWORD: z.string().trim().min(1).max(30).optional(),
    SSLCOMMERZ_CALLBACK_BASE_URL: z.string().url().optional(),
    CLIENT_PUBLIC_URL: z.string().url().optional(),
    RESEND_API_KEY: z.string().trim().min(1).optional(),
    EMAIL_FROM: z.string().trim().min(3).optional(),
  })
  .superRefine((value, context) => {
    if (value.NODE_ENV === 'production' && !value.JWT_SECRET && !value.BETTER_AUTH_SECRET) {
      context.addIssue({
        code: 'custom',
        path: ['BETTER_AUTH_SECRET'],
        message: 'BETTER_AUTH_SECRET is required in production',
      });
    }
    if (value.PAYMENT_PROVIDER === 'SSLCOMMERZ') {
      for (const key of [
        'SSLCOMMERZ_STORE_ID',
        'SSLCOMMERZ_STORE_PASSWORD',
        'SSLCOMMERZ_CALLBACK_BASE_URL',
        'CLIENT_PUBLIC_URL',
      ] as const) {
        if (!value[key]) {
          context.addIssue({
            code: 'custom',
            path: [key],
            message: `${key} is required when PAYMENT_PROVIDER is SSLCOMMERZ`,
          });
        }
      }
      if (value.SSLCOMMERZ_MODE === 'live') {
        for (const key of ['SSLCOMMERZ_CALLBACK_BASE_URL', 'CLIENT_PUBLIC_URL'] as const) {
          const configuredUrl = value[key];
          if (configuredUrl && new URL(configuredUrl).protocol !== 'https:') {
            context.addIssue({
              code: 'custom',
              path: [key],
              message: `${key} must use HTTPS for live SSLCommerz payments`,
            });
          }
        }
      }
    }
  });

const parsedEnvironment = environmentSchema.parse(process.env);
const clientOrigins = [
  ...new Set([
    ...parseClientOrigins(parsedEnvironment.CLIENT_ORIGIN),
    // The public client origin also serves password reset pages, so it must be
    // trusted by CORS and the same-origin checks as well.
    ...(parsedEnvironment.CLIENT_PUBLIC_URL ? [new URL(parsedEnvironment.CLIENT_PUBLIC_URL).origin] : []),
  ]),
];

export const environment = {
  ...parsedEnvironment,
  CLIENT_ORIGINS: clientOrigins,
  // Local development can run without editing .env. Tokens expire when the
  // server restarts unless a stable development secret is configured.
  JWT_SECRET: parsedEnvironment.JWT_SECRET ?? randomBytes(32).toString('base64url'),
  BETTER_AUTH_SECRET:
    parsedEnvironment.BETTER_AUTH_SECRET ??
    parsedEnvironment.JWT_SECRET ??
    randomBytes(32).toString('base64url'),
};

function parseClientOrigins(value: string): string[] {
  const origins = value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      try {
        return new URL(origin).origin;
      } catch {
        throw new Error(`CLIENT_ORIGIN contains an invalid URL: ${origin}`);
      }
    });

  if (origins.length === 0) {
    throw new Error('CLIENT_ORIGIN must contain at least one origin');
  }

  return [...new Set(origins)];
}
