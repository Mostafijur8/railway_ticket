'use server';

import { cookies, headers } from 'next/headers';

export type LogoutActionState = {
  signedOut: true;
  remoteLogoutFailed: boolean;
};

const AUTH_COOKIE_NAMES = [
  'better-auth.session_token',
  '__Secure-better-auth.session_token',
  'better-auth.dont_remember',
  'railway_access',
  'accessToken',
  'refreshToken',
  'auth_session',
  'railway_session',
];

export async function endSession(): Promise<LogoutActionState> {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const requestOrigin = headerStore.get('origin')
    ?? `${headerStore.get('x-forwarded-proto') ?? 'http'}://${headerStore.get('host') ?? 'localhost:3000'}`;
  const token = cookieStore.get('railway_access')?.value;
  const apiBaseUrl = (process.env.RAILWAY_API_URL ?? 'http://localhost:5000/api/v1').replace(/\/$/, '');
  const authBaseUrl = (process.env.BETTER_AUTH_URL ?? 'http://localhost:5000').replace(/\/$/, '');
  const cookieHeader = cookieStore.getAll().map(({ name, value }) => `${name}=${value}`).join('; ');
  let remoteLogoutFailed = false;

  if (cookieStore.has('better-auth.session_token') || cookieStore.has('__Secure-better-auth.session_token')) {
    try {
      const response = await fetch(`${authBaseUrl}/api/auth/sign-out`, {
        method: 'POST',
        headers: { Cookie: cookieHeader, Origin: requestOrigin },
        cache: 'no-store',
      });
      remoteLogoutFailed = !response.ok && response.status !== 401;
    } catch {
      remoteLogoutFailed = true;
    }
  }

  if (token) {
    try {
      const response = await fetch(`${apiBaseUrl}/auth/logout`, {
        method: 'POST',
        headers: { Cookie: `railway_access=${token}` },
        cache: 'no-store',
      });
      remoteLogoutFailed = !response.ok && response.status !== 401;
    } catch {
      remoteLogoutFailed = true;
    }
  }

  for (const cookieName of AUTH_COOKIE_NAMES) {
    if (cookieStore.has(cookieName)) {
      cookieStore.delete(cookieName);
    }
  }

  return { signedOut: true, remoteLogoutFailed };
}
