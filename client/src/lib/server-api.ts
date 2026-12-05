import { cookies } from 'next/headers';

export type ServerApiResult<T> = { data: T | null; status: number; unavailable: boolean };

export async function getServerApi<T>(path: string): Promise<ServerApiResult<T>> {
  const cookieStore = await cookies();
  const hasSession = cookieStore.has('better-auth.session_token')
    || cookieStore.has('__Secure-better-auth.session_token')
    || cookieStore.has('railway_access');
  if (!hasSession) return { data: null, status: 401, unavailable: false };
  const cookieHeader = cookieStore.getAll().map(({ name, value }) => `${name}=${value}`).join('; ');

  const baseUrl = (process.env.RAILWAY_API_URL ?? 'http://localhost:5000/api/v1').replace(/\/$/, '');
  try {
    const response = await fetch(`${baseUrl}/${path.split('/').map(encodeURIComponent).join('/')}`, {
      headers: { Cookie: cookieHeader },
      cache: 'no-store',
    });
    if (!response.ok) return { data: null, status: response.status, unavailable: response.status >= 500 || response.status === 404 };
    const result = await response.json() as { data?: T };
    return { data: result.data ?? null, status: response.status, unavailable: false };
  } catch {
    return { data: null, status: 503, unavailable: true };
  }
}
