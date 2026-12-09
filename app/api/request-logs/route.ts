import { NextRequest, NextResponse } from 'next/server';
import { session, upstream } from '@/lib/security';
export async function GET(req: NextRequest) {
  try { const s = await session(); if (!s.apiKey) return NextResponse.json({ message: 'Verify your API key first.' }, { status: 401 });
    const url = new URL(`${upstream}/api/v1/flight-request-logs`); for (const key of ['status', 'requestId', 'path', 'limit', 'offset']) { const value = req.nextUrl.searchParams.get(key); if (value) url.searchParams.set(key, value); }
    const response = await fetch(url, { headers: { 'x-api-key': s.apiKey }, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000) });
    return new NextResponse(response.body, { status: response.status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  } catch { return NextResponse.json({ message: 'Request history is unavailable. Check staging logging configuration.' }, { status: 503 }); }
}
