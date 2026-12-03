'use client';

import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function MobileNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="mobile-navigation">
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
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#help" onClick={() => setMenuOpen(false)}>Help</a>
          <div className="mobile-auth-actions">
            <Button asChild size="sm" variant="outline"><a href="/login">Sign in</a></Button>
            <Button asChild size="sm"><a href="/register">Sign up <ArrowUpRight size={15} /></a></Button>
          </div>
        </nav>
      )}
    </div>
  );
}
