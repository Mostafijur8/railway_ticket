import { AdminCrud, type AdminRow } from '@/components/admin-crud';
import { getServerApi } from '@/lib/server-api';

const trainTypes = [
  { value: 'INTERCITY', label: 'Intercity' },
  { value: 'MAIL_EXPRESS', label: 'Mail / Express' },
  { value: 'EXPRESS', label: 'Express' },
  { value: 'LOCAL', label: 'Local' },
  { value: 'COMMUTER', label: 'Commuter' },
];

export default async function AdminTrainsPage() {
  const result = await getServerApi<AdminRow[]>('admin/trains');
  return (
    <AdminCrud
      title="Trains"
      description="Application-managed train records. Availability and fares come from configured schedules and fares."
      endpoint="admin/trains"
      initialRows={Array.isArray(result.data) ? result.data : []}
      initialStatus={result.status}
      initialUnavailable={result.unavailable}
      columns={[
        { key: 'name', label: 'Train' },
        { key: 'number', label: 'Train number' },
        { key: 'type', label: 'Type' },
        { key: 'isActive', label: 'Status', type: 'status' },
        { key: 'updatedAt', label: 'Updated', type: 'date' },
      ]}
      fields={[
        { key: 'name', label: 'Train name', type: 'text', required: true, placeholder: 'Subarna Express' },
        { key: 'number', label: 'Train number', type: 'text', required: true, placeholder: '701' },
        { key: 'type', label: 'Train type', type: 'select', required: true, options: trainTypes, defaultValue: 'INTERCITY' },
        { key: 'isActive', label: 'Status', type: 'boolean', defaultValue: 'true' },
      ]}
      statusKey="isActive"
    />
  );
}
