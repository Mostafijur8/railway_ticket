import { AdminCrud, type AdminRow } from '@/components/admin-crud';
import { getServerApi } from '@/lib/server-api';

function coachLabel(coach: AdminRow): string {
  const train = coach.train && typeof coach.train === 'object'
    ? (coach.train as Record<string, unknown>)
    : null;
  const trainName = train ? String(train.name ?? train.number ?? 'Train') : 'Coach';
  return `${trainName} · ${String(coach.number)} (${String(coach.class)})`;
}

export default async function AdminSeatsPage() {
  const [seats, coaches] = await Promise.all([
    getServerApi<AdminRow[]>('admin/seats'),
    getServerApi<AdminRow[]>('admin/coaches'),
  ]);
  const coachOptions = (Array.isArray(coaches.data) ? coaches.data : []).map((coach) => ({
    value: String(coach.id),
    label: coachLabel(coach),
  }));

  return (
    <AdminCrud
      title="Seats"
      description="Individual seats generated from coach capacity. Disable a seat to remove it from availability."
      endpoint="admin/seats"
      initialRows={Array.isArray(seats.data) ? seats.data : []}
      initialStatus={seats.status}
      initialUnavailable={seats.unavailable}
      columns={[
        { key: 'coach', label: 'Coach' },
        { key: 'number', label: 'Seat' },
        { key: 'isActive', label: 'Status', type: 'status' },
      ]}
      fields={[
        { key: 'coach', label: 'Coach', type: 'select', required: true, options: coachOptions },
        { key: 'number', label: 'Seat number', type: 'text', required: true, placeholder: '61' },
        { key: 'isActive', label: 'Status', type: 'boolean', defaultValue: 'true' },
      ]}
      statusKey="isActive"
      note={coachOptions.length === 0
        ? 'Create a coach before adding seats. Creating a coach also generates its seats automatically.'
        : 'Seats are generated with each coach. Use this page to review or adjust individual seats.'}
    />
  );
}
