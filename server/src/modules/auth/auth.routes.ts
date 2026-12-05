import { Router } from 'express';
import { z } from 'zod';
import { environment } from '../../config/environment.js';
import { validateRequest } from '../../middleware/validate-request.js';
import { User } from '../users/user.model.js';
import { AUTH_COOKIE, limitAuthAttempts, requireAuth, requireSameOrigin } from './auth.middleware.js';
import { signToken, verifyPassword, verifyUnknownAccountPassword } from './auth.security.js';
import { loginSchema } from './auth.validation.js';

export const authRouter = Router();

authRouter.post('/login', requireSameOrigin, limitAuthAttempts(10, 15 * 60 * 1000), validateRequest(loginSchema), async (request, response) => {
  const { email, password } = request.body as z.infer<typeof loginSchema>;
  const user = await User.findOne({ email }).select('+passwordHash +tokenVersion');
  const passwordMatches = user && typeof user.passwordHash === 'string'
    ? await verifyPassword(password, user.passwordHash)
    : await verifyUnknownAccountPassword(password).then(() => false);
  if (!user || user.status !== 'ACTIVE' || !passwordMatches) {
    response.status(401).json({
      status: 'error',
      error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect' },
    });
    return;
  }

  setAuthCookie(response, signToken(user.id, user.role, user.tokenVersion));
  response.json({
    status: 'ok',
    data: { user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } },
  });
});

authRouter.get('/me', requireAuth, async (request, response) => {
  const sessionUser = request.authUser!;
  if (sessionUser.email && sessionUser.name && sessionUser.phone) {
    response.json({ status: 'ok', data: { user: {
      id: sessionUser.id,
      name: sessionUser.name,
      email: sessionUser.email,
      phone: sessionUser.phone,
      role: sessionUser.role,
    } } });
    return;
  }

  const user = await User.findById(sessionUser.id).select('name email phone role').lean();
  if (!user) {
    response.status(401).json({ status: 'error', error: { code: 'UNAUTHENTICATED', message: 'Sign in to continue' } });
    return;
  }

  response.json({ status: 'ok', data: { user: {
    id: user._id.toString(), name: user.name, email: user.email, phone: user.phone, role: user.role,
  } } });
});

authRouter.post('/logout', requireSameOrigin, requireAuth, async (request, response) => {
  await User.updateOne({ _id: request.authUser!.id }, { $inc: { tokenVersion: 1 } });
  response.clearCookie(AUTH_COOKIE, cookieOptions());
  response.json({ status: 'ok', message: 'Signed out successfully' });
});

function setAuthCookie(response: import('express').Response, token: string): void {
  response.cookie(AUTH_COOKIE, token, {
    ...cookieOptions(),
    maxAge: environment.JWT_EXPIRES_IN * 1000,
  });
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: environment.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  };
}
