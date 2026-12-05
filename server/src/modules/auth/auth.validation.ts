import { z } from 'zod';

const passwordSchema = z.string().min(8, 'Password must contain at least 8 characters');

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
  password: z.string().min(1),
});
