'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, LoaderCircle, Mail } from 'lucide-react';
import { AuthShell } from '@/components/auth/auth-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/railway/auth/password/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const result = await response.json().catch(() => null) as { message?: string; error?: { message?: string } } | null;
      if (!response.ok) {
        setError(result?.error?.message || 'Password recovery is not available right now. Please try again later.');
        return;
      }
      setMessage(result?.message || 'If an account matches that email, a password reset link has been sent.');
    } catch {
      setError('We could not reach the account service. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <div className="auth-form-head"><span className="auth-kicker"><Mail size={14} /> ACCOUNT RECOVERY</span><h1>Reset your <em>password.</em></h1><p>Enter the email address linked to your account. If an account matches, we’ll send a one-time reset link that expires in one hour.</p></div>
      <form className="auth-form" onSubmit={submit}>
        <div className="auth-field"><label htmlFor="recovery-email">Email address</label><div className="auth-input-wrap"><Input id="recovery-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></div></div>
        {error && <p className="auth-field-error" role="alert">{error}</p>}
        {message && <p className="auth-notice" role="status">{message}</p>}
        <Button className="auth-submit" variant="green" type="submit" disabled={loading}>{loading ? <><LoaderCircle className="is-spinning" size={16} /> Sending request</> : 'Request reset link'}</Button>
      </form>
      <Link className="auth-switch" href="/login"><ArrowLeft size={14} /> Back to sign in</Link>
    </AuthShell>
  );
}
