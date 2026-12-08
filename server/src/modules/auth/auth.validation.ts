import { z } from 'zod';

const passwordSchema = z.string().min(8, 'Password must contain at least 8 characters');

const bangladeshPhoneSchema = z.string().trim().transform((value) => {
  const compact = value.replace(/[\s()-]/g, '');
  if (compact.startsWith('+880')) return `0${compact.slice(4)}`;
  if (compact.startsWith('880')) return `0${compact.slice(3)}`;
  return compact;
}).refine((value) => /^01[3-9]\d{8}$/.test(value), 'Enter a valid Bangladesh mobile number');

const profileImageSchema = z.string().max(750_000).refine((value) => {
  if (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) return true;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}, 'Enter an HTTP(S) image URL or upload a supported image.');

export const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(50),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  phone: bangladeshPhoneSchema,
  password: passwordSchema,
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(50),
  phone: bangladeshPhoneSchema,
  image: profileImageSchema.nullable().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(1, 'The reset token is missing'),
  newPassword: passwordSchema,
});
