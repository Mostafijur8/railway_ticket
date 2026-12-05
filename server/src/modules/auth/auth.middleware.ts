import type { RequestHandler } from 'express';
import { environment } from '../../config/environment.js';
import { User, type UserRole } from '../users/user.model.js';
import { verifyToken } from './auth.security.js';
import { betterAuthInstance } from './auth.better.js';
import { fromNodeHeaders } from 'better-auth/node';

export const AUTH_COOKIE = 'railway_access';
const authAttempts = new Map<string, { count: number; resetAt: number }>();

declare global {
  namespace Express {
    interface Request {
      authUser?: { id: string; role: UserRole; email?: string; name?: string; phone?: string; image?: string | null };
    }
  }
}

export const requireAuth: RequestHandler = async (request, response, next) => {
  try {
    const session = await betterAuthInstance.api.getSession({ headers: fromNodeHeaders(request.headers) });
    if (session) {
      const { user } = session;
      const role = String(user.role);
      if (user.status !== 'ACTIVE' || !['PASSENGER', 'ADMIN', 'SUPER_ADMIN'].includes(role)) {
        response.status(401).json({ error: 'UNAUTHENTICATED' });
        return;
      }
      request.authUser = { id: user.id, role: role as UserRole, email: user.email, name: user.name, phone: user.phone, image: user.image };
      next();
      return;
    }
  } catch (error) {
    next(error);
    return;
  }

  const token = request.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${AUTH_COOKIE}=`))
    ?.slice(AUTH_COOKIE.length + 1);

  const claims = token ? verifyToken(token) : null;
  if (!claims) {
    response.status(401).json({ error: 'UNAUTHENTICATED' });
    return;
  }

  let user;
  try {
    user = await User.findById(claims.sub).select('role status +tokenVersion');
  } catch (error) {
    next(error);
    return;
  }
  if (!user || user.status !== 'ACTIVE' || user.tokenVersion !== claims.ver) {
    response.status(401).json({ error: 'UNAUTHENTICATED' });
    return;
  }

  request.authUser = { id: user.id, role: user.role };
  next();
};

export function requireRole(...roles: UserRole[]): RequestHandler {
  return (request, response, next) => {
    if (!request.authUser) {
      response.status(401).json({ error: 'UNAUTHENTICATED' });
      return;
    }

    if (!roles.includes(request.authUser.role)) {
      response.status(403).json({ error: 'FORBIDDEN' });
      return;
    }

    next();
  };
}

export const requireSameOrigin: RequestHandler = (request, response, next) => {
  const origin = request.get('origin')?.replace(/\/$/, '');
  if (origin && !environment.CLIENT_ORIGINS.includes(origin)) {
    response.status(403).json({ error: 'INVALID_ORIGIN' });
    return;
  }
  next();
};

export function limitAuthAttempts(maxAttempts: number, windowMs: number): RequestHandler {
  return (request, response, next) => {
    const now = Date.now();
    const key = `${request.ip ?? 'unknown'}:${request.path}`;
    let entry = authAttempts.get(key);

    if (!entry || entry.resetAt <= now) {
      if (authAttempts.size > 10_000) {
        for (const [storedKey, storedEntry] of authAttempts) {
          if (storedEntry.resetAt <= now) authAttempts.delete(storedKey);
        }
      }
      entry = { count: 0, resetAt: now + windowMs };
      authAttempts.set(key, entry);
    }

    if (entry.count >= maxAttempts) {
      response.status(429).json({
        status: 'error',
        error: { code: 'TOO_MANY_ATTEMPTS', message: 'Too many attempts. Try again later.' },
      });
      return;
    }

    entry.count += 1;
    next();
  };
}
