'use client';

import { useActionState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  MonitorSmartphone,
  MoveRight,
  ShieldCheck,
} from 'lucide-react';
import { endSession, type LogoutActionState } from '@/features/auth/actions';
import { useToast } from '@/components/toast-provider';

export function LogoutPanel() {
  const toast = useToast();
  const successTitleRef = useRef<HTMLHeadingElement>(null);
  const [state, formAction, pending] = useActionState<LogoutActionState | null, FormData>(
    endSession,
    null,
  );

  useEffect(() => {
    if (!state?.signedOut) return;
    successTitleRef.current?.focus();
    if (state.remoteLogoutFailed) {
      toast('error', 'Signed out on this device, but the session could not be revoked by the account service.');
    } else {
      toast('success', 'You have signed out successfully.');
    }
  }, [state?.signedOut, state?.remoteLogoutFailed, toast]);

  if (state?.signedOut) {
    return (
      <div className="auth-logout-success">
        <span className="auth-success-mark" aria-hidden="true">
          <Check size={24} />
        </span>
        <span className="auth-kicker">
          <SparkleRule />
          UNTIL NEXT TIME
        </span>
        <h1 id="logout-title" ref={successTitleRef} tabIndex={-1}>
          You&apos;re
          <br />
          <em>signed out.</em>
        </h1>
        <p>
          Your session on this device has ended safely. Your journeys, saved passengers, and
          details will be waiting whenever you&apos;re ready to go again.
        </p>

        <div className="auth-success-route" aria-hidden="true">
          <span className="auth-success-stop">THIS DEVICE</span>
          <span className="auth-success-line">
            <span className="auth-success-dot" />
            <span className="auth-success-train">
              <MoveRight size={17} />
            </span>
          </span>
          <span className="auth-success-stop auth-success-stop-end">SEE YOU SOON</span>
        </div>

        <div className="auth-logout-actions">
          <Link className="auth-submit auth-submit-link" href="/login">
            <span>Sign in again</span>
            <span className="auth-submit-icon">
              <ArrowRight size={17} aria-hidden="true" />
            </span>
          </Link>
          <Link className="auth-secondary-action" href="/">
            <ArrowLeft size={14} />
            Return home
          </Link>
        </div>

        <p className="auth-success-note">
          <LockKeyhole size={13} aria-hidden="true" />
          On a shared device, close this window for extra peace of mind.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="auth-form-head auth-logout-head">
        <span className="auth-kicker">
          <LogOut size={12} />
          SESSION CONTROL
        </span>
        <h1 id="logout-title">
          Leaving so
          <br />
          <em>soon?</em>
        </h1>
        <p>
          End this browser&apos;s Railway session. Your plans and details will be here when you
          return.
        </p>
      </div>

      <div className="auth-session-card">
        <span className="auth-session-icon" aria-hidden="true">
          <MonitorSmartphone size={19} />
        </span>
        <span className="auth-session-copy">
          <span className="auth-session-label">THIS BROWSER</span>
          <strong>Session on this device</strong>
          <small>Signing out clears Railway sign-in data here, not on other devices.</small>
        </span>
      </div>

      <form className="auth-logout-form" action={formAction} aria-labelledby="logout-title">
        <button className="auth-submit" type="submit" disabled={pending}>
          <span>{pending ? 'Ending your session' : 'Sign out securely'}</span>
          <span className="auth-submit-icon">
            {pending ? (
              <LoaderCircle className="auth-spinner" size={17} aria-hidden="true" />
            ) : (
              <LogOut size={16} aria-hidden="true" />
            )}
          </span>
        </button>
      </form>

      <Link className="auth-secondary-action" href="/">
        <ArrowLeft size={14} />
        Stay signed in
      </Link>

      <div className="auth-assurance auth-logout-assurance">
        <ShieldCheck size={14} aria-hidden="true" />
        <span>
          Sign out when you&apos;re finished on a shared or public device. Your account stays
          protected either way.
        </span>
      </div>

      <p className="auth-logout-help">
        Need help with your account? <Link href="/#help">Visit the help center</Link>
      </p>
    </>
  );
}

function SparkleRule() {
  return <span className="auth-kicker-rule" aria-hidden="true">✳</span>;
}
