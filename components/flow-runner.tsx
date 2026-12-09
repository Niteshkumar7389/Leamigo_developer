'use client';
import { useEffect, useState } from 'react';

type Values = { offerId?: string; reviewId?: string; prebookingId?: string | number; paymentIntentId?: string; bookingId?: string; expiresAt?: string; holdTill?: string; isBA?: boolean };
type Step = { id: string; title: string; path: string; requires: (keyof Values)[]; body: (v: Values) => object; money?: boolean };
const common: Step[] = [
  { id: 'search', title: 'Search flights', path: 'search', requires: [], body: () => ({ from: 'MAA', to: 'DMK', date: '2027-01-20', ADULT: 3, CHILD: 2, INFANT: 0, cabinClass: 'ECONOMY' }) },
  { id: 'review', title: 'Review offer', path: 'review', requires: ['offerId'], body: v => ({ offerIds: [v.offerId] }) },
  { id: 'prebook', title: 'Prebook', path: 'prebook', requires: ['reviewId'], body: v => ({ review_id: v.reviewId }) },
];
const instant: Step[] = [
  { id: 'create', title: 'Create payment', path: 'payment/create', requires: ['prebookingId'], body: v => ({ preBookingId: v.prebookingId }) },
  { id: 'confirm', title: 'Confirm payment', path: 'payment/confirm', requires: ['paymentIntentId'], body: v => ({ payment_session_id: v.paymentIntentId, payment_method: 'wallet' }), money: true },
  { id: 'details', title: 'Booking details', path: 'book/details', requires: ['bookingId'], body: v => ({ bookingId: v.bookingId }) },
];
const held: Step[] = [
  { id: 'hold', title: 'Hold booking', path: 'book/hold', requires: ['prebookingId'], body: v => ({ preBookingId: v.prebookingId }), money: true },
  { id: 'validate', title: 'Validate hold fare', path: 'book/validate-hold-fare', requires: ['bookingId'], body: v => ({ bookingId: v.bookingId }) },
  { id: 'hold-details', title: 'Get hold details', path: 'book/details', requires: ['bookingId'], body: v => ({ bookingId: v.bookingId }) },
  { id: 'pay', title: 'Pay held booking', path: 'payment/pay-intent', requires: ['paymentIntentId'], body: v => ({ paymentIntentId: v.paymentIntentId }), money: true },
  { id: 'final', title: 'Booking details', path: 'book/details', requires: ['bookingId'], body: v => ({ bookingId: v.bookingId }) },
  { id: 'release', title: 'Release hold', path: 'book/release-hold', requires: ['bookingId'], body: v => ({ bookingId: v.bookingId }), money: true },
];
export function FlowRunner({ prebookExample }: { prebookExample: string }) {
  const [mode, setMode] = useState<'instant'|'held'>('instant'); const [index, setIndex] = useState(0); const [values, setValues] = useState<Values>({}); const [body, setBody] = useState(''); const [response, setResponse] = useState(''); const [busy, setBusy] = useState(false); const [meta, setMeta] = useState(''); const [now, setNow] = useState(Date.now()); const [verified, setVerified] = useState(false);
  const steps = [...common, ...(mode === 'instant' ? instant : held)]; const step = steps[index]!;
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  useEffect(() => { const update = () => { fetch('/api/session').then(r => r.json()).then(data => setVerified(!!data.agent)).catch(() => setVerified(false)); }; update(); window.addEventListener('portal-session', update); return () => window.removeEventListener('portal-session', update); }, []);
  useEffect(() => { let initial = step.body(values); if (step.id === 'prebook' && prebookExample) { try { initial = { ...JSON.parse(prebookExample), review_id: values.reviewId }; } catch {} } setBody(JSON.stringify(initial, null, 2)); setResponse(''); setMeta(''); }, [index, mode]); // Body edits are intentionally retained until the step changes.
  const missing = step.requires.filter(key => !values[key]);
  async function run() {
    if (missing.length) return; if (step.id === 'hold' && values.isBA !== true) { setResponse('This offer has not been confirmed as eligible for hold. Check conditions.isBA in the review response.'); return; }
    let payload: unknown; try { payload = JSON.parse(body); } catch { setResponse('Enter valid JSON before sending.'); return; }
    if (step.money && !window.confirm('This call can change a booking or staging wallet balance. Continue?')) return;
    setBusy(true); setResponse('');
    try { const res = await fetch(`/api/proxy/${step.path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) }); const text = await res.text(); let data: any; try { data = JSON.parse(text); } catch { setResponse(text); return; } setResponse(JSON.stringify(data, null, 2)); setMeta(`HTTP ${res.status}${res.headers.get('x-request-id') ? ` · Request ID: ${res.headers.get('x-request-id')}` : ''}`); if (!res.ok || data.status === false) return;
      const d = data.data ?? {}; const captured: Values = {};
      if (step.id === 'search') captured.offerId = d.searchResult?.tripInfos?.ONWARD?.[0]?.totalPriceList?.[0]?.offerId;
      if (step.id === 'review') { captured.reviewId = d.review_id; captured.isBA = d.conditions?.isBA; captured.expiresAt = d.session?.expires_at; }
      if (step.id === 'prebook') { captured.prebookingId = d.prebooking_id; captured.expiresAt = d.session?.expires_at; }
      if (step.id === 'create') captured.paymentIntentId = d.payment_intent_id;
      if (step.id === 'confirm' || step.id === 'hold' || step.id === 'pay') captured.bookingId = d.booking_id ?? d.bookingId;
      if (step.id === 'hold' || step.id === 'hold-details') { captured.holdTill = d.hold_till ?? d.holdTill; captured.paymentIntentId = d.paymentIntentId ?? d.payment_intent_id; }
      setValues(old => ({ ...old, ...Object.fromEntries(Object.entries(captured).filter(([,value]) => value != null)) }));
      if (String(d.status ?? '').toUpperCase() === 'PENDING') setMeta('PENDING · Ticketing is still processing. Do not pay again; check again later.');
    } catch { setResponse('Could not reach the portal. Check booking details before retrying a payment.'); } finally { setBusy(false); }
  }
  const expiry = values.holdTill ?? values.expiresAt; const remaining = expiry ? Math.floor((new Date(expiry).getTime() - now) / 1000) : NaN;
  if (!verified) return <div className="notice"><strong>🔒 Verify your key first</strong><p>Connect a staging key above to use the guided booking flow.</p></div>;
  return <><div className="flow-toolbar"><div><label htmlFor="flow-mode">Booking mode</label><select id="flow-mode" value={mode} onChange={e => { setMode(e.target.value as 'instant'|'held'); setIndex(0); setValues({}); }}><option value="instant">Pay now</option><option value="held">Hold booking</option></select></div><button onClick={() => { setIndex(0); setValues({}); }}>Start over</button></div><p className="flow-note">Sample searches are examples; dates and availability change. Check every request before sending.</p><div className="flow-workspace"><nav className="flow-nav" aria-label="Booking steps">{steps.map((s, i) => <button key={s.id} className={i === index ? 'selected' : ''} onClick={() => setIndex(i)}><span>{String(i + 1).padStart(2, '0')}</span>{s.title}</button>)}</nav><div><div className="tester"><span className="tester-label">STEP {index + 1} / {steps.length}</span><h2>{step.title}</h2><div className="tester-route"><span className="method">POST</span><code>/api/v1/flights/{step.path}</code></div>{missing.length > 0 && <p className="flow-note">Complete earlier steps to capture: {missing.join(', ')}.</p>}<label className="tester-field">Request body<textarea value={body} onChange={e => setBody(e.target.value)} rows={12} spellCheck={false}/></label><button className="tester-send" onClick={run} disabled={busy || missing.length > 0}>{busy ? 'Sending…' : 'Run step →'}</button>{index < steps.length - 1 && <button className="flow-next" onClick={() => setIndex(index + 1)}>Next step →</button>}{(meta || response) && <div className="tester-response"><div>{meta || 'Response'}</div><pre>{response}</pre></div>}</div><div className="carried"><strong>Carried values</strong>{Object.entries(values).length ? Object.entries(values).map(([key, value]) => <div key={key}><span>{key}</span><code>{String(value)}</code><button onClick={() => navigator.clipboard.writeText(String(value))}>Copy</button></div>) : <p>IDs returned by each step will appear here.</p>}{Number.isFinite(remaining) && <p>{remaining <= 0 ? 'Session expired. Start again from search.' : `Time remaining: ${Math.floor(remaining / 60)}m ${remaining % 60}s`}</p>}</div></div></div></>;
}
