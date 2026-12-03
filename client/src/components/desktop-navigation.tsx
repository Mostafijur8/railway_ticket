import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function DesktopNavigation() {
  return (
    <div className="desktop-navigation">
      <nav className="main-nav" aria-label="Main navigation">
        <a className="nav-active" href="#home">Home</a>
        <a href="#search">Find a train</a>
        <a href="#how-it-works">How it works</a>
        <a href="#help">Help</a>
      </nav>
      <div className="header-actions">
        <Button asChild size="sm" variant="outline"><a href="/login">Sign in</a></Button>
        <Button asChild size="sm"><a href="/register">Sign up <ArrowUpRight size={15} /></a></Button>
      </div>
    </div>
  );
}
