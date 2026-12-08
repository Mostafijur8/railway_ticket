import { Router } from 'express';
import { z } from 'zod';
import { fromNodeHeaders } from 'better-auth/node';
import { APIError } from 'better-auth/api';
import { environment } from '../../config/environment.js';
import { validateRequest } from '../../middleware/validate-request.js';
import { ServiceError } from '../../utils/service-error.js';
import { User } from '../users/user.model.js';
import { betterAuthInstance } from './auth.better.js';
import { AUTH_COOKIE, limitAuthAttempts, requireAuth, requireSameOrigin } from './auth.middleware.js';
import { signToken, verifyPassword, verifyUnknownAccountPassword } from './auth.security.js';
import { forgotPasswordSchema, loginSchema, profileUpdateSchema, resetPasswordSchema } from './auth.validation.js';
import { canSendPasswordResetEmail } from './password-reset-email.js';

export const authRouter = Router();

authRouter.post('/login', requireSameOrigin, limitAuthAttempts(10, 15 * 60 * 1000), validateRequest(loginSchema), async (request, response) => {
  const { email, password } = request.body as z.infer<typeof loginSchema>;
  const user = await User.findOne({ email }).select('+passwordHash +tokenVersion');
  // Legacy scrypt passwords stay valid only until the account gains a Better
  // Auth credential (sign-up or password reset). Otherwise an old password
  // would keep working after a reset.
  const legacyPasswordUsable = user && typeof user.passwordHash === 'string'
    ? !(await User.db.collection('account').findOne(
        { userId: user._id, providerId: 'credential' },
        { projection: { _id: 1 } },
      ))
    : false;
  const passwordMatches = legacyPasswordUsable
    ? await verifyPassword(password, user!.passwordHash!)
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

authRouter.post('/password/forgot', requireSameOrigin, limitAuthAttempts(5, 15 * 60 * 1000), validateRequest(forgotPasswordSchema), async (request, response) => {
  const { email } = request.body as z.infer<typeof forgotPasswordSchema>;

  // Without an email provider, production must not pretend a link was sent.
  if (environment.NODE_ENV === 'production' && !canSendPasswordResetEmail()) {
    throw new ServiceError(
      503,
      'PASSWORD_RESET_UNAVAILABLE',
      'Password recovery is not available right now. Please contact support.',
    );
  }

  const clientBaseUrl = (environment.CLIENT_PUBLIC_URL ?? environment.CLIENT_ORIGINS[0]).replace(/\/$/, '');

  try {
    await betterAuthInstance.api.requestPasswordReset({
      body: { email, redirectTo: `${clientBaseUrl}/reset-password` },
      headers: fromNodeHeaders(request.headers),
    });
  } catch (error) {
    request.log.error({ err: error }, 'Password reset request failed');
    throw new ServiceError(
      503,
      'PASSWORD_RESET_UNAVAILABLE',
      'Password recovery is not available right now. Please try again later.',
    );
  }

  // Always return the same message so the response does not reveal whether an
  // account exists for this email address.
  response.json({
    status: 'ok',
    message: 'If an account matches that email, a password reset link has been sent.',
  });
});

authRouter.post('/password/reset', requireSameOrigin, limitAuthAttempts(10, 15 * 60 * 1000), validateRequest(resetPasswordSchema), async (request, response) => {
  const { token, newPassword } = request.body as z.infer<typeof resetPasswordSchema>;

  try {
    await betterAuthInstance.api.resetPassword({
      body: { token, newPassword },
      headers: fromNodeHeaders(request.headers),
    });
  } catch (error) {
    if (error instanceof APIError && error.statusCode < 500) {
      request.log.warn({ code: error.body?.code, status: error.statusCode }, 'Password reset rejected');
      throw new ServiceError(
        400,
        'INVALID_RESET_TOKEN',
        'This password reset link is invalid or has expired. Request a new link.',
      );
    }
    request.log.error({ err: error }, 'Password reset failed');
    throw new ServiceError(
      503,
      'PASSWORD_RESET_UNAVAILABLE',
      'Password recovery is not available right now. Please try again later.',
    );
  }

  response.json({
    status: 'ok',
    message: 'Your password has been updated. You can now sign in with your new password.',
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
