import { PortalFrame } from '@/components/portal-nav';
import { RequestLogs } from '@/components/request-logs';
export default function AdminLogsPage() { return <PortalFrame><div className="breadcrumbs">STAFF / FLIGHT REQUEST LOGS</div><div className="doc-heading"><h1>Flight request logs</h1><p className="doc-lead">Inspect masked staging requests across clients and find failures by request ID.</p></div><RequestLogs admin/></PortalFrame>; }
