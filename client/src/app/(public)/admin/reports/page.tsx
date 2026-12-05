import Link from 'next/link';
import { ArrowUpRight, CircleAlert, LockKeyhole } from 'lucide-react';
import { AdminHeading, AdminShell } from '@/components/admin-shell';
import { getServerApi } from '@/lib/server-api';

type Report = {
  totalUsers: number;
  totalPassengers: number;
  totalAdmins: number;
  totalStations: number;
  activeStations: number;
  totalTrains: number;
  activeTrains: number;
  totalRoutes: number;
  activeRoutes: number;
  totalSchedules: number;
  activeSchedules: number;
  totalCoaches: number;
  totalSeats: number;
  totalFares: number;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  successfulPayments: number;
  totalRefunds: number;
  refundedAmount: number;
  generatedAt: string;
};

const rows: Array<{ key: keyof Report; label: string }> = [
  { key: 'totalUsers', label: 'Registered accounts' },
  { key: 'totalPassengers', label: 'Passenger accounts' },
  { key: 'totalAdmins', label: 'Administrator accounts' },
  { key: 'totalStations', label: 'Stations' },
  { key: 'activeStations', label: 'Active stations' },
  { key: 'totalTrains', label: 'Trains' },
  { key: 'activeTrains', label: 'Active trains' },
  { key: 'totalRoutes', label: 'Routes' },
  { key: 'activeRoutes', label: 'Active routes' },
  { key: 'totalSchedules', label: 'Schedules' },
  { key: 'activeSchedules', label: 'Active schedules' },
  { key: 'totalCoaches', label: 'Coaches' },
  { key: 'totalSeats', label: 'Seats' },
  { key: 'totalFares', label: 'Fare records' },
  { key: 'totalBookings', label: 'Bookings' },
  { key: 'confirmedBookings', label: 'Confirmed bookings' },
  { key: 'cancelledBookings', label: 'Cancelled bookings' },
  { key: 'successfulPayments', label: 'Successful demo payments' },
  { key: 'totalRefunds', label: 'Completed demo refunds' },
  { key: 'refundedAmount', label: 'Demo amount refunded (BDT)' },
];

export default async function AdminReportsPage() {
  const result = await getServerApi<Report>('admin/reports');
  const report = result.data;

  return (
    <AdminShell>
      <AdminHeading
        title="Reports"
        description="Counts calculated from application records. No estimated or sample figures are shown."
        eyebrow="OPERATIONS"
      />

      {result.status === 401 || result.status === 403 ? (
        <div className="admin-empty-state">
          <LockKeyhole size={22} />
          <h2>{result.status === 401 ? 'Sign in required' : 'Admin access required'}</h2>
          <p>Use an authorized administrator account to view operational reports.</p>
          {result.status === 401 && <Link href="/login?next=%2Fadmin">Sign in <ArrowUpRight size={14} /></Link>}
        </div>
      ) : result.unavailable || !report ? (
        <div className="admin-empty-state">
          <CircleAlert size={22} />
          <h2>Reports service unavailable</h2>
          <p>The backend reporting service is not connected yet.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table>
            <thead>
              <tr><th>Report</th><th>Value</th></tr>
            </thead>
            <tbody>
              {rows.map(({ key, label }) => (
                <tr key={key}>
                  <td>{label}</td>
                  <td>{typeof report[key] === 'number' ? (report[key] as number).toLocaleString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="admin-data-note">
        <CircleAlert size={13} /> Reports are generated from the application database only.
      </p>
    </AdminShell>
  );
}
