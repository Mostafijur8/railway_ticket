import { randomBytes, scrypt as scryptCallback, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { environment } from '../../config/environment.js';
import type { UserRole } from '../users/user.model.js';

function scrypt(password: string, salt: Buffer, keyLength: number, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, keyLength, options, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}
let dummyPasswordHashPromise: Promise<string> | undefined;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = (await scrypt(password, salt, 64, {
    N: 2 ** 17,
    r: 8,
    p: 1,
    maxmem: 256 * 1024 * 1024,
  })) as Buffer;

  return `scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [algorithm, saltText, keyText] = storedHash.split('$');
  if (algorithm !== 'scrypt' || !saltText || !keyText) return false;

  const salt = Buffer.from(saltText, 'base64url');
  const expected = Buffer.from(keyText, 'base64url');
  const actual = (await scrypt(password, salt, expected.length, {
    N: 2 ** 17,
    r: 8,
    p: 1,
    maxmem: 256 * 1024 * 1024,
  })) as Buffer;

  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function verifyUnknownAccountPassword(password: string): Promise<void> {
  dummyPasswordHashPromise ??= hashPassword('not-a-real-user-password');
  await verifyPassword(password, await dummyPasswordHashPromise);
}

export function signToken(userId: string, role: UserRole, tokenVersion: number): string {
  return jwt.sign({ role, ver: tokenVersion }, environment.JWT_SECRET, {
    algorithm: 'HS256',
    subject: userId,
    expiresIn: environment.JWT_EXPIRES_IN,
    issuer: 'railway-ticket-api',
    audience: 'railway-ticket-client',
  });
}

export function verifyToken(token: string): { sub: string; role: UserRole; ver: number } | null {
  try {
    const claims = jwt.verify(token, environment.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'railway-ticket-api',
      audience: 'railway-ticket-client',
    }) as JwtPayload;
    if (typeof claims.sub !== 'string' || !['PASSENGER', 'ADMIN', 'SUPER_ADMIN'].includes(String(claims.role))) return null;
    if (!Number.isInteger(claims.ver) || Number(claims.ver) < 0) return null;
    return { sub: claims.sub, role: claims.role as UserRole, ver: Number(claims.ver) };
  } catch {
    return null;
  }
}
