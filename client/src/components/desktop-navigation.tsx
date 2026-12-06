'use client';

import Link from 'next/link';
import { NavbarAuth, useAccountRole } from '@/components/navbar-auth';

export function DesktopNavigation() {
  const { role } = useAccountRole();
  const isAdministrator = role === 'ADMIN' || role === 'SUPER_ADMIN';

  return (
    <div className="desktop-navigation">
      <nav className="main-nav" aria-label="Main navigation">
        <a className="nav-active" href="#home">Home</a>
        <a href="#search">Find a train</a>
        <a href="/#active-trains">See all active trains</a>
        <Link href="/my-bookings">My bookings</Link>
        {isAdministrator && (
          <Link href="/admin" className="nav-admin-link">
            {role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin panel'}
          </Link>
        )}
        <a href="#how-it-works">How it works</a>
        <a href="#help">Help</a>
      </nav>
      <div className="header-actions">
        <NavbarAuth />
      </div>
    </div>
  );
}
