import { AdminCrud, type AdminRow } from '@/components/admin-crud';
import { getServerApi } from '@/lib/server-api';

const coachClasses = [
  { value: 'AC_BERTH', label: 'AC Berth' },
  { value: 'AC_SEAT', label: 'AC Seat' },
  { value: 'SNIGDHA', label: 'Snigdha' },
  { value: 'F_BERTH', label: 'First Class Berth' },
  { value: 'F_SEAT', label: 'First Class Seat' },
  { value: 'SHOVAN', label: 'Shovan' },
  { value: 'SHULOV', label: 'Shulov' },
];

export default async function AdminCoachesPage() {
  const [coaches, trains] = await Promise.all([
    getServerApi<AdminRow[]>('admin/coaches'),
    getServerApi<AdminRow[]>('admin/trains'),
  ]);
  const trainOptions = (Array.isArray(trains.data) ? trains.data : []).map((train) => ({
    value: String(train.id),
    label: `${String(train.name)} (${String(train.number)})`,
  }));

  return (
    <AdminCrud
      title="Coaches"
      description="Coach composition and seat capacity for each train. Seats are generated automatically."
      endpoint="admin/coaches"
      initialRows={Array.isArray(coaches.data) ? coaches.data : []}
      initialStatus={coaches.status}
      initialUnavailable={coaches.unavailable}
      columns={[
        { key: 'train', label: 'Train' },
        { key: 'number', label: 'Coach' },
        { key: 'class', label: 'Class' },
        { key: 'seatCount', label: 'Seats', type: 'number' },
        { key: 'isActive', label: 'Status', type: 'status' },
      ]}
      fields={[
        { key: 'train', label: 'Train', type: 'select', required: true, options: trainOptions },
        { key: 'number', label: 'Coach number', type: 'text', required: true, placeholder: 'KA-1' },
        { key: 'class', label: 'Class', type: 'select', required: true, options: coachClasses, defaultValue: 'SHOVAN' },
        { key: 'seatCount', label: 'Seat count', type: 'number', required: true, min: 1, max: 200, defaultValue: '60' },
        { key: 'isActive', label: 'Status', type: 'boolean', defaultValue: 'true' },
      ]}
      statusKey="isActive"
      note={trainOptions.length === 0
        ? 'Create a train before adding coaches.'
        : 'Creating a coach generates numbered seats. Reducing the seat count removes the highest-numbered seats.'}
    />
  );
}
