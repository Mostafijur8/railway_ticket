import { AdminCrud, type AdminRow } from '@/components/admin-crud';
import { getServerApi } from '@/lib/server-api';

const days = [
  { value: '0', label: 'Sunday' },
  { value: '1', label: 'Monday' },
  { value: '2', label: 'Tuesday' },
  { value: '3', label: 'Wednesday' },
  { value: '4', label: 'Thursday' },
  { value: '5', label: 'Friday' },
  { value: '6', label: 'Saturday' },
];

export default async function AdminSchedulesPage() {
  const [schedules, trains, routes] = await Promise.all([
    getServerApi<AdminRow[]>('admin/schedules'),
    getServerApi<AdminRow[]>('admin/trains'),
    getServerApi<AdminRow[]>('admin/routes'),
  ]);
  const trainOptions = (Array.isArray(trains.data) ? trains.data : []).map((train) => ({
    value: String(train.id),
    label: `${String(train.name)} (${String(train.number)})`,
  }));
  const routeOptions = (Array.isArray(routes.data) ? routes.data : []).map((route) => ({
    value: String(route.id),
    label: `${String(route.name)} (${String(route.code)})`,
  }));

  return (
    <AdminCrud
      title="Schedules"
      description="Train runs on a route, including departure time and operating days."
      endpoint="admin/schedules"
      initialRows={Array.isArray(schedules.data) ? schedules.data : []}
      initialStatus={schedules.status}
      initialUnavailable={schedules.unavailable}
      columns={[
        { key: 'train', label: 'Train' },
        { key: 'route', label: 'Route' },
        { key: 'departureTime', label: 'Departure' },
        { key: 'daysOfWeek', label: 'Operating days', type: 'days' },
        { key: 'isActive', label: 'Status', type: 'status' },
      ]}
      fields={[
        { key: 'train', label: 'Train', type: 'select', required: true, options: trainOptions },
        { key: 'route', label: 'Route', type: 'select', required: true, options: routeOptions },
        { key: 'departureTime', label: 'Departure time', type: 'time', required: true },
        { key: 'daysOfWeek', label: 'Operating days', type: 'multiselect', required: true, options: days, numericItems: true },
        { key: 'isActive', label: 'Status', type: 'boolean', defaultValue: 'true' },
      ]}
      statusKey="isActive"
      note={trainOptions.length === 0 || routeOptions.length === 0
        ? 'Create at least one train and one route before adding a schedule.'
        : 'Departure time is the origin departure time. Operating days use the application timezone.'}
    />
  );
}
