import Link from 'next/link';
import { ArrowUpRight, CalendarDays, Ticket } from 'lucide-react';
import { AppPage, EmptyState } from '@/components/app-page';
import { Button } from '@/components/ui/button';
import { getServerApi } from '@/lib/server-api';

type Booking = {
  id?: string;
  _id?: string;
  bookingReference?: string;
  trainName?: string;
  journeyDate?: string;
  fromStationName?: string;
  toStationName?: string;
  status?: string;
  paymentStatus?: string;
};

export default async function MyBookingsPage() {
  const result = await getServerApi<Booking[] | { bookings?: Booking[] }>('bookings/my-bookings');
  const bookings = Array.isArray(result.data) ? result.data : result.data?.bookings ?? [];
  return (
    <AppPage eyebrow="YOUR RAILWAY" title="My bookings" description="Keep track of journey requests and confirmed booking information.">
      {result.status === 401 ? (
        <EmptyState title="Sign in to view your bookings" detail="Your booking details are private to your account." actionHref="/login?next=%2Fmy-bookings" actionLabel="Sign in" />
      ) : result.unavailable ? (
        <EmptyState unavailable title="Bookings are not available yet" detail="The booking service is not connected. Your account information remains unchanged." actionHref="/" actionLabel="Back to home" />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings yet" detail="When you make a booking request, its status and journey details will appear here." />
      ) : (
        <div className="booking-list">
          {bookings.map((booking, index) => {
            const bookingId = booking.id ?? booking._id ?? '';
            return (
              <article className="booking-card" key={bookingId || index}>
                <div className="booking-card-top"><span className="booking-ref"><Ticket size={15} />{booking.bookingReference || 'Booking request'}</span><span className={`status-pill status-${(booking.status || 'pending').toLowerCase()}`}>{booking.status || 'Pending'}</span></div>
                <h2>{booking.trainName || 'Train journey'}</h2>
                <p className="booking-route">{booking.fromStationName || 'Origin'} <span>→</span> {booking.toStationName || 'Destination'}</p>
                <div className="booking-card-bottom"><span><CalendarDays size={14} />{booking.journeyDate || 'Date not provided'}</span><span>Payment: {booking.paymentStatus || 'Not available'}</span><Button asChild variant="outline"><Link href={`/checkout/${encodeURIComponent(bookingId)}`}>View details <ArrowUpRight size={14} /></Link></Button></div>
              </article>
            );
          })}
        </div>
      )}
    </AppPage>
  );
}
