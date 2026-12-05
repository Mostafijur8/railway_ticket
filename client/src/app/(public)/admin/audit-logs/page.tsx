import { AdminResource } from '@/components/admin-resource';

export default function AdminAuditLogsPage() {
  return (
    <AdminResource
      title="Audit logs"
      description="Recorded administrative actions. Sensitive credentials are never written to the audit trail."
      eyebrow="SUPER ADMIN"
      endpoint="admin/audit-logs"
      columns={[
        { key: 'actorEmail', label: 'Actor' },
        { key: 'action', label: 'Action' },
        { key: 'resource', label: 'Resource' },
        { key: 'summary', label: 'Summary' },
        { key: 'createdAt', label: 'Timestamp' },
      ]}
    />
  );
}
