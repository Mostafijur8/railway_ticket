import { cookies } from 'next/headers';

export type ServerApiResult<T> = { data: T | null; status: number; unavailable: boolean };

export async function getServerApi<T>(path: string): Promise<ServerApiResult<T>> {
  const cookieStore = await cookies();
  const token = cookieStore.get('railway_access')?.value;
  if (!token) return { data: null, status: 401, unavailable: false };

  const baseUrl = (process.env.RAILWAY_API_URL ?? 'http://localhost:5000/api/v1').replace(/\/$/, '');
  try {
    const response = await fetch(`${baseUrl}/${path.split('/').map(encodeURIComponent).join('/')}`, {
      headers: { Cookie: `railway_access=${token}` },
      cache: 'no-store',
    });
    if (!response.ok) return { data: null, status: response.status, unavailable: response.status >= 500 || response.status === 404 };
    const result = await response.json() as { data?: T };
    return { data: result.data ?? null, status: response.status, unavailable: false };
  } catch {
    return { data: null, status: 503, unavailable: true };
  }
}
