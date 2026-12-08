'use client';

import { FormEvent, useId, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react';

const MIN_PASSWORD_LENGTH = 8;

type ResetPasswordFormProps = {
  token: string;
  invalidLink: boolean;
};

type FieldErrors = {
  password?: string;
  confirmPassword?: string;
};

export function ResetPasswordForm({ token, invalidLink }: ResetPasswordFormProps) {
  const passwordId = useId();
  const confirmPasswordId = useId();
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [updated, setUpdated] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FieldErrors = {};

    if (!password) {
      nextErrors.password = 'Choose a new password.';
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`;
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Repeat your new password to confirm it.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Those passwords don’t match yet.';
    }

    setErrors(nextErrors);
    setError('');

    if (nextErrors.password) {
      passwordRef.current?.focus();
      return;
    }
    if (nextErrors.confirmPassword) {
      confirmPasswordRef.current?.focus();
      return;
    }

    setPending(true);
    try {
      const response = await fetch('/api/railway/auth/password/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const result = await response.json().catch(() => null) as { message?: string; error?: { message?: string } } | null;
      if (!response.ok) {
        setError(result?.error?.message || 'Your password could not be updated. Request a new reset link.');
        return;
      }
      setUpdated(true);
    } catch {
      setError('We could not reach the account service. Please try again in a moment.');
    } finally {
      setPending(false);
    }
  }

  if (!token || invalidLink) {
    return (
      <div className="auth-logout-success">
        <span className="auth-success-mark" aria-hidden="true">
          <LockKeyhole size={24} />
        </span>
        <span className="auth-kicker">ACCOUNT RECOVERY</span>
        <h1>
          This link
          <br />
          <em>is not valid.</em>
        </h1>
        <p>
          This password reset link is missing, expired, or already used. Request a new link and we
          will send a fresh one-time link to your email address.
        </p>
        <div className="auth-logout-actions">
          <Link className="auth-submit auth-submit-link" href="/forgot-password">
            <span>Request a new link</span>
            <span className="auth-submit-icon">
              <ArrowRight size={17} aria-hidden="true" />
            </span>
          </Link>
          <Link className="auth-secondary-action" href="/login">
            <ArrowLeft size={14} />
            Back to sign in
          </Link>
        </div>
        <p className="auth-success-note">
          <ShieldCheck size={13} aria-hidden="true" />
          Reset links expire after one hour and can only be used once.
        </p>
      </div>
    );
  }

  if (updated) {
    return (
      <div className="auth-logout-success">
        <span className="auth-success-mark" aria-hidden="true">
          <Check size={24} />
        </span>
        <span className="auth-kicker">ACCOUNT RECOVERY</span>
        <h1>
          Password
          <br />
          <em>updated.</em>
        </h1>
        <p>
          Your new password is ready. Sign in to pick up your journeys, bookings, and saved
          passengers right where you left them.
        </p>
        <div className="auth-logout-actions">
          <Link className="auth-submit auth-submit-link" href="/login">
            <span>Sign in with your new password</span>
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
          This reset link has now been used and cannot be used again.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="auth-form-head">
        <span className="auth-kicker">
          <LockKeyhole size={14} /> ACCOUNT RECOVERY
        </span>
        <h1>
          Choose a
          <br />
          <em>new password.</em>
        </h1>
        <p>
          Use at least {MIN_PASSWORD_LENGTH} characters. This one-time link expires after one hour
          and works only once.
        </p>
      </div>

      <form className="auth-form" onSubmit={submit} noValidate>
        <div className={`auth-field ${errors.password ? 'auth-field-invalid' : ''}`.trim()}>
          <label htmlFor={passwordId}>NEW PASSWORD</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} aria-hidden="true" />
            <input
              ref={passwordRef}
              className="auth-input"
              id={passwordId}
              name="newPassword"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a new password"
              autoComplete="new-password"
              maxLength={1024}
              value={password}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? `${passwordId}-error` : undefined}
              onChange={(event) => {
                setPassword(event.target.value);
                if (errors.password) setErrors((current) => ({ ...current, password: undefined }));
                if (error) setError('');
              }}
            />
            <button
              className="auth-password-toggle"
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.password && (
            <p className="auth-field-error" id={`${passwordId}-error`} role="alert">
              {errors.password}
            </p>
          )}
        </div>

        <div className={`auth-field ${errors.confirmPassword ? 'auth-field-invalid' : ''}`.trim()}>
          <label htmlFor={confirmPasswordId}>CONFIRM NEW PASSWORD</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} aria-hidden="true" />
            <input
              ref={confirmPasswordRef}
              className="auth-input"
              id={confirmPasswordId}
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Repeat your new password"
              autoComplete="new-password"
              maxLength={1024}
              value={confirmPassword}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? `${confirmPasswordId}-error` : undefined}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                if (errors.confirmPassword) {
                  setErrors((current) => ({ ...current, confirmPassword: undefined }));
                }
                if (error) setError('');
              }}
            />
            <button
              className="auth-password-toggle"
              type="button"
              aria-label={showConfirmPassword ? 'Hide confirmed password' : 'Show confirmed password'}
              aria-pressed={showConfirmPassword}
              onClick={() => setShowConfirmPassword((visible) => !visible)}
            >
              {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="auth-field-error" id={`${confirmPasswordId}-error`} role="alert">
              {errors.confirmPassword}
            </p>
          )}
        </div>

        {error && (
          <p className="auth-field-error" role="alert">
            {error}
          </p>
        )}

        <button className="auth-submit" type="submit" disabled={pending}>
          <span>{pending ? 'Updating your password' : 'Update password'}</span>
          <span className="auth-submit-icon">
            {pending ? (
              <LoaderCircle className="auth-spinner" size={17} aria-hidden="true" />
            ) : (
              <ArrowRight size={17} aria-hidden="true" />
            )}
          </span>
        </button>
      </form>

      <Link className="auth-switch" href="/login">
        <ArrowLeft size={14} /> Back to sign in
      </Link>

      <div className="auth-assurance">
        <ShieldCheck size={14} aria-hidden="true" />
        <span>
          Your new password is sent over the app connection and stored only as a one-way hash.
          Railway will never ask for your payment PIN.
        </span>
      </div>
    </>
  );
}
