import { PortalFrame } from '@/components/portal-nav';
import { KeyAccess } from '@/components/tester';
import { FlowRunner } from '@/components/flow-runner';
import { operations } from '@/lib/reference';
export default function FlowPage() {
  const example = operations().find(op => op.id === 'prebook')?.example ?? '';
  return <PortalFrame><div className="breadcrumbs">DOCUMENTATION / GUIDED FLOW</div><div className="doc-heading"><span className="eyebrow"><span className="eyebrow-dot"/> STAGING WORKSPACE</span><h1>Guided booking flow</h1><p className="doc-lead">Run the booking journey one step at a time. IDs from each response are carried forward automatically.</p></div><KeyAccess/><FlowRunner prebookExample={example}/></PortalFrame>;
}
