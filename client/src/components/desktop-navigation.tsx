import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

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
        <Button asChild size="sm" variant="outline"><Link href="/login">Sign in</Link></Button>
        <Button asChild size="sm"><Link href="/register">Sign up <ArrowUpRight size={15} /></Link></Button>
      </div>
    </div>
  );
}
