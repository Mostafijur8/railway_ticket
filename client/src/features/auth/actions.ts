'use server';

import { cookies } from 'next/headers';

export type LogoutActionState = {
  signedOut: true;
  remoteLogoutFailed: boolean;
};

const AUTH_COOKIE_NAMES = ['railway_access', 'accessToken', 'refreshToken', 'auth_session', 'railway_session'];

export async function endSession(): Promise<LogoutActionState> {
  const cookieStore = await cookies();
  const token = cookieStore.get('railway_access')?.value;
  const apiBaseUrl = (process.env.RAILWAY_API_URL ?? 'http://localhost:5000/api/v1').replace(/\/$/, '');
  let remoteLogoutFailed = false;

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
