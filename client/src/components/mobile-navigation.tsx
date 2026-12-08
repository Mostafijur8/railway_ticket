'use client';

import { useEffect, useRef, useState } from 'react';
import { House, LayoutDashboard, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { NavbarAuth, useAccountRole } from '@/components/navbar-auth';

export function MobileNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigationRef = useRef<HTMLDivElement>(null);
  const { role } = useAccountRole();
  const isAdministrator = role === 'ADMIN' || role === 'SUPER_ADMIN';

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !navigationRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false);
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="mobile-navigation" ref={navigationRef}>

      {/* <Link className="mobile-home-link" href="/" aria-label="Go to homepage" title="Home">
        <House size={17} />
      </Link> */}

      <NavbarAuth layout="compact" />
      {isAdministrator && (
        <Link
          className="mobile-admin-dashboard"
          href="/admin"
          aria-label="Open admin dashboard"
          title={role === 'SUPER_ADMIN' ? 'Super Admin dashboard' : 'Admin dashboard'}
        >
          <LayoutDashboard size={15} />
          <span>Admin</span>
        </Link>
      )}
      <button
        className="mobile-menu-button"
        type="button"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="mobile-navigation-menu"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X size={19} /> : <Menu size={19} />}
      </button>
      {menuOpen && (
        <nav className="mobile-nav-menu" id="mobile-navigation-menu" aria-label="Mobile navigation">
          <a className="nav-active" href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#search" onClick={() => setMenuOpen(false)}>Find a train</a>
          <Link href="/#active-trains" onClick={() => setMenuOpen(false)}>See all active trains</Link>
          <Link href="/my-bookings" onClick={() => setMenuOpen(false)}>My bookings</Link>
          {isAdministrator && (
            <Link href="/admin" onClick={() => setMenuOpen(false)}>
              {role === 'SUPER_ADMIN' ? 'Super Admin panel' : 'Admin panel'}
            </Link>
          )}
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#help" onClick={() => setMenuOpen(false)}>Help</a>
          <div className="mobile-auth-actions">
            <NavbarAuth layout="mobile" />
          </div>
        </nav>
      )}
    </div>
  );
}
