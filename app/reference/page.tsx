import { operations } from '@/lib/reference';
import { PortalFrame } from '@/components/portal-nav';
import { KeyAccess } from '@/components/tester';
export default function ReferencePage() {
  const items = operations();
  return <PortalFrame><div className="breadcrumbs">DOCUMENTATION / FLIGHTS API</div><div className="doc-heading"><span className="eyebrow"><span className="eyebrow-dot"/> FLIGHTS API · STAGING</span><h1>Flights API reference</h1><p className="doc-lead">Explore every endpoint, view examples and send a request to staging.</p></div><div id="access"><KeyAccess/></div><section className="endpoint-picker" id="test-endpoints"><div className="picker-head"><div><span className="tester-label">API REFERENCE</span><h2>Choose an endpoint</h2><p>Select an endpoint to see its documentation and try it.</p></div><span className="picker-count">{items.length} endpoints</span></div><div className="picker-grid full-picker">{items.map(op => <a href={`/reference/${op.id}`} key={op.id}><span className={op.method === 'GET' ? 'method get' : 'method'}>{op.method}</span><code>{op.endpoint.replace('/api/v1/flights/', '')}</code><span aria-hidden>→</span></a>)}</div></section><a href="/flights-reference.html" className="reference-link">View original client reference ↗</a></PortalFrame>;
}
