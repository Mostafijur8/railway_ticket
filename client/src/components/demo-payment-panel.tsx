'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BadgeCheck, CircleAlert, CreditCard, LoaderCircle, ShieldCheck, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = {
  bookingId: string;
  status: string;
  amount: number;
  currency: string;
  paymentId?: string | null;
  ticketId?: string | null;
};

export function DemoPaymentPanel({ bookingId, status, amount, currency, paymentId: initialPaymentId, ticketId }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [paymentId, setPaymentId] = useState(initialPaymentId ?? '');
  const [busy, setBusy] = useState<'start' | 'confirm' | 'fail' | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  if (status === 'CONFIRMED') {
    return (
      <aside className="payment-provider-card">
        <span className="detail-icon"><BadgeCheck size={20} /></span>
        <span className="section-kicker">BOOKING CONFIRMED</span>
        <h2>Your ticket is ready</h2>
        <p>The demo payment was verified by this application and the booking is confirmed.</p>
        <div className="payment-security"><ShieldCheck size={14} /> Application-issued ticket</div>
        {ticketId ? <Button asChild variant="green"><Link href={`/tickets/${encodeURIComponent(ticketId)}`}>Open ticket</Link></Button> : <Button asChild variant="green"><Link href="/my-bookings">View my bookings</Link></Button>}
      </aside>
    );
  }

  if (status !== 'PENDING') {
    return (
      <aside className="payment-provider-card">
        <span className="detail-icon"><CircleAlert size={20} /></span>
        <h2>Payment is not available</h2>
        <p>This booking is <strong>{status.toLowerCase()}</strong>. Return to your bookings to start a new journey.</p>
        <Button asChild variant="outline"><Link href="/my-bookings">My bookings</Link></Button>
      </aside>
    );
  }

  async function start() {
    setError('');
    setMessage('');
    setBusy('start');
    try {
      const response = await fetch('/api/railway/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId }),
      });
      const result = await response.json() as { data?: { paymentId?: string; payment?: { id?: string } }; error?: { message?: string } };
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      if (!response.ok) throw new Error(result.error?.message || 'The demo payment could not be started.');
      const nextPaymentId = result.data?.paymentId || result.data?.payment?.id;
      if (!nextPaymentId) throw new Error('The payment service did not return a payment reference.');
      setPaymentId(nextPaymentId);
      setMessage('Demo payment initiated. Confirm it below to simulate a successful payment.');
      router.refresh();
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : 'The payment service is unavailable.');
    } finally {
      setBusy(null);
    }
  }

  async function confirm() {
    if (!paymentId) return;
    setError('');
    setMessage('');
    setBusy('confirm');
    try {
      const response = await fetch(`/api/railway/payments/${encodeURIComponent(paymentId)}/demo/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const result = await response.json() as { data?: { ticketId?: string; ticket?: { id?: string } }; error?: { message?: string } };
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      if (!response.ok) throw new Error(result.error?.message || 'The demo payment could not be confirmed.');
      const nextTicketId = result.data?.ticketId || result.data?.ticket?.id;
      if (nextTicketId) router.push(`/tickets/${encodeURIComponent(nextTicketId)}`);
      else router.refresh();
    } catch (confirmError) {
      setError(confirmError instanceof Error ? confirmError.message : 'The payment service is unavailable.');
    } finally {
      setBusy(null);
    }
  }

  async function fail() {
    if (!paymentId) return;
    setError('');
    setMessage('');
    setBusy('fail');
    try {
      const response = await fetch(`/api/railway/payments/${encodeURIComponent(paymentId)}/demo/fail`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Demo payment declined by the passenger' }),
      });
      const result = await response.json() as { error?: { message?: string } };
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      if (!response.ok) throw new Error(result.error?.message || 'The demo payment could not be updated.');
      setPaymentId('');
      setMessage('The demo payment was marked as failed. Your seat hold remains active until it expires, and you can try another demo payment.');
      router.refresh();
    } catch (failError) {
      setError(failError instanceof Error ? failError.message : 'The payment service is unavailable.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <aside className="payment-provider-card demo-payment-card">
      <span className="detail-icon"><CreditCard size={20} /></span>
      <span className="section-kicker">DEMO PAYMENT</span>
      <h2>{paymentId ? 'Confirm your demo payment' : 'Ready to simulate payment'}</h2>
      <p>This is a demonstration payment. No real card, mobile wallet, or bank transfer is processed.</p>
      <div className="demo-payment-notice"><CircleAlert size={15} /> Demo only — not an official Bangladesh Railway payment.</div>
      <div className="checkout-total"><span>Amount</span><strong>{currency} {amount.toLocaleString()}</strong></div>
      {paymentId && <p className="demo-payment-reference">Payment reference: <code>{paymentId}</code></p>}
      {error && <p className="app-form-error" role="alert">{error}</p>}
      {message && <p className="app-form-success" role="status">{message}</p>}
      <div className="payment-actions">
        {paymentId ? (
          <>
            <Button variant="green" onClick={confirm} disabled={busy !== null}>{busy === 'confirm' ? <><LoaderCircle className="is-spinning" size={16} /> Confirming</> : <><ShieldCheck size={16} /> Confirm demo payment</>}</Button>
            <Button variant="outline" onClick={fail} disabled={busy !== null}>{busy === 'fail' ? <><LoaderCircle className="is-spinning" size={16} /> Updating</> : <><XCircle size={16} /> Mark demo payment failed</>}</Button>
          </>
        ) : (
          <Button variant="green" onClick={start} disabled={busy !== null}>{busy === 'start' ? <><LoaderCircle className="is-spinning" size={16} /> Starting</> : <><CreditCard size={16} /> Start demo payment</>}</Button>
        )}
      </div>
      <div className="payment-security"><ShieldCheck size={14} /> Only the application server can confirm this payment</div>
    </aside>
  );
}
