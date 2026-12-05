import Link from 'next/link';
import { Clock3, ShieldCheck } from 'lucide-react';
import { AppPage } from '@/components/app-page';
import { Button } from '@/components/ui/button';

export default async function PaymentResultPage({ searchParams }: PageProps<'/payment/result'>) {
  const params = await searchParams;
  const bookingId = typeof params.bookingId === 'string' ? params.bookingId : '';
  return (
    <AppPage eyebrow="PAYMENT STATUS" title="Checking your payment" description="A return redirect by itself cannot confirm a payment or a ticket.">
      <section className="payment-result-card" aria-live="polite">
        <span className="app-empty-icon"><Clock3 size={22} /></span>
        <h2>Verification is pending</h2>
        <p>The payment service must verify the transaction before the booking status can change. Do not treat this page as a payment receipt.</p>
        <div className="payment-security"><ShieldCheck size={15} /> Only verified server status can confirm payment</div>
        <div className="detail-actions"><Button asChild variant="outline"><Link href="/my-bookings">My bookings</Link></Button>{bookingId && <Button asChild variant="green"><Link href={`/checkout/${encodeURIComponent(bookingId)}`}>View booking</Link></Button>}</div>
      </section>
    </AppPage>
  );
}
