import { AdminCrud, type AdminField, type AdminRow } from '@/components/admin-crud';
import { getServerApi } from '@/lib/server-api';

export default async function AdminRoutesPage() {
  const [routes, stations] = await Promise.all([
    getServerApi<AdminRow[]>('admin/routes'),
    getServerApi<AdminRow[]>('admin/stations'),
  ]);
  const stationRows = Array.isArray(stations.data) ? stations.data : [];
  const stationOptions = stationRows.map((station) => ({
    value: String(station.id),
    label: `${String(station.name)} (${String(station.code)})`,
  }));
  const fields: AdminField[] = [
    { key: 'name', label: 'Route name', type: 'text', required: true, placeholder: 'Dhaka – Chattogram' },
    { key: 'code', label: 'Route code', type: 'text', required: true, placeholder: 'DHK-CTG' },
    {
      key: 'stops',
      label: 'Route stops',
      type: 'stops',
      required: true,
      options: stationOptions,
      help: stationOptions.length < 2
        ? 'Create at least two stations before defining a route.'
        : 'Offsets are minutes from the first stop. Distances and offsets must increase along the route.',
    },
    { key: 'isActive', label: 'Status', type: 'boolean', defaultValue: 'true' },
  ];

  return (
    <AdminCrud
      title="Routes"
      description="Ordered station stops that define each application-managed journey."
      endpoint="admin/routes"
      initialRows={Array.isArray(routes.data) ? routes.data : []}
      initialStatus={routes.status}
      initialUnavailable={routes.unavailable}
      columns={[
        { key: 'name', label: 'Route' },
        { key: 'code', label: 'Code' },
        { key: 'stops', label: 'Stops' },
        { key: 'isActive', label: 'Status', type: 'status' },
      ]}
      fields={fields}
      statusKey="isActive"
      createLabel="New route"
    />
  );
}
