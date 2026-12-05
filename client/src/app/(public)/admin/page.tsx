import Link from 'next/link';
import { ArrowUpRight, CircleAlert, UsersRound, MapPinned, TrainFront, CalendarClock } from 'lucide-react';
import { AdminHeading, AdminShell } from '@/components/admin-shell';
import { getServerApi } from '@/lib/server-api';

type Report = Record<string, number>;
const metrics = [
  { key: 'totalUsers', label: 'Registered users', icon: UsersRound },
  { key: 'totalStations', label: 'Stations', icon: MapPinned },
  { key: 'totalTrains', label: 'Trains', icon: TrainFront },
  { key: 'totalSchedules', label: 'Schedules', icon: CalendarClock },
];
const shortcuts = [
  { href: '/admin/stations', title: 'Stations', text: 'Define the stations used by routes and search.' },
  { href: '/admin/trains', title: 'Trains', text: 'Manage the application train catalogue.' },
  { href: '/admin/routes', title: 'Routes', text: 'Build ordered station stops and distances.' },
  { href: '/admin/schedules', title: 'Schedules', text: 'Assign trains to routes, times, and days.' },
  { href: '/admin/coaches', title: 'Coaches', text: 'Configure coach classes and seat capacity.' },
  { href: '/admin/seats', title: 'Seats', text: 'Review generated seats and availability.' },
  { href: '/admin/fares', title: 'Fares', text: 'Set application fares per route and class.' },
  { href: '/admin/users', title: 'Users', text: 'Review account records, roles, and status.' },
];

export default async function AdminDashboardPage() {
  const result = await getServerApi<Report>('admin/reports');
  return (
    <AdminShell>
      <AdminHeading title="Overview" description="A workspace for verified application operations." eyebrow="RAILWAY OPERATIONS" />
      {result.status === 401 || result.status === 403 ? <div className="admin-empty-state"><CircleAlert size={22} /><h2>Administrator sign in required</h2><p>Use an authorized admin account to view operational data.</p><Link href="/login?next=%2Fadmin">Sign in <ArrowUpRight size={14} /></Link></div> : result.unavailable ? <div className="admin-empty-state"><CircleAlert size={22} /><h2>Reports are not connected yet</h2><p>This dashboard will show totals calculated from verified application records when the reporting API is available.</p></div> : <div className="admin-metrics">{metrics.map(({ key, label, icon: Icon }) => <article key={key}><span><Icon size={17} /></span><small>{label}</small><strong>{typeof result.data?.[key] === 'number' ? result.data[key].toLocaleString() : '—'}</strong></article>)}</div>}
      <section className="admin-shortcuts"><div className="admin-section-heading"><div><span>QUICK ACCESS</span><h2>Manage railway master data</h2></div></div><div className="admin-shortcut-grid">{shortcuts.map((item) => <Link href={item.href} key={item.href}><strong>{item.title}</strong><span>{item.text}</span><ArrowUpRight size={16} /></Link>)}</div></section>
      <p className="admin-data-note">No operational figures are estimated or filled with sample data.</p>
    </AdminShell>
  );
}
