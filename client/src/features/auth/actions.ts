'use server';

import { cookies } from 'next/headers';

export type LogoutActionState = {
  signedOut: true;
};

const AUTH_COOKIE_NAMES = ['railway_access', 'accessToken', 'refreshToken', 'auth_session', 'railway_session'];

export async function endSession(): Promise<LogoutActionState> {
  const cookieStore = await cookies();
  const token = cookieStore.get('railway_access')?.value;
  const apiBaseUrl = (process.env.RAILWAY_API_URL ?? 'http://localhost:5000/api/v1').replace(/\/$/, '');

  if (token) {
    try {
      await fetch(`${apiBaseUrl}/auth/logout`, {
        method: 'POST',
        headers: { Cookie: `railway_access=${token}` },
        cache: 'no-store',
      });
    } catch {
      // Always clear the browser cookie even when the API cannot be reached.
    }
  }

  for (const cookieName of AUTH_COOKIE_NAMES) {
    if (cookieStore.has(cookieName)) {
      cookieStore.delete(cookieName);
    }
  }

  return { signedOut: true };
}
