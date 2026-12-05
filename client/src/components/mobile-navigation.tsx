'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function MobileNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigationRef = useRef<HTMLDivElement>(null);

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
          <Link href="/my-bookings" onClick={() => setMenuOpen(false)}>My bookings</Link>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#help" onClick={() => setMenuOpen(false)}>Help</a>
          <div className="mobile-auth-actions">
            <Button asChild size="sm" variant="outline"><Link href="/login">Sign in</Link></Button>
            <Button asChild size="sm"><Link href="/register">Sign up <ArrowUpRight size={15} /></Link></Button>
          </div>
        </nav>
      )}
    </div>
  );
}
