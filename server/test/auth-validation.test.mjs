import test from 'node:test';
import assert from 'node:assert/strict';
import { loginSchema, profileUpdateSchema, registerSchema } from '../dist/modules/auth/auth.validation.js';

test('registration normalizes email and Bangladesh phone number', () => {
  const result = registerSchema.parse({
    fullName: '  Demo Passenger ',
    email: ' DEMO@EXAMPLE.COM ',
    phone: '+880 1712345678',
    password: 'valid-password',
  });

  assert.equal(result.fullName, 'Demo Passenger');
  assert.equal(result.email, 'demo@example.com');
  assert.equal(result.phone, '01712345678');
});

test('registration rejects invalid Bangladesh phone numbers', () => {
  const result = registerSchema.safeParse({
    fullName: 'Demo Passenger',
    email: 'demo@example.com',
    phone: '01234567890',
    password: 'valid-password',
  });

  assert.equal(result.success, false);
});

test('login normalizes email before validation', () => {
  assert.equal(loginSchema.parse({ email: ' DEMO@EXAMPLE.COM ', password: 'pass' }).email, 'demo@example.com');
});

test('profile update accepts URL images and explicit image removal', () => {
  const base = { name: '  Demo User ', phone: '01712345678' };

  assert.deepEqual(profileUpdateSchema.parse({ ...base, image: 'https://example.com/avatar.png' }), {
    name: 'Demo User',
    phone: '01712345678',
    image: 'https://example.com/avatar.png',
  });
  assert.equal(profileUpdateSchema.parse({ ...base, image: null }).image, null);
});

test('profile update rejects non-HTTP image URLs', () => {
  const result = profileUpdateSchema.safeParse({
    name: 'Demo User',
    phone: '01712345678',
    image: 'javascript:alert(1)',
  });

  assert.equal(result.success, false);
});
