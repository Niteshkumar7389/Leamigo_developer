import { notFound } from 'next/navigation';
import { PortalFrame } from '@/components/portal-nav';
import { CopyEndpoint } from '@/components/copy-endpoint';
import { KeyAccess, Tester } from '@/components/tester';
import { operations } from '@/lib/reference';
import { postBookingPages } from '@/lib/post-booking';

export function generateStaticParams() { return Object.keys(postBookingPages).map(page => ({ page })); }

function CancellationFlow() {
  return <div className="post-flow-grid"><div><h3>GET CHARGES FLOW</h3><div className="post-flow-node">Cancellation charges</div><span>↓</span><div className="post-flow-node">Review quote and scope</div><span>↓</span><div className="post-flow-node post-flow-success">Continue with matching quote</div></div><div><h3>CANCELLATION FLOW</h3><div className="post-flow-node">Submit cancellation</div><span>↓</span><div className="post-flow-node">Check cancellation status</div><span>↓</span><div className="post-flow-node post-flow-success">Review result or check again if pending</div></div></div>;
}

export default async function PostBookingPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const doc = postBookingPages[page];
  if (!doc) notFound();
  const available = operations();
  return <PortalFrame><div className="search-api-page"><div className="search-api-kicker">POST-BOOKING</div><h1>{doc.title}</h1><p className="search-api-intro">{doc.description}</p><div className="notice"><p>{doc.note}</p></div>{doc.diagram && <CancellationFlow/>}<p className="search-api-base">Staging base URL: <code>https://staging.leamigo.com/agent</code> · Header: <code>x-api-key</code></p><KeyAccess/>
    {doc.steps.map((step, index) => {
      const op = available.find(item => item.id === step.id);
      if (!op) return null;
      return <section className="search-api-section" key={step.id}><h2>Step {index + 1} — {step.title}</h2><p>{step.description}</p><div className="search-api-endpoint"><span className="method">{op.method}</span><code>{op.endpoint}</code><CopyEndpoint value={op.endpoint}/></div><div className="doc-table-wrap" role="region" aria-label={`${step.title} request fields`} tabIndex={0}><table className="doc-table"><thead><tr>{['Field', 'Type', 'Description', 'M/O'].map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead><tbody>{step.fields.map(row => <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div><details className="prebooking-operation"><summary>Try this endpoint</summary><Tester method={op.method} endpoint={op.endpoint} example={JSON.stringify(step.example, null, 2)}/></details>{op.html && <details className="prebooking-operation"><summary>Request and response examples</summary><article className="reference-content" dangerouslySetInnerHTML={{ __html: op.html }}/></details>}</section>;
    })}
  </div></PortalFrame>;
}
