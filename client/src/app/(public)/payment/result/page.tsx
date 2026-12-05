import Link from 'next/link';
import { BadgeCheck, Clock3, ShieldCheck, XCircle } from 'lucide-react';
import { AppPage, EmptyState } from '@/components/app-page';
import { Button } from '@/components/ui/button';
import { getServerApi } from '@/lib/server-api';

type PaymentDetails = {
  payment?: {
    id?: string;
    booking?: string;
    status?: string;
    paymentReference?: string;
    amount?: number;
    currency?: string;
  };
  ticket?: { id?: string };
  ticketId?: string | null;
};

export default async function PaymentResultPage({ searchParams }: PageProps<'/payment/result'>) {
  const params = await searchParams;
  const bookingId = typeof params.bookingId === 'string' ? params.bookingId : '';
  const paymentId = typeof params.paymentId === 'string' ? params.paymentId : '';
  const result = paymentId ? await getServerApi<PaymentDetails>(`payments/${encodeURIComponent(paymentId)}`) : null;
  const payment = result?.data?.payment;
  const ticketId = result?.data?.ticketId ?? result?.data?.ticket?.id ?? null;
  const successful = payment?.status === 'SUCCESS';
  const failed = payment && ['FAILED', 'CANCELLED'].includes(payment.status ?? '');
  const targetBookingId = bookingId || (typeof payment?.booking === 'string' ? payment.booking : '');

  return (
    <AppPage eyebrow="PAYMENT STATUS" title="Payment status" description="Only the application server can verify a demo payment and issue a ticket.">
      {result?.status === 401 ? (
        <EmptyState title="Sign in to view this payment" detail="Payment and ticket details are private to your account." actionHref="/my-bookings" actionLabel="My bookings" />
      ) : (
        <section className="payment-result-card" aria-live="polite">
          <span className="app-empty-icon">{successful ? <BadgeCheck size={22} /> : failed ? <XCircle size={22} /> : <Clock3 size={22} />}</span>
          <h2>{successful ? 'Demo payment verified' : failed ? 'Demo payment was not completed' : paymentId ? 'Payment is pending verification' : 'No payment reference supplied'}</h2>
          <p>
            {successful
              ? 'The application confirms this demo payment. Open the application-issued ticket for seat details.'
              : failed
                ? 'This demo payment did not succeed. You can retry from the booking checkout while the seat hold remains active.'
                : paymentId
                  ? 'The payment has not been confirmed yet. A return redirect by itself cannot confirm a payment or a ticket.'
                  : 'Use the booking checkout to start or review a demo payment. This page does not confirm payments on its own.'}
          </p>
          {payment && (
            <div className="payment-result-facts">
              <span>Reference: <strong>{payment.paymentReference || payment.id || '—'}</strong></span>
              <span>Amount: <strong>{typeof payment.amount === 'number' ? `${payment.currency || 'BDT'} ${payment.amount.toLocaleString()}` : '—'}</strong></span>
              <span>Status: <strong>{payment.status || '—'}</strong></span>
            </div>
          )}
          <div className="payment-security"><ShieldCheck size={15} /> Demo only — no real money is transferred</div>
          <div className="detail-actions">
            <Button asChild variant="outline"><Link href="/my-bookings">My bookings</Link></Button>
            {successful && ticketId ? <Button asChild variant="green"><Link href={`/tickets/${encodeURIComponent(ticketId)}`}>Open ticket</Link></Button> : targetBookingId ? <Button asChild variant="green"><Link href={`/checkout/${encodeURIComponent(targetBookingId)}`}>View booking</Link></Button> : null}
          </div>
        </section>
      )}
    </AppPage>
  );
}
