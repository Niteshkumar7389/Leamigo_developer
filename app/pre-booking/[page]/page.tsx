import { notFound } from 'next/navigation';
import { PortalFrame } from '@/components/portal-nav';
import { CopyEndpoint } from '@/components/copy-endpoint';
import { KeyAccess, Tester } from '@/components/tester';
import { operations } from '@/lib/reference';
import { preBookingPages } from '@/lib/pre-booking';

export function generateStaticParams() { return Object.keys(preBookingPages).map(page => ({ page })); }

function Table({ title, headers, rows }: { title: string; headers: string[]; rows: string[][] }) {
  return <div className="doc-table-wrap" role="region" aria-label={title} tabIndex={0}><table className="doc-table"><thead><tr>{headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>;
}

export default async function PreBookingApiPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const doc = preBookingPages[page];
  if (!doc) notFound();
  const available = operations();
  const endpoints = doc.endpoints.map(endpoint => ({ ...endpoint, operation: available.find(op => op.id === endpoint.id) }));
  return <PortalFrame><div className="search-api-page"><div className="search-api-kicker">{doc.eyebrow}</div><h1>{doc.title}</h1><p className="search-api-intro">{doc.description}</p>
    {endpoints.map(endpoint => endpoint.operation && <div className="search-api-endpoint" key={endpoint.id}><span className="method">{endpoint.operation.method}</span><code>{endpoint.operation.endpoint}</code><CopyEndpoint value={endpoint.operation.endpoint}/></div>)}
    <p className="search-api-base">Staging base URL: <code>https://staging.leamigo.com/agent</code> · Header: <code>x-api-key</code></p>
    {doc.note && <div className="notice"><p>{doc.note}</p></div>}
    <section className="search-api-section"><h2>Request fields{endpoints.length > 1 ? ' · Prebook' : ''}</h2><p>M = mandatory, O = optional. Conditional fields depend on the selected flow.</p><Table title="Request fields" headers={['Field', 'Type', 'Description', 'M/O']} rows={doc.fields}/></section>
    <section className="search-api-section"><h2>Key response fields{endpoints.length > 1 ? ' · Prebook' : ''}</h2><p>Fields below are under <code>data</code> unless noted otherwise. Actual values depend on the response.</p><Table title="Key response fields" headers={['Field', 'Type', 'Description']} rows={doc.response}/></section>
    <section className="search-api-section"><h2>Try the API</h2><KeyAccess/>{endpoints.map(endpoint => endpoint.operation && <details className="prebooking-operation" key={endpoint.id} open={endpoints.length === 1}><summary>{endpoint.label} · {endpoint.operation.endpoint}</summary><Tester method={endpoint.operation.method} endpoint={endpoint.operation.endpoint} example={JSON.stringify(endpoint.example, null, 2)}/>{endpoint.operation.html && <details className="prebooking-examples"><summary>Request and response examples</summary><article className="reference-content" dangerouslySetInnerHTML={{ __html: endpoint.operation.html }}/></details>}</details>)}</section>
  </div></PortalFrame>;
}
