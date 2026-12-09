import { NextRequest, NextResponse } from 'next/server';
import { paths, readLimited, sameOrigin, session, upstream } from '@/lib/security';

const fail = (status: number, message: string) => NextResponse.json({ message }, { status });
async function handler(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  if ((req.method !== 'GET' || req.headers.has('origin')) && !sameOrigin(req)) return fail(403, 'Invalid request origin.');
  const { path } = await ctx.params; const endpoint = path.join('/');
  if (!Object.hasOwn(paths, endpoint) || paths[endpoint] !== req.method) return fail(403, 'Endpoint is not available.');
  let s; try { s = await session(); } catch { return fail(503, 'Portal session is not configured.'); }
  if (!s.apiKey) return fail(401, 'Verify your API key first.');
  const body = req.method === 'POST' ? await readLimited(req, 256 * 1024) : undefined;
  if (body === null) return fail(413, 'Request body is too large.');
  if (body !== undefined) { try { JSON.parse(body); } catch { return fail(400, 'Request body must be valid JSON.'); } }
  const url = new URL(`${upstream}/api/v1/flights/${endpoint}`); url.search = req.nextUrl.search;
  const start = Date.now();
  try {
    const res = await fetch(url, { method: req.method, headers: { 'x-api-key': s.apiKey, 'content-type': 'application/json', 'x-portal-source': 'try-it' }, body, signal: AbortSignal.timeout(30000), cache: 'no-store', redirect: 'error' });
    const headers = new Headers({ 'content-type': res.headers.get('content-type') ?? 'application/json', 'cache-control': 'no-store', 'x-upstream-ms': String(Date.now() - start) });
    const id = res.headers.get('x-request-id'); if (id) headers.set('x-request-id', id);
    return new NextResponse(res.body, { status: res.status, headers });
  } catch { return fail(502, 'Staging did not respond. Check the booking before retrying a payment.'); }
}
export { handler as GET, handler as POST };
