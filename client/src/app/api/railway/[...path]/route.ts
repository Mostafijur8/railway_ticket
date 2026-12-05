import type { NextRequest } from 'next/server';

const API_BASE_URL = (process.env.RAILWAY_API_URL ?? 'http://localhost:5000/api/v1').replace(/\/$/, '');
const METHODS = new Set(['GET', 'POST', 'PATCH', 'DELETE']);

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  if (!path.length || path.some((segment) => !/^[a-z0-9-]+$/i.test(segment)) || !METHODS.has(request.method)) {
    return Response.json({ error: { code: 'NOT_FOUND', message: 'Route not found' } }, { status: 404 });
  }

  const headers = new Headers();
  for (const name of ['content-type', 'cookie', 'origin', 'idempotency-key']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const upstream = await fetch(
      `${API_BASE_URL}/${path.map(encodeURIComponent).join('/')}${request.nextUrl.search}`,
      {
        method: request.method,
        headers,
        body: request.method === 'GET' ? undefined : await request.arrayBuffer(),
        cache: 'no-store',
      },
    );
    const responseHeaders = new Headers();
    for (const name of ['content-type', 'set-cookie']) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json(
      { error: { code: 'API_UNAVAILABLE', message: 'The service is temporarily unavailable.' } },
      { status: 503 },
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
