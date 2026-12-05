import { randomBytes } from 'node:crypto';
import { todayInDhaka } from './time.js';

/** Generate a human-readable, non-official application reference. */
export function generateReference(prefix: 'BK' | 'PAY' | 'TXN' | 'TKT' | 'CXL' | 'RFD'): string {
  const date = todayInDhaka().replaceAll('-', '');
  const random = randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}-${date}-${random}`;
}
