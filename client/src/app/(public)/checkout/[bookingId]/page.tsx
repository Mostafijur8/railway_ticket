import Link from 'next/link';
import { ArrowLeft, CreditCard, LockKeyhole, ReceiptText } from 'lucide-react';
import { AppPage, EmptyState } from '@/components/app-page';
import { Button } from '@/components/ui/button';
import { getServerApi } from '@/lib/server-api';

type CheckoutBooking = {
  bookingReference?: string;
  status?: string;
  paymentStatus?: string;
  totalAmount?: number;
  currency?: string;
  trainName?: string;
  journeyDate?: string;
  fromStationName?: string;
  toStationName?: string;
};

export default async function CheckoutPage({ params }: PageProps<'/checkout/[bookingId]'>) {
  const { bookingId } = await params;
  const result = await getServerApi<CheckoutBooking>(`bookings/${bookingId}`);
  return (
    <AppPage eyebrow="PAYMENT" title="Review your payment" description="Payment options appear only when a provider is configured for this service.">
      {result.status === 401 ? (
        <EmptyState title="Sign in to continue" detail="Booking and payment details are private to your account." actionHref={`/login?next=${encodeURIComponent(`/checkout/${bookingId}`)}`} actionLabel="Sign in" />
      ) : result.unavailable ? (
        <EmptyState unavailable title="Booking details are unavailable" detail="We could not load verified booking information. No payment has been started." actionHref="/my-bookings" actionLabel="My bookings" />
      ) : !result.data ? (
        <EmptyState title="Booking not found" detail="This booking reference could not be found for your account." actionHref="/my-bookings" actionLabel="My bookings" />
      ) : (
        <div className="checkout-layout">
          <section className="detail-card">
            <div className="detail-card-heading"><span className="detail-icon"><ReceiptText size={20} /></span><div><h2>{result.data.bookingReference || 'Booking review'}</h2><p>{result.data.status || 'Status unavailable'}</p></div></div>
            <div className="checkout-route"><strong>{result.data.fromStationName || 'Origin'} <span>→</span> {result.data.toStationName || 'Destination'}</strong><small>{result.data.trainName || 'Train information unavailable'} · {result.data.journeyDate || 'Date unavailable'}</small></div>
            <div className="checkout-total"><span>Total payable</span><strong>{typeof result.data.totalAmount === 'number' ? `${result.data.currency || 'BDT'} ${result.data.totalAmount.toLocaleString()}` : 'Awaiting verified fare'}</strong></div>
          </section>
          <aside className="payment-provider-card"><span className="detail-icon"><CreditCard size={20} /></span><h2>Payment provider unavailable</h2><p>No payment provider is currently enabled. This booking will not be marked paid or confirmed here.</p><div className="payment-security"><LockKeyhole size={14} /> Payment credentials stay with the provider</div><Button asChild variant="outline"><Link href="/my-bookings"><ArrowLeft size={15} /> Return to bookings</Link></Button></aside>
        </div>
      )}
    </AppPage>
  );
}
