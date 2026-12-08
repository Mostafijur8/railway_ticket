import Link from 'next/link';
import { ArrowLeft, CalendarDays, Clock3, CreditCard, LockKeyhole, ReceiptText, TicketCheck, Users } from 'lucide-react';
import { AppPage, EmptyState } from '@/components/app-page';
import { Button } from '@/components/ui/button';
import { CancelBookingButton } from '@/components/cancel-booking-button';
import { DemoPaymentPanel } from '@/components/demo-payment-panel';
import { getServerApi } from '@/lib/server-api';

type JourneyPassenger = {
  name: string;
  age: number;
  gender?: string;
  seatNumber?: string;
  coachNumber?: string;
  class?: string;
};

type PaymentRecord = {
  id?: string;
  paymentReference?: string;
  status?: string;
  amount?: number;
  currency?: string;
  provider?: string;
  mode?: string;
  createdAt?: string;
};
type PaymentProviderConfig = { provider: 'DEMO' | 'SSLCOMMERZ'; mode: 'DEMO' | 'SANDBOX' | 'LIVE' };

type CancellationRecord = {
  cancellationReference?: string;
  status?: string;
  refundAmount?: number;
  reason?: string;
};

type CheckoutBooking = {
  id?: string;
  bookingReference?: string;
  status?: string;
  paymentStatus?: string;
  totalAmount?: number;
  currency?: string;
  trainName?: string;
  trainNumber?: string;
  journeyDate?: string;
  fromStationName?: string;
  toStationName?: string;
  departureTime?: string;
  arrivalTime?: string;
  travelClass?: string;
  passengerCount?: number;
  passengers?: JourneyPassenger[];
  expiresAt?: string;
  payments?: PaymentRecord[];
  ticketId?: string | null;
  ticket?: { id?: string; ticketReference?: string; status?: string };
  cancellation?: CancellationRecord | null;
};

export default async function CheckoutPage({ params }: PageProps<'/checkout/[bookingId]'>) {
  const { bookingId } = await params;
  const [result, providerResult] = await Promise.all([
    getServerApi<CheckoutBooking>(`bookings/${bookingId}`),
    getServerApi<PaymentProviderConfig>('payments/config'),
  ]);
  const booking = result.data;
  const pendingPayment = booking?.payments?.find((payment) =>
    ['INITIATED', 'PENDING', 'PROCESSING'].includes(payment.status ?? ''),
  );
  const hasSslCommerzPayment = booking?.payments?.some((payment) => payment.provider === 'SSLCOMMERZ') ?? false;
  const ticketId = booking?.ticketId ?? booking?.ticket?.id ?? null;

  return (
    <AppPage eyebrow="BOOKING CHECKOUT" title="Review and pay" description="Your seats are held temporarily while you complete the configured payment.">
      {result.status === 401 ? (
        <EmptyState title="Sign in to continue" detail="Booking and payment details are private to your account." actionHref={`/login?next=${encodeURIComponent(`/checkout/${bookingId}`)}`} actionLabel="Sign in" />
      ) : result.unavailable ? (
        <EmptyState unavailable title="Booking details are unavailable" detail="We could not load verified booking information. No payment has been started." actionHref="/my-bookings" actionLabel="My bookings" />
      ) : !booking ? (
        <EmptyState title="Booking not found" detail="This booking reference could not be found for your account." actionHref="/my-bookings" actionLabel="My bookings" />
      ) : (
        <div className="checkout-layout">
          <section className="detail-card">
            <div className="detail-card-heading">
              <span className="detail-icon"><ReceiptText size={20} /></span>
              <div><h2>{booking.bookingReference || 'Booking review'}</h2><p>{booking.trainName || 'Train information unavailable'}{booking.trainNumber ? ` · Train ${booking.trainNumber}` : ''}</p></div>
              <span className={`status-pill status-${(booking.status || 'pending').toLowerCase()}`}>{booking.status || 'PENDING'}</span>
            </div>

            <div className="checkout-route">
              <strong>{booking.fromStationName || 'Origin'} <span>→</span> {booking.toStationName || 'Destination'}</strong>
              <small><CalendarDays size={14} /> {booking.journeyDate || 'Date unavailable'} · {booking.departureTime || '—'} → {booking.arrivalTime || '—'} · {formatClass(booking.travelClass)}</small>
            </div>

            <div className="checkout-facts">
              <div><small>Passengers</small><strong><Users size={14} />{booking.passengerCount ?? booking.passengers?.length ?? 0}</strong></div>
              <div><small>Payment status</small><strong>{formatLabel(booking.paymentStatus)}</strong></div>
              {booking.status === 'PENDING' && booking.expiresAt && <div><small>Seat hold expires</small><strong><Clock3 size={14} />{formatDateTime(booking.expiresAt)}</strong></div>}
            </div>

            <h3 className="checkout-section-title">Passengers and seats</h3>
            {booking.passengers?.length ? (
              <div className="checkout-passenger-list">
                {booking.passengers.map((passenger, index) => (
                  <article key={`${passenger.name}-${index}`}>
                    <span className="passenger-index">{index + 1}</span>
                    <div><strong>{passenger.name}</strong><small>{passenger.age} years · {formatLabel(passenger.gender)}</small></div>
                    <span className="seat-chip">{passenger.coachNumber ? `Coach ${passenger.coachNumber} · ` : ''}Seat {passenger.seatNumber || '—'}</span>
                    <span className="class-chip">{formatClass(passenger.class || booking.travelClass)}</span>
                  </article>
                ))}
              </div>
            ) : <p className="detail-note">Passenger details were not returned for this booking.</p>}

            <div className="checkout-total"><span>Total payable</span><strong>{typeof booking.totalAmount === 'number' ? `${booking.currency || 'BDT'} ${booking.totalAmount.toLocaleString()}` : 'Awaiting verified fare'}</strong></div>

            {booking.payments?.length ? (
              <div className="payment-history">
                <h3 className="checkout-section-title">Payment attempts</h3>
                {booking.payments.map((payment, index) => (
                  <div className="payment-history-row" key={payment.id ?? index}>
                    <span><CreditCard size={14} />{payment.paymentReference || 'Payment'}</span>
                    <span>{payment.amount === undefined ? '—' : `${payment.currency || 'BDT'} ${payment.amount.toLocaleString()}`}</span>
                    <span className={`status-pill status-${(payment.status || 'pending').toLowerCase()}`}>{payment.status || 'PENDING'}</span>
                  </div>
                ))}
              </div>
            ) : null}

            {booking.cancellation && (
              <div className="cancellation-summary">
                <h3 className="checkout-section-title">Cancellation</h3>
                <p>{booking.cancellation.cancellationReference || 'Cancellation recorded'} · {formatLabel(booking.cancellation.status)}</p>
                <p>Refund: {typeof booking.cancellation.refundAmount === 'number' ? `${booking.currency || 'BDT'} ${booking.cancellation.refundAmount.toLocaleString()}` : 'Not available'}</p>
                <small>Refund availability depends on the payment provider and its configured refund process.</small>
              </div>
            )}

            <p className="detail-note"><LockKeyhole size={13} /> This application manages its own bookings and issues its own tickets. It is not an official Bangladesh Railway ticketing system.</p>
          </section>

          <div className="checkout-side">
            {booking.paymentStatus === 'RECONCILIATION_REQUIRED' ? (
              <aside className="payment-provider-card">
                <span className="detail-icon"><CreditCard size={20} /></span>
                <span className="section-kicker">PAYMENT REVIEW</span>
                <h2>Payment needs manual review</h2>
                <p>Do not retry or pay again until support has reconciled the provider transaction.</p>
              </aside>
            ) : booking.status === 'CONFIRMED' ? (
              <aside className="payment-provider-card">
                <span className="detail-icon"><TicketCheck size={20} /></span>
                <span className="section-kicker">PAYMENT VERIFIED</span>
                <h2>Your ticket has been issued</h2>
                <p>This booking is confirmed. Open the application ticket for passenger and seat details.</p>
                <div className="payment-security"><LockKeyhole size={14} /> Application-issued ticket</div>
                {ticketId ? <Button asChild variant="green"><Link href={`/tickets/${encodeURIComponent(ticketId)}`}>Open ticket</Link></Button> : null}
                {hasSslCommerzPayment
                  ? <p className="detail-note">In-app cancellation is unavailable for SSLCommerz payments because provider refunds are not configured.</p>
                  : <CancelBookingButton bookingId={bookingId} />}
              </aside>
            ) : providerResult.data ? (
              <DemoPaymentPanel
                bookingId={bookingId}
                status={booking.status || 'PENDING'}
                amount={booking.totalAmount ?? 0}
                currency={booking.currency || 'BDT'}
                paymentId={providerResult.data?.provider === 'DEMO' ? pendingPayment?.id ?? null : null}
                ticketId={ticketId}
                provider={providerResult.data?.provider}
                mode={providerResult.data?.mode}
              />
            ) : (
              <aside className="payment-provider-card">
                <span className="detail-icon"><CreditCard size={20} /></span>
                <span className="section-kicker">PAYMENT UNAVAILABLE</span>
                <h2>Payment options are unavailable</h2>
                <p>No payment has been started. Please try again later or contact support.</p>
              </aside>
            )}
            <Button asChild variant="outline"><Link href="/my-bookings"><ArrowLeft size={15} /> My bookings</Link></Button>
          </div>
        </div>
      )}
    </AppPage>
  );
}

function formatLabel(value: string | undefined): string {
  if (!value) return 'Not available';
  return value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatClass(value: string | undefined): string {
  if (!value) return 'Class unavailable';
  return formatLabel(value);
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Dhaka',
  }).format(date);
}
