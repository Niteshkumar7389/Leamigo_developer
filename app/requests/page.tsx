import { PortalFrame } from '@/components/portal-nav';
import { KeyAccess } from '@/components/tester';
import { RequestLogs } from '@/components/request-logs';
export default function RequestsPage() { return <PortalFrame><div className="breadcrumbs">DOCUMENTATION / MY REQUESTS</div><div className="doc-heading"><h1>My requests</h1><p className="doc-lead">Find your recent staging calls, error codes and request IDs.</p></div><KeyAccess/><RequestLogs/></PortalFrame>; }
