'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, LoaderCircle, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
import { endSession } from '@/features/auth/actions';

type NavbarAuthProps = {
  layout?: 'desktop' | 'mobile' | 'page' | 'compact';
};

type AccountUser = {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  image?: string | null;
};

export function useAccountRole(): { role: string | null; user: AccountUser | null; isPending: boolean } {
  const { data, isPending } = authClient.useSession();
  const [legacyUser, setLegacyUser] = useState<AccountUser | null>(null);
  const [legacyPending, setLegacyPending] = useState(true);

  useEffect(() => {
    if (isPending) return;
    if (data?.user) {
      setLegacyPending(false);
      return;
    }

    let active = true;
    setLegacyPending(true);
    fetch('/api/railway/auth/me', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) return null;
        const result = await response.json() as { data?: { user?: AccountUser } };
        return result.data?.user ?? null;
      })
      .then((user) => {
        if (active) setLegacyUser(user);
      })
      .catch(() => {
        if (active) setLegacyUser(null);
      })
      .finally(() => {
        if (active) setLegacyPending(false);
      });

    return () => {
      active = false;
    };
  }, [data?.user, isPending]);

  const sessionUser = data?.user as AccountUser | undefined;
  return {
    role: typeof sessionUser?.role === 'string' ? sessionUser.role : legacyUser?.role ?? null,
    user: sessionUser ?? legacyUser,
    isPending: isPending || (!sessionUser && legacyPending),
  };
}

export function NavbarAuth({ layout = 'desktop' }: NavbarAuthProps) {
  const router = useRouter();
  const { user, isPending } = useAccountRole();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);

    try {
      await authClient.signOut();
    } catch {
      // The server action below still clears the local session cookies.
    }

    try {
      await endSession();
    } catch {
      // Continue home even if the account service is temporarily unavailable.
    }

    router.push('/');
    router.refresh();
  }

  if (isPending) {
    if (layout === 'compact') return null;
    return <span className={`nav-avatar nav-avatar-loading nav-avatar-${layout}`} aria-hidden="true" />;
  }

  if (!user) {
    if (layout === 'compact') return null;
    return (
      <div className={`navbar-auth navbar-auth-${layout}`}>
        <Button asChild size="sm" variant="outline"><Link href="/login">Sign in</Link></Button>
        <Button asChild size="sm"><Link href="/register">Sign up <ArrowUpRight size={15} /></Link></Button>
      </div>
    );
  }

  const name = user.name?.trim() || user.email || 'Account';
  const role = typeof user.role === 'string' && user.role ? user.role : 'PASSENGER';
  const roleLabel = role === 'SUPER_ADMIN' ? 'Super admin' : role === 'ADMIN' ? 'Administrator' : 'Passenger';
  const image = typeof user.image === 'string' && user.image.trim() ? user.image.trim() : null;

  if (layout === 'compact') {
    return (
      <Link className="mobile-header-avatar" href="/profile" title={`Signed in as ${name}`} aria-label={`Open ${name}'s profile`}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="nav-avatar" src={image} alt="" />
        ) : (
          <span className="nav-avatar" aria-hidden="true">{getInitials(name)}</span>
        )}
      </Link>
    );
  }

  return (
    <div className={`nav-user nav-user-${layout}`}>
      <Link className="nav-user-link" href="/profile" title={`Signed in as ${name}`}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="nav-avatar" src={image} alt={`${name} profile picture`} />
        ) : (
          <span className="nav-avatar" aria-hidden="true">{getInitials(name)}</span>
        )}
        <span className="nav-user-copy">
          <strong>{name}</strong>
          <small>{roleLabel}</small>
        </span>
      </Link>
      <button
        className="nav-signout"
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        aria-label="Sign out"
      >
        {signingOut
          ? <LoaderCircle className="auth-spinner" size={14} aria-hidden="true" />
          : <LogOut size={14} aria-hidden="true" />}
        <span>{signingOut ? 'Signing out' : 'Sign out'}</span>
      </button>
    </div>
  );
}

function getInitials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? 'U';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return `${first}${last}`.toUpperCase();
}
