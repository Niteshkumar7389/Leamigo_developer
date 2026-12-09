import { NextRequest, NextResponse } from 'next/server';
import { adminSession, readLimited, sameOrigin } from '@/lib/security';
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ message: 'Invalid request origin.' }, { status: 403 });
  const raw = await readLimited(req, 8192); if (raw === null) return NextResponse.json({ message: 'Request too large.' }, { status: 413 });
  let token: unknown; try { token = JSON.parse(raw).token; } catch { return NextResponse.json({ message: 'Invalid request.' }, { status: 400 }); }
  if (typeof token !== 'string' || !token || token.length > 4096 || /[\r\n]/.test(token)) return NextResponse.json({ message: 'Enter a valid admin token.' }, { status: 400 });
  try { const res = await fetch('https://staging.leamigo.com/admin/flight-request-logs?limit=1', { headers: { authorization: `Bearer ${token}` }, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000) });
    if (!res.ok) return NextResponse.json({ message: res.status === 403 ? 'This staff account is not allowed to view flight logs.' : 'Could not verify the staff token.' }, { status: res.status === 403 ? 403 : 401 });
    const s = await adminSession(); s.token = token; await s.save(); return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ message: 'Could not reach staging or configure the staff session.' }, { status: 503 }); }
}
export async function DELETE(req: NextRequest) { if (!sameOrigin(req)) return NextResponse.json({ message: 'Invalid request origin.' }, { status: 403 }); try { (await adminSession()).destroy(); return NextResponse.json({ ok: true }); } catch { return NextResponse.json({ message: 'Session unavailable.' }, { status: 503 }); } }
