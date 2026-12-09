import { notFound } from 'next/navigation';
import { operations } from '@/lib/reference';
import { KeyAccess, Tester } from '@/components/tester';
import { PortalFrame } from '@/components/portal-nav';

export function generateStaticParams() { return operations().map(op => ({ operationId: op.id })); }
export default async function OperationPage({ params }: { params: Promise<{ operationId: string }> }) {
  const { operationId } = await params; const op = operations().find(item => item.id === operationId); if (!op) notFound();
  return <PortalFrame><div className="breadcrumbs">DOCUMENTATION / API REFERENCE</div><div className="operation-title"><span className={op.method === 'GET' ? 'method get' : 'method'}>{op.method}</span><h1>{op.endpoint.split('?')[0]}</h1></div><p className="doc-lead">Explore this endpoint and send a request to the staging API.</p><KeyAccess/><Tester method={op.method} endpoint={op.endpoint} example={op.example}/><article className="reference-content" dangerouslySetInnerHTML={{ __html: op.html }}/><a href="/reference" className="reference-link">← All endpoints</a></PortalFrame>;
}
