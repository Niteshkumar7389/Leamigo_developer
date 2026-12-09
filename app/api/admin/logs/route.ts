import { NextRequest, NextResponse } from 'next/server';
import { adminSession } from '@/lib/security';
export async function GET(req: NextRequest) {
  try { const s = await adminSession(); if (!s.token) return NextResponse.json({ message: 'Staff authentication required.' }, { status: 401 });
    const url = new URL('https://staging.leamigo.com/admin/flight-request-logs'); for (const key of ['agentId', 'status', 'requestId', 'path', 'limit', 'offset']) { const value = req.nextUrl.searchParams.get(key); if (value) url.searchParams.set(key, value); }
    const response = await fetch(url, { headers: { authorization: `Bearer ${s.token}` }, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000) });
    return new NextResponse(response.body, { status: response.status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  } catch { return NextResponse.json({ message: 'Staff logs are unavailable. Check staging logging configuration.' }, { status: 503 }); }
}
