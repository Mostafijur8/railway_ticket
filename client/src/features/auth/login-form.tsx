'use client';

import { FormEvent, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Sparkles,
} from 'lucide-react';
import { AuthApiError, getFieldError, submitAuth } from './api';
import { useToast } from '@/components/toast-provider';

type FieldErrors = {
  email?: string;
  password?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm() {
  const router = useRouter();
  const toast = useToast();
  const emailId = useId();
  const passwordId = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    const rememberMe = form.get('remember') === 'on';
    const nextErrors: FieldErrors = {};

    if (!email) {
      nextErrors.email = 'Enter the email linked to your account.';
    } else if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = 'That email address doesn’t look quite right.';
    }

    if (!password) {
      nextErrors.password = 'Enter your password to continue.';
    }

    setErrors(nextErrors);
    setNotice('');

    if (nextErrors.email) {
      toast('error', nextErrors.email);
      emailRef.current?.focus();
      return;
    }

    if (nextErrors.password) {
      toast('error', nextErrors.password);
      passwordRef.current?.focus();
      return;
    }

    setPending(true);
    try {
      await submitAuth('login', { email, password }, { rememberMe });
      toast('success', 'You are signed in.');
      const requestedPath = new URLSearchParams(window.location.search).get('next');
      const safeNextPath = requestedPath?.startsWith('/') && !requestedPath.startsWith('//') ? requestedPath : '/profile';
      router.push(safeNextPath);
    } catch (error) {
      const apiError = error instanceof AuthApiError ? error : new AuthApiError('Could not sign in. Please try again.');
      setErrors({ email: getFieldError(apiError, 'email'), password: getFieldError(apiError, 'password') });
      const message = apiError.code === 'INVALID_CREDENTIALS' ? 'Email or password is incorrect.' : apiError.message;
      setNotice(message);
      toast('error', message);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="auth-form-head">
        <span className="auth-kicker">
          <Sparkles size={12} />
          WELCOME BACK
        </span>
        <h1 id="login-title">
          Sign in to
          <br />
          <em>your journey.</em>
        </h1>
        <p>
          Your bookings, saved passengers, and next adventure are right where you left them.
        </p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate aria-labelledby="login-title">
        <div className={`auth-field ${errors.email ? 'auth-field-invalid' : ''}`.trim()}>
          <label htmlFor={emailId}>EMAIL ADDRESS</label>
          <div className="auth-input-wrap">
            <Mail size={17} aria-hidden="true" />
            <input
              ref={emailRef}
              className="auth-input"
              id={emailId}
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${emailId}-error` : undefined}
              onInput={() => {
                if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
              }}
            />
          </div>
          {errors.email && (
            <p className="auth-field-error" id={`${emailId}-error`} role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div className={`auth-field ${errors.password ? 'auth-field-invalid' : ''}`.trim()}>
          <label htmlFor={passwordId}>PASSWORD</label>
          <div className="auth-input-wrap">
            <LockKeyhole size={17} aria-hidden="true" />
            <input
              ref={passwordRef}
              className="auth-input"
              id={passwordId}
              name="password"
              type={showPassword ? 'text' : 'password'}
              maxLength={1024}
              placeholder="Enter your password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? `${passwordId}-error` : undefined}
              onInput={() => {
                if (errors.password) setErrors((current) => ({ ...current, password: undefined }));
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

        <div className="auth-form-row">
          <label className="auth-check">
            <input type="checkbox" name="remember" />
            <span className="auth-check-box" aria-hidden="true">
              <Check />
            </span>
            <span>Keep me signed in</span>
          </label>
          <Link className="auth-forgot" href="/forgot-password">
            Forgot password?
          </Link>
        </div>

        <button className="auth-submit" type="submit" disabled={pending}>
          <span>{pending ? 'Checking your details' : 'Sign in securely'}</span>
          {pending ? (
            <span className="auth-submit-icon">
              <LoaderCircle className="auth-spinner" size={17} aria-hidden="true" />
            </span>
          ) : (
            <span className="auth-submit-icon">
              <ArrowRight size={17} aria-hidden="true" />
            </span>
          )}
        </button>

        {notice && (
          <div className="auth-notice" role="status">
            <Sparkles size={14} aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}
      </form>

      <p className="auth-switch">
        New to Railway?
        <Link href="/register">
          Create an account <ArrowUpRight size={12} />
        </Link>
      </p>

      <div className="auth-assurance">
        <LockKeyhole size={14} aria-hidden="true" />
        <span>
          Your password is sent to the account service over the app connection and is never stored
          in your browser. Railway will never ask for your payment PIN or one-time code.
        </span>
      </div>
    </>
  );
}
