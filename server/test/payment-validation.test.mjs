import test from 'node:test';
import assert from 'node:assert/strict';
import { failPaymentSchema, initiatePaymentSchema, paymentParamsSchema } from '../dist/modules/payments/payment.validation.js';

test('payment schemas accept trimmed Mongo identifiers', () => {
  const id = '507f1f77bcf86cd799439011';

  assert.equal(initiatePaymentSchema.parse({ bookingId: ` ${id} ` }).bookingId, id);
  assert.equal(paymentParamsSchema.parse({ paymentId: ` ${id} ` }).paymentId, id);
});

test('payment schemas reject malformed identifiers', () => {
  assert.equal(initiatePaymentSchema.safeParse({ bookingId: 'not-an-id' }).success, false);
  assert.equal(paymentParamsSchema.safeParse({ paymentId: '123' }).success, false);
});

test('payment failure reason is trimmed and capped', () => {
  assert.equal(failPaymentSchema.parse({ reason: '  declined  ' }).reason, 'declined');
  assert.equal(failPaymentSchema.safeParse({ reason: 'x'.repeat(301) }).success, false);
});
