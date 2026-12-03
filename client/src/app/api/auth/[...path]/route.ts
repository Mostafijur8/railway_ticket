import type { NextRequest } from 'next/server';

const API_BASE_URL = (process.env.RAILWAY_API_URL ?? 'http://localhost:5000/api/v1').replace(/\/$/, '');

async function proxyAuth(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  if (!path.length || path.some((segment) => !/^[a-z-]+$/.test(segment))) {
    return Response.json({ error: { code: 'NOT_FOUND', message: 'Route not found' } }, { status: 404 });
  }

  const headers = new Headers();
  for (const name of ['content-type', 'cookie', 'origin']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const upstream = await fetch(`${API_BASE_URL}/auth/${path.map(encodeURIComponent).join('/')}`, {
      method: request.method,
      headers,
      body: request.method === 'GET' || request.method === 'HEAD' ? undefined : await request.arrayBuffer(),
      cache: 'no-store',
    });
    const responseHeaders = new Headers();
    const contentType = upstream.headers.get('content-type');
    const setCookie = upstream.headers.get('set-cookie');
    if (contentType) responseHeaders.set('content-type', contentType);
    if (setCookie) responseHeaders.set('set-cookie', setCookie);
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json({
      error: { code: 'AUTH_SERVICE_UNAVAILABLE', message: 'The account service is temporarily unavailable' },
    }, { status: 503 });
  }
}

export const GET = proxyAuth;
export const POST = proxyAuth;
