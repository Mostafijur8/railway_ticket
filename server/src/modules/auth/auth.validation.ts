import { z } from 'zod';

const passwordSchema = z.string().min(8).max(128)
  .regex(/[a-z]/, 'Password must include a lowercase letter')
  .regex(/[A-Z]/, 'Password must include an uppercase letter')
  .regex(/\d/, 'Password must include a number');

export const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(50),
  email: z.email().trim().toLowerCase(),
  phone: z.string().trim().transform((value) => {
    const compact = value.replace(/[\s()-]/g, '');
    if (compact.startsWith('+880')) return `0${compact.slice(4)}`;
    if (compact.startsWith('880')) return `0${compact.slice(3)}`;
    return compact;
  }).refine((value) => /^01[3-9]\d{8}$/.test(value), 'Enter a valid Bangladesh mobile number'),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1).max(128),
});
