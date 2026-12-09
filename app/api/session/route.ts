import { NextRequest, NextResponse } from 'next/server';
import { readLimited, sameOrigin, session, upstream } from '@/lib/security';

export async function GET() {
  try { const s = await session(); return NextResponse.json({ agent: s.agent ?? null }, { headers: { 'Cache-Control': 'no-store' } }); }
  catch { return NextResponse.json({ message: 'Portal session is not configured.' }, { status: 503 }); }
}
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ message: 'Invalid request origin.' }, { status: 403 });
  const raw = await readLimited(req, 8192); if (raw === null) return NextResponse.json({ message: 'Request too large.' }, { status: 413 });
  let key: unknown; try { key = JSON.parse(raw).key; } catch { return NextResponse.json({ message: 'Invalid request.' }, { status: 400 }); }
  if (typeof key !== 'string' || !key.trim() || key.length > 2048 || /[\r\n]/.test(key)) return NextResponse.json({ message: 'Enter a valid API key.' }, { status: 400 });
  try {
    const s = await session();
    const res = await fetch(`${upstream}/api/v1/flights/verify-api-key`, { headers: { 'x-api-key': key.trim(), 'x-portal-source': 'try-it' }, signal: AbortSignal.timeout(30000), redirect: 'error', cache: 'no-store' });
    const result = await res.json();
    if (!res.ok || result?.data?.service !== 'flight' || !result?.data?.agent?.id) return NextResponse.json({ message: 'Key verification failed. Check your staging key and try again.' }, { status: 401 });
    s.apiKey = key.trim(); s.agent = { id: result.data.agent.id, name: result.data.agent.name ?? null, currency: result.data.agent.currency ?? 'INR' }; await s.save();
    return NextResponse.json({ agent: s.agent }, { headers: { 'Cache-Control': 'no-store' } });
  } catch { return NextResponse.json({ message: 'Could not verify the key. Check portal configuration and staging availability.' }, { status: 502 }); }
}
export async function DELETE(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ message: 'Invalid request origin.' }, { status: 403 });
  try { (await session()).destroy(); return NextResponse.json({ ok: true }); } catch { return NextResponse.json({ message: 'Portal session is not configured.' }, { status: 503 }); }
}
