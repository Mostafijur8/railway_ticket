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

export default async function AdminFaresPage() {
  const [fares, routes] = await Promise.all([
    getServerApi<AdminRow[]>('admin/fares'),
    getServerApi<AdminRow[]>('admin/routes'),
  ]);
  const routeOptions = (Array.isArray(routes.data) ? routes.data : []).map((route) => ({
    value: String(route.id),
    label: `${String(route.name)} (${String(route.code)})`,
  }));

  return (
    <AdminCrud
      title="Fares"
      description="Application-configured fare per route and travel class. These are not official railway fares."
      endpoint="admin/fares"
      initialRows={Array.isArray(fares.data) ? fares.data : []}
      initialStatus={fares.status}
      initialUnavailable={fares.unavailable}
      columns={[
        { key: 'route', label: 'Route' },
        { key: 'class', label: 'Class' },
        { key: 'amount', label: 'Amount', type: 'money' },
        { key: 'currency', label: 'Currency' },
        { key: 'isActive', label: 'Status', type: 'status' },
      ]}
      fields={[
        { key: 'route', label: 'Route', type: 'select', required: true, options: routeOptions },
        { key: 'class', label: 'Class', type: 'select', required: true, options: coachClasses, defaultValue: 'SHOVAN' },
        { key: 'amount', label: 'Amount (BDT)', type: 'money', required: true, min: 0, step: 0.01 },
        { key: 'currency', label: 'Currency', type: 'select', required: true, options: [{ value: 'BDT', label: 'BDT' }], defaultValue: 'BDT' },
        { key: 'isActive', label: 'Status', type: 'boolean', defaultValue: 'true' },
      ]}
      statusKey="isActive"
      note={routeOptions.length === 0
        ? 'Create a route before configuring fares.'
        : 'A fare is unique per route and class. Only application-configured amounts are shown to passengers.'}
    />
  );
}
