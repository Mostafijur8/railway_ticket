'use client';

import Link from 'next/link';
import { House } from 'lucide-react';
import { NavbarAuth, useAccountRole } from '@/components/navbar-auth';

export function DesktopNavigation() {
  const { role } = useAccountRole();
  const isAdministrator = role === 'ADMIN' || role === 'SUPER_ADMIN';

  return (
    <div className="desktop-navigation">
      <nav className="main-nav" aria-label="Main navigation">

        {/* <Link className="nav-active nav-home-link" href="/" aria-label="Home">
          <House size={14} />
          <span>Home</span>
        </Link> */}


        <a href="#search">Find a train</a>
        <Link href="/#active-trains">See all active trains</Link>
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
