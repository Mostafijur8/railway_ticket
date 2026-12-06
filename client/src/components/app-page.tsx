import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, CircleAlert, Compass, House } from 'lucide-react';
import { Brand } from '@/components/brand';
import { NavbarAuth } from '@/components/navbar-auth';
import { Button } from '@/components/ui/button';

export function AppPage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main className="app-page">
      <header className="app-page-header">
        <Brand href="/" />
        <nav aria-label="Account navigation" className="app-page-nav">
          <Link className="app-page-home" href="/" aria-label="Go to homepage" title="Home"><House size={16} /></Link>
          <Link href="/my-bookings">My bookings</Link>
          <Link className="app-page-nav-profile" href="/profile">Profile</Link>
          <Link href="/">Find a train</Link>
          <NavbarAuth layout="page" />
        </nav>
      </header>
      <div className="app-page-content">
        <Link className="app-back-link" href="/"><ArrowLeft size={15} /> Home</Link>
        <div className="app-page-title">
          <span className="section-kicker">{eyebrow}</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {children}
      </div>
      <footer className="app-page-footer"><span>Railway</span><span>Journey information is shown when verified application data is available.</span></footer>
    </main>
  );
}

export function EmptyState({
  title,
  detail,
  actionHref = '/',
  actionLabel = 'Back to journey search',
  unavailable = false,
}: {
  title: string;
  detail: string;
  actionHref?: string;
  actionLabel?: string;
  unavailable?: boolean;
}) {
  const Icon = unavailable ? CircleAlert : Compass;
  return (
    <section className="app-empty-state" aria-live="polite">
      <span className="app-empty-icon"><Icon size={23} /></span>
      <h2>{title}</h2>
      <p>{detail}</p>
      <Button asChild variant="outline"><Link href={actionHref}>{actionLabel} <ArrowUpRight size={15} /></Link></Button>
    </section>
  );
}
