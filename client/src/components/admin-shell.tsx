import Link from 'next/link';
import { LayoutDashboard, UsersRound, Ticket, CreditCard, RotateCcw, CircleDollarSign, ChartNoAxesColumn, ScrollText, Settings2, TrainFront, MapPinned, Route, CalendarClock, Armchair, Grid3x3, Banknote } from 'lucide-react';
import { Brand } from '@/components/brand';

const links = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: UsersRound },
  { href: '/admin/stations', label: 'Stations', icon: MapPinned },
  { href: '/admin/trains', label: 'Trains', icon: TrainFront },
  { href: '/admin/routes', label: 'Routes', icon: Route },
  { href: '/admin/schedules', label: 'Schedules', icon: CalendarClock },
  { href: '/admin/coaches', label: 'Coaches', icon: Grid3x3 },
  { href: '/admin/seats', label: 'Seats', icon: Armchair },
  { href: '/admin/fares', label: 'Fares', icon: Banknote },
  { href: '/admin/bookings', label: 'Bookings', icon: Ticket },
  { href: '/admin/payments', label: 'Payments', icon: CreditCard },
  { href: '/admin/cancellations', label: 'Cancellations', icon: RotateCcw },
  { href: '/admin/refunds', label: 'Refunds', icon: CircleDollarSign },
  { href: '/admin/reports', label: 'Reports', icon: ChartNoAxesColumn },
  { href: '/admin/audit-logs', label: 'Audit logs', icon: ScrollText },
  { href: '/admin/settings', label: 'Settings', icon: Settings2 },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Brand href="/admin" className="admin-brand" />
        <span className="admin-sidebar-label">WORKSPACE</span>
        <nav aria-label="Admin navigation">
          {links.map(({ href, label, icon: Icon }) => <Link href={href} key={href}><Icon size={16} /><span>{label}</span></Link>)}
        </nav>
        <Link className="admin-view-site" href="/">View passenger site ↗</Link>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar"><div><span className="admin-topbar-dot" /> Admin workspace</div><Link href="/profile">Account <span>↗</span></Link></header>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}

export function AdminHeading({ title, description, eyebrow = 'OPERATIONS' }: { title: string; description: string; eyebrow?: string }) {
  return <div className="admin-page-heading"><span>{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>;
}
