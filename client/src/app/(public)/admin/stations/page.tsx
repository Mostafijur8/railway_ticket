import { AdminCrud, type AdminRow } from '@/components/admin-crud';
import { getServerApi } from '@/lib/server-api';

export default async function AdminStationsPage() {
  const result = await getServerApi<AdminRow[]>('admin/stations');
  return (
    <AdminCrud
      title="Stations"
      description="Application-managed station records used by routes, search, and booking."
      endpoint="admin/stations"
      initialRows={Array.isArray(result.data) ? result.data : []}
      initialStatus={result.status}
      initialUnavailable={result.unavailable}
      columns={[
        { key: 'name', label: 'Station' },
        { key: 'code', label: 'Code' },
        { key: 'city', label: 'City' },
        { key: 'isActive', label: 'Status', type: 'status' },
        { key: 'updatedAt', label: 'Updated', type: 'date' },
      ]}
      fields={[
        { key: 'name', label: 'Station name', type: 'text', required: true, placeholder: 'Kamalapur' },
        { key: 'code', label: 'Station code', type: 'text', required: true, placeholder: 'KMLP' },
        { key: 'city', label: 'City', type: 'text', required: true, placeholder: 'Dhaka' },
        { key: 'isActive', label: 'Status', type: 'boolean', defaultValue: 'true' },
      ]}
      statusKey="isActive"
    />
  );
}
