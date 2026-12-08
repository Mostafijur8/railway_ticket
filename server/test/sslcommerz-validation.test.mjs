import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isExpectedSslCommerzGatewayUrl,
  matchesSslCommerzPayment,
} from '../dist/modules/payments/sslcommerz-validation.js';

const expected = {
  transactionReference: 'TXN-20261208-ABC12345',
  validationId: 'VAL-123',
  amount: 800,
  currency: 'BDT',
};

const validResponse = {
  status: 'VALID',
  tran_id: expected.transactionReference,
  val_id: expected.validationId,
  amount: '800.00',
  currency_type: 'BDT',
  risk_level: '0',
};

test('accepts a verified SSLCommerz transaction matching the stored payment', () => {
  assert.equal(matchesSslCommerzPayment(validResponse, expected), true);
});

test('accepts an idempotent provider validation status', () => {
  assert.equal(matchesSslCommerzPayment({ ...validResponse, status: 'VALIDATED' }, expected), true);
});

test('rejects mismatched payment amount, currency, transaction, or validation ID', () => {
  assert.equal(matchesSslCommerzPayment({ ...validResponse, amount: '801.00' }, expected), false);
  assert.equal(matchesSslCommerzPayment({ ...validResponse, currency_type: 'USD' }, expected), false);
  assert.equal(matchesSslCommerzPayment({ ...validResponse, tran_id: 'OTHER' }, expected), false);
  assert.equal(matchesSslCommerzPayment({ ...validResponse, val_id: 'OTHER' }, expected), false);
  assert.equal(matchesSslCommerzPayment({ ...validResponse, val_id: undefined }, expected), false);
  assert.equal(matchesSslCommerzPayment({ ...validResponse, amount: '800.004' }, expected), false);
});

test('rejects unverified and malformed gateway return URLs', () => {
  assert.equal(isExpectedSslCommerzGatewayUrl('https://sandbox.sslcommerz.com/gw', 'sandbox'), true);
  assert.equal(isExpectedSslCommerzGatewayUrl('https://securepay.sslcommerz.com/gw', 'live'), true);
  assert.equal(isExpectedSslCommerzGatewayUrl('http://sandbox.sslcommerz.com/gw', 'sandbox'), false);
  assert.equal(isExpectedSslCommerzGatewayUrl('https://sandbox.sslcommerz.com:8443/gw', 'sandbox'), false);
  assert.equal(isExpectedSslCommerzGatewayUrl('https://user@sandbox.sslcommerz.com/gw', 'sandbox'), false);
  assert.equal(isExpectedSslCommerzGatewayUrl('https://attacker.example/gw', 'sandbox'), false);
  assert.equal(isExpectedSslCommerzGatewayUrl('not-a-url', 'sandbox'), false);
});
