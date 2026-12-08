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
    provider?: string;
    mode?: string;
  };
  ticket?: { id?: string };
  ticketId?: string | null;
};

export default async function PaymentResultPage({ searchParams }: PageProps<'/payment/result'>) {
  const params = await searchParams;
  const bookingId = typeof params.bookingId === 'string' ? params.bookingId : '';
  const paymentId = typeof params.paymentId === 'string' ? params.paymentId : '';
  const outcome = typeof params.outcome === 'string' ? params.outcome : '';
  const result = paymentId ? await getServerApi<PaymentDetails>(`payments/${encodeURIComponent(paymentId)}`) : null;
  const payment = result?.data?.payment;
  const ticketId = result?.data?.ticketId ?? result?.data?.ticket?.id ?? null;
  const successful = payment?.status === 'SUCCESS';
  const failed = payment && ['FAILED', 'CANCELLED'].includes(payment.status ?? '');
  const needsReview = payment?.status === 'RECONCILIATION_REQUIRED' || outcome === 'review';
  const targetBookingId = bookingId || (typeof payment?.booking === 'string' ? payment.booking : '');
  const successTitle = payment?.provider === 'SSLCOMMERZ'
    ? payment.mode === 'SANDBOX' ? 'SSLCommerz sandbox payment verified' : 'SSLCommerz payment verified'
    : 'Demo payment verified';
  const securityMessage = payment?.provider !== 'SSLCOMMERZ'
    ? 'Demo only — no real money is transferred'
    : payment.mode === 'SANDBOX'
      ? 'Sandbox transaction — no real money is transferred'
      : 'Payment verified by SSLCommerz; this is an application-issued ticket';

  return (
    <AppPage eyebrow="PAYMENT STATUS" title="Payment status" description="Only the application server can verify a payment and issue a ticket.">
      {result?.status === 401 ? (
        <EmptyState title="Sign in to view this payment" detail="Payment and ticket details are private to your account." actionHref="/my-bookings" actionLabel="My bookings" />
      ) : (
        <section className="payment-result-card" aria-live="polite">
          <span className="app-empty-icon">{successful ? <BadgeCheck size={22} /> : failed ? <XCircle size={22} /> : <Clock3 size={22} />}</span>
          <h2>{successful ? successTitle : needsReview ? 'Payment needs review' : failed || outcome === 'failed' || outcome === 'cancelled' ? 'Payment was not completed' : paymentId ? 'Payment is pending verification' : 'No payment reference supplied'}</h2>
          <p>
            {successful
              ? 'The application confirms this payment. Open the application-issued ticket for seat details.'
              : needsReview
                ? 'The provider reported a payment that needs manual verification. No ticket has been issued yet.'
                : failed || outcome === 'failed' || outcome === 'cancelled'
                  ? 'This payment did not succeed. Return to the booking checkout to review the current booking status.'
                  : paymentId
                    ? 'The payment has not been confirmed yet. A return redirect by itself cannot confirm a payment or a ticket.'
                    : 'Use the booking checkout to start or review a payment. This page does not confirm payments on its own.'}
          </p>
          {payment && (
            <div className="payment-result-facts">
              <span>Reference: <strong>{payment.paymentReference || payment.id || '—'}</strong></span>
              <span>Amount: <strong>{typeof payment.amount === 'number' ? `${payment.currency || 'BDT'} ${payment.amount.toLocaleString()}` : '—'}</strong></span>
              <span>Status: <strong>{payment.status || '—'}</strong></span>
            </div>
          )}
          <div className="payment-security"><ShieldCheck size={15} /> {securityMessage}</div>
          <div className="detail-actions">
            <Button asChild variant="outline"><Link href="/my-bookings">My bookings</Link></Button>
            {successful && ticketId ? <Button asChild variant="green"><Link href={`/tickets/${encodeURIComponent(ticketId)}`}>Open ticket</Link></Button> : targetBookingId ? <Button asChild variant="green"><Link href={`/checkout/${encodeURIComponent(targetBookingId)}`}>View booking</Link></Button> : null}
          </div>
        </section>
      )}
    </AppPage>
  );
}
