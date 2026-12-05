import type { NextRequest } from 'next/server';

const AUTH_BASE_URL = (process.env.BETTER_AUTH_URL ?? 'http://localhost:5000').replace(/\/$/, '');

async function proxyAuth(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  if (!path.length || path.some((segment) => !/^[a-z-]+$/.test(segment))) {
    return Response.json({ error: { code: 'NOT_FOUND', message: 'Route not found' } }, { status: 404 });
  }

  const headers = new Headers();
  for (const name of ['content-type', 'cookie', 'origin', 'user-agent', 'x-forwarded-for']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const upstream = await fetch(
      `${AUTH_BASE_URL}/api/auth/${path.map(encodeURIComponent).join('/')}${request.nextUrl.search}`,
      {
        method: request.method,
        headers,
        body: request.method === 'GET' || request.method === 'HEAD' ? undefined : await request.arrayBuffer(),
        cache: 'no-store',
      },
    );
    const responseHeaders = new Headers();
    const contentType = upstream.headers.get('content-type');
    if (contentType) responseHeaders.set('content-type', contentType);
    const upstreamWithCookies = upstream.headers as Headers & { getSetCookie?: () => string[] };
    const setCookies = upstreamWithCookies.getSetCookie?.() ?? [];
    if (setCookies.length > 0) {
      for (const cookie of setCookies) responseHeaders.append('set-cookie', cookie);
    } else {
      const setCookie = upstream.headers.get('set-cookie');
      if (setCookie) responseHeaders.set('set-cookie', setCookie);
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json({
      error: { code: 'AUTH_SERVICE_UNAVAILABLE', message: 'The account service is temporarily unavailable' },
    }, { status: 503 });
  }
}

export const GET = proxyAuth;
export const POST = proxyAuth;
