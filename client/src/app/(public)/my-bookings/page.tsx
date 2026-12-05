import Link from 'next/link';
import { ArrowUpRight, CalendarDays, CreditCard, Ticket, TicketCheck, Users } from 'lucide-react';
import { AppPage, EmptyState } from '@/components/app-page';
import { Button } from '@/components/ui/button';
import { CancelBookingButton } from '@/components/cancel-booking-button';
import { getServerApi } from '@/lib/server-api';

type Booking = {
  id?: string;
  _id?: string;
  bookingReference?: string;
  trainName?: string;
  trainNumber?: string;
  journeyDate?: string;
  departureTime?: string;
  fromStationName?: string;
  toStationName?: string;
  travelClass?: string;
  passengerCount?: number;
  totalAmount?: number;
  currency?: string;
  status?: string;
  paymentStatus?: string;
  ticketId?: string | null;
};
type BookingList = { bookings?: Booking[] } | Booking[];

export default async function MyBookingsPage() {
  const result = await getServerApi<BookingList>('bookings/my-bookings');
  const bookings = Array.isArray(result.data) ? result.data : result.data?.bookings ?? [];
  return (
    <AppPage eyebrow="YOUR RAILWAY" title="My bookings" description="Track seat holds, confirmed tickets, and cancellations made through this application.">
      {result.status === 401 ? (
        <EmptyState title="Sign in to view your bookings" detail="Your booking details are private to your account." actionHref="/login?next=%2Fmy-bookings" actionLabel="Sign in" />
      ) : result.unavailable ? (
        <EmptyState unavailable title="Bookings are not available yet" detail="The booking service is not connected. Your account information remains unchanged." actionHref="/" actionLabel="Back to home" />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings yet" detail="When you make a booking, its seat hold, payment status, and ticket will appear here." actionHref="/#search" actionLabel="Find a train" />
      ) : (
        <>
          <div className="booking-list">
            {bookings.map((booking, index) => {
              const bookingId = booking.id ?? booking._id ?? '';
              const confirmed = booking.status === 'CONFIRMED';
              const pending = booking.status === 'PENDING';
              return (
                <article className="booking-card" key={bookingId || index}>
                  <div className="booking-card-top">
                    <span className="booking-ref"><Ticket size={15} />{booking.bookingReference || 'Booking request'}</span>
                    <span className={`status-pill status-${(booking.status || 'pending').toLowerCase()}`}>{formatLabel(booking.status)}</span>
                  </div>
                  <h2>{booking.trainName || 'Train journey'}</h2>
                  <p className="booking-route">{booking.fromStationName || 'Origin'} <span>→</span> {booking.toStationName || 'Destination'}</p>
                  <div className="booking-card-facts">
                    <span><CalendarDays size={14} />{booking.journeyDate || 'Date not provided'}{booking.departureTime ? ` · ${booking.departureTime}` : ''}</span>
                    <span><Users size={14} />{booking.passengerCount ?? 0} passenger{(booking.passengerCount ?? 0) === 1 ? '' : 's'} · {formatLabel(booking.travelClass)}</span>
                    <span><CreditCard size={14} />Payment: {formatLabel(booking.paymentStatus)}</span>
                    {typeof booking.totalAmount === 'number' && <span className="booking-amount">{booking.currency || 'BDT'} {booking.totalAmount.toLocaleString()}</span>}
                  </div>
                  <div className="booking-card-bottom">
                    <span className="booking-card-note">
                      {pending ? 'Seats are held temporarily. Complete the demo payment to confirm.' : confirmed ? 'This is an application-issued ticket, not an official railway ticket.' : 'Open the booking for more details.'}
                    </span>
                    <div className="booking-card-actions">
                      {confirmed && booking.ticketId && <Button asChild variant="green"><Link href={`/tickets/${encodeURIComponent(booking.ticketId)}`}><TicketCheck size={14} /> Ticket</Link></Button>}
                      {confirmed && <CancelBookingButton bookingId={bookingId} />}
                      <Button asChild variant="outline"><Link href={`/checkout/${encodeURIComponent(bookingId)}`}>{pending ? 'Pay / details' : 'View details'} <ArrowUpRight size={14} /></Link></Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="detail-note">Tickets shown here are issued by this application from its own booking records. They are not official Bangladesh Railway tickets.</p>
        </>
      )}
    </AppPage>
  );
}

function formatLabel(value: string | undefined): string {
  if (!value) return 'Not available';
  return value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}
