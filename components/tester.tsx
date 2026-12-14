'use client';
import { useEffect, useState } from 'react';

type Agent = { name: string | null; id: string | number };
export function KeyAccess() {
  const [agent, setAgent] = useState<Agent | null>(null); const [key, setKey] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false); const [showKey, setShowKey] = useState(false);
  useEffect(() => { fetch('/api/session').then(r => r.json()).then(data => setAgent(data.agent ?? null)).catch(() => {}); }, []);
  async function verify(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('');
    try { const res = await fetch('/api/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key }) }); const data = await res.json(); if (!res.ok) throw new Error(data.message); setAgent(data.agent); setKey(''); window.dispatchEvent(new Event('portal-session')); }
    catch (e) { setMessage(e instanceof Error ? e.message : 'Verification failed.'); } finally { setBusy(false); }
  }
  async function remove() { const res = await fetch('/api/session', { method: 'DELETE' }); if (res.ok) { setAgent(null); window.dispatchEvent(new Event('portal-session')); } }
  return <div className="key-access"><div><span className="tester-label">STAGING ACCESS</span><h2>{agent ? `Connected as ${agent.name || 'your agent'}` : 'Connect your API key'}</h2><p>{agent ? 'Your key is stored in an encrypted, HTTP-only session cookie.' : 'Verify your Leamigo staging key to send requests from this page.'}</p></div>{agent ? <button type="button" className="key-remove" onClick={remove}>Remove key</button> : <><form onSubmit={verify}><label className="sr-only" htmlFor="api-key">Staging API key</label><div className="key-input"><input id="api-key" type={showKey ? 'text' : 'password'} value={key} onChange={e => setKey(e.target.value)} placeholder="Enter your staging API key" autoComplete="off" required /><button type="button" className="key-toggle" onClick={() => setShowKey(!showKey)} aria-label={showKey ? 'Hide API key' : 'Show API key'}>{showKey ? 'Hide' : 'Show'}</button></div><button disabled={busy}>{busy ? 'Verifying…' : 'Verify key'}</button></form><p className="key-help">Your key is encrypted in an HTTP-only session cookie and is never displayed after verification. Need a key? Contact Leamigo.</p></>}{message && <p role="alert" className="tester-error">{message}</p>}</div>;
}
export function Tester({ method, endpoint, example }: { method: string; endpoint: string; example: string }) {
  const [body, setBody] = useState(example || '{}'); const [query, setQuery] = useState(endpoint.split('?')[1] ?? ''); const [result, setResult] = useState(''); const [meta, setMeta] = useState(''); const [busy, setBusy] = useState(false);
  const path = endpoint.split('?')[0] ?? endpoint;
  const hasQueryParams = method === 'GET' && path !== '/api/v1/flights/verify-api-key';
  const params = hasQueryParams ? query.trim().replace(/^\?/, '') : '';
  const snippetUrl = `https://staging.leamigo.com/agent${path}${params ? `?${params}` : ''}`;
  const snippets = {
    cURL: `curl --request ${method} ${JSON.stringify(snippetUrl)} \\\n  --header 'x-api-key: YOUR_STAGING_API_KEY'${method === 'POST' ? ` \\\n  --header 'content-type: application/json' \\\n  --data ${JSON.stringify(body)}` : ''}`,
    JavaScript: `fetch(${JSON.stringify(snippetUrl)}, {\n  method: ${JSON.stringify(method)},\n  headers: { 'x-api-key': 'YOUR_STAGING_API_KEY'${method === 'POST' ? ", 'content-type': 'application/json'" : ''} }${method === 'POST' ? `,\n  body: ${JSON.stringify(body)}` : ''}\n});`,
    Python: `requests.${method.toLowerCase()}(${JSON.stringify(snippetUrl)},\n    headers={'x-api-key': 'YOUR_STAGING_API_KEY'${method === 'POST' ? ", 'content-type': 'application/json'" : ''}}${method === 'POST' ? `,\n    data=${JSON.stringify(body)}` : ''})`,
  };
  async function send() {
    if (method === 'POST') { try { JSON.parse(body); } catch { setResult('Please enter valid JSON.'); return; } }
    if (/\/(payment\/(confirm|pay-intent)|book\/(cancel|hold|release-hold|addons\/submit|reissue\/submit))$/.test(path) && !window.confirm('This request can change a booking or staging wallet balance. Send it?')) return;
    setBusy(true); setResult(''); setMeta('');
    try { const res = await fetch(`/api/proxy/${path.replace('/api/v1/flights/', '')}${params ? `?${params}` : ''}`, { method, headers: method === 'POST' ? { 'content-type': 'application/json' } : undefined, body: method === 'POST' ? body : undefined }); const text = await res.text(); let display = text; try { display = JSON.stringify(JSON.parse(text), null, 2); } catch {} setResult(display); setMeta(`HTTP ${res.status}${res.headers.get('x-upstream-ms') ? ` · ${res.headers.get('x-upstream-ms')} ms` : ''}${res.headers.get('x-request-id') ? ` · Request ID: ${res.headers.get('x-request-id')}` : ''}`); }
    catch { setResult('Request failed. Check your connection and try again.'); } finally { setBusy(false); }
  }
  return <div className="tester"><div className="tester-top"><div><span className="tester-label">INTERACTIVE REQUEST</span><strong>Try this endpoint</strong></div><span className="tester-staging">STAGING ONLY</span></div><div className="tester-route"><span className={method === 'GET' ? 'method get' : 'method'}>{method}</span><code>{path}</code></div>{method === 'GET' ? hasQueryParams && <label className="tester-field">Query parameters <input value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. q=DEL" /></label> : <label className="tester-field">Request body <textarea spellCheck={false} value={body} onChange={e => setBody(e.target.value)} rows={Math.min(14, Math.max(5, body.split('\n').length + 1))} /></label>}<button className="tester-send" disabled={busy} onClick={send}>{busy ? 'Sending…' : 'Send request →'}</button>{(meta || result) && <div className="tester-response"><div>{meta || 'Response'}</div><pre>{result}</pre></div>}<details className="snippets"><summary>Code snippets</summary>{Object.entries(snippets).map(([language, code]) => <div key={language}><strong>{language}</strong><button onClick={() => navigator.clipboard.writeText(code)}>Copy</button><pre>{code}</pre></div>)}</details></div>;
}
