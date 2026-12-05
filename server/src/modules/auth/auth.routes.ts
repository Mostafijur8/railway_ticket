import { Router } from 'express';
import { z } from 'zod';
import { fromNodeHeaders } from 'better-auth/node';
import { environment } from '../../config/environment.js';
import { validateRequest } from '../../middleware/validate-request.js';
import { User } from '../users/user.model.js';
import { betterAuthInstance } from './auth.better.js';
import { AUTH_COOKIE, limitAuthAttempts, requireAuth, requireSameOrigin } from './auth.middleware.js';
import { signToken, verifyPassword, verifyUnknownAccountPassword } from './auth.security.js';
import { loginSchema, profileUpdateSchema } from './auth.validation.js';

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
    data: { user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, image: user.image ?? null } },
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
      image: sessionUser.image ?? null,
    } } });
    return;
  }

  const user = await User.findById(sessionUser.id).select('name email phone role image').lean();
  if (!user) {
    response.status(401).json({ status: 'error', error: { code: 'UNAUTHENTICATED', message: 'Sign in to continue' } });
    return;
  }

  response.json({ status: 'ok', data: { user: {
    id: user._id.toString(), name: user.name, email: user.email, phone: user.phone, role: user.role, image: user.image ?? null,
  } } });
});

authRouter.patch('/me', requireSameOrigin, requireAuth, validateRequest(profileUpdateSchema), async (request, response) => {
  const { name, phone, image } = request.body as z.infer<typeof profileUpdateSchema>;
  const sessionHeaders = fromNodeHeaders(request.headers);
  const session = await betterAuthInstance.api.getSession({ headers: sessionHeaders });
  const userId = session?.user.id ?? request.authUser!.id;
  const phoneOwner = await User.findOne({ phone }).select('_id').lean();

  if (phoneOwner && String(phoneOwner._id) !== userId) {
    response.status(409).json({
      status: 'error',
      error: { code: 'PHONE_ALREADY_EXISTS', message: 'An account already uses this mobile number.' },
    });
    return;
  }

  if (session) {
    await betterAuthInstance.api.updateUser({
      headers: sessionHeaders,
      body: { name, phone, ...(image === undefined ? {} : { image }) },
    });
    response.json({
      status: 'ok',
      data: { user: { id: userId, name, email: session.user.email, phone, role: session.user.role, image: image === undefined ? session.user.image ?? null : image } },
    });
    return;
  }

  const user = await User.findById(userId);
  if (!user) {
    response.status(401).json({ status: 'error', error: { code: 'UNAUTHENTICATED', message: 'Sign in to continue' } });
    return;
  }

  user.name = name;
  user.phone = phone;
  if (image !== undefined) user.image = image;
  await user.save();
  response.json({
    status: 'ok',
    data: { user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, image: user.image ?? null } },
  });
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
