'use server';

import { cookies } from 'next/headers';

export type LogoutActionState = {
  signedOut: true;
};

const AUTH_COOKIE_NAMES = ['accessToken', 'refreshToken', 'auth_session', 'railway_session'];

export async function endSession(): Promise<LogoutActionState> {
  const cookieStore = await cookies();

  for (const cookieName of AUTH_COOKIE_NAMES) {
    if (cookieStore.has(cookieName)) {
      cookieStore.delete(cookieName);
    }
  }

  return { signedOut: true };
}
