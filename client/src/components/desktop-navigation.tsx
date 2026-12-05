'use client';

import Link from 'next/link';
import { NavbarAuth } from '@/components/navbar-auth';

export function DesktopNavigation() {
  return (
    <div className="desktop-navigation">
      <nav className="main-nav" aria-label="Main navigation">
        <a className="nav-active" href="#home">Home</a>
        <a href="#search">Find a train</a>
        <Link href="/my-bookings">My bookings</Link>
        <a href="#how-it-works">How it works</a>
        <a href="#help">Help</a>
      </nav>
      <div className="header-actions">
        <NavbarAuth />
      </div>
    </div>
  );
}
