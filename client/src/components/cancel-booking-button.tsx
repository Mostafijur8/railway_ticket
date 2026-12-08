'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/toast-provider';

export function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const [error, setError] = useState('');

  async function cancel() {
    const confirmed = window.confirm(
      'Cancel this confirmed booking? The seats will be released. Demo payments are refunded in full immediately.',
    );
    if (!confirmed) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/railway/cancellations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, reason: 'Passenger cancellation' }),
      });
      const result = await response.json() as { error?: { message?: string } };
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent('/my-bookings')}`);
        return;
      }
      if (!response.ok) throw new Error(result.error?.message || 'The booking could not be cancelled.');
      toast('success', 'Booking cancelled. Seats were released and your payment was refunded.');
      startTransition(() => router.refresh());
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : 'The cancellation service is unavailable.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="cancel-booking-action">
      <Button variant="outline" onClick={cancel} disabled={busy || refreshing}>
        {busy || refreshing ? <><LoaderCircle className="is-spinning" size={14} /> Cancelling</> : <><XCircle size={14} /> Cancel booking</>}
      </Button>
      {error && <small className="inline-error" role="alert">{error}</small>}
    </span>
  );
}
