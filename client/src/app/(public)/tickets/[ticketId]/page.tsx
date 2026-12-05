import Link from 'next/link';
import { ArrowLeft, CalendarDays, Clock3, CreditCard, MapPin, TicketCheck, Users } from 'lucide-react';
import { AppPage, EmptyState } from '@/components/app-page';
import { Button } from '@/components/ui/button';
import { PrintButton } from '@/components/print-button';
import { getServerApi } from '@/lib/server-api';

type TicketPassenger = {
  name: string;
  age?: number;
  gender?: string;
  seat?: string;
  seatNumber?: string;
  coachNumber?: string;
  class?: string;
};

type TicketDetails = {
  ticketReference?: string;
  bookingReference?: string;
  paymentReference?: string;
  status?: string;
  trainName?: string;
  trainNumber?: string;
  routeName?: string;
  journeyDate?: string;
  departureTime?: string;
  arrivalTime?: string;
  travelClass?: string;
  fromStationName?: string;
  toStationName?: string;
  passengers?: TicketPassenger[];
  totalAmount?: number;
  currency?: string;
  issuedAt?: string;
};

export default async function TicketPage({ params }: PageProps<'/tickets/[ticketId]'>) {
  const { ticketId } = await params;
  const result = await getServerApi<TicketDetails>(`tickets/${ticketId}`);
  const ticket = result.data;
  return (
    <AppPage eyebrow="JOURNEY DOCUMENT" title="Application ticket" description="Issued by this application from a verified booking and demo payment.">
      {result.status === 401 ? (
        <EmptyState title="Sign in to view this ticket" detail="Ticket information is private to the booking owner." actionHref={`/login?next=${encodeURIComponent(`/tickets/${ticketId}`)}`} actionLabel="Sign in" />
      ) : result.unavailable ? (
        <EmptyState unavailable title="Ticket service is unavailable" detail="We could not verify this ticket. No reference or confirmation has been generated." actionHref="/my-bookings" actionLabel="My bookings" />
      ) : !ticket ? (
        <EmptyState title="Ticket not found" detail="There is no confirmed ticket available for this reference." actionHref="/my-bookings" actionLabel="My bookings" />
      ) : (
        <article className="ticket-card">
          <div className="ticket-card-head">
            <span><TicketCheck size={21} /></span>
            <div><small>APPLICATION-ISSUED TICKET</small><h2>{ticket.ticketReference || 'Ticket reference unavailable'}</h2></div>
            <span className={`status-pill status-${(ticket.status || 'issued').toLowerCase()}`}>{ticket.status || 'ISSUED'}</span>
          </div>

          <div className="ticket-route">
            <strong>{ticket.fromStationName || 'Origin'} <i /> {ticket.toStationName || 'Destination'}</strong>
            <span><MapPin size={14} /> {ticket.trainName || 'Train information unavailable'}{ticket.trainNumber ? ` · Train ${ticket.trainNumber}` : ''}</span>
            <span><CalendarDays size={14} /> {ticket.journeyDate || 'Journey date unavailable'} · {ticket.departureTime || '—'} → {ticket.arrivalTime || '—'}</span>
          </div>

          <div className="ticket-meta-grid">
            <div><small>Booking</small><strong>{ticket.bookingReference || '—'}</strong></div>
            <div><small>Class</small><strong>{formatLabel(ticket.travelClass)}</strong></div>
            <div><small>Passengers</small><strong><Users size={14} />{ticket.passengers?.length ?? 0}</strong></div>
            <div><small>Issued</small><strong><Clock3 size={14} />{formatDateTime(ticket.issuedAt)}</strong></div>
          </div>

          <h3>Passengers and seats</h3>
          {ticket.passengers?.length ? (
            <ul className="ticket-passenger-list">
              {ticket.passengers.map((passenger, index) => (
                <li key={`${passenger.name}-${index}`}>
                  <span className="passenger-index">{index + 1}</span>
                  <span className="ticket-passenger-name"><strong>{passenger.name}</strong><small>{passenger.age ? `${passenger.age} years · ` : ''}{formatLabel(passenger.gender)}</small></span>
                  <span className="seat-chip">{passenger.coachNumber ? `Coach ${passenger.coachNumber} · ` : ''}Seat {passenger.seatNumber || passenger.seat || '—'}</span>
                  <span className="class-chip">{formatLabel(passenger.class || ticket.travelClass)}</span>
                </li>
              ))}
            </ul>
          ) : <p>Passenger information was not provided by the booking service.</p>}

          <div className="ticket-payment-row">
            <span><CreditCard size={15} /> Payment: {formatLabel(ticket.status === 'CANCELLED' ? 'Refunded' : 'Demo payment verified')}</span>
            <strong>{typeof ticket.totalAmount === 'number' ? `${ticket.currency || 'BDT'} ${ticket.totalAmount.toLocaleString()}` : 'Amount unavailable'}</strong>
          </div>

          <p className="ticket-disclaimer">This is an application-issued demo ticket, not an official Bangladesh Railway ticket. It is valid only for the booking recorded by this application. Demo payments involve no real money.</p>
          <div className="detail-actions"><Button asChild variant="outline"><Link href="/my-bookings"><ArrowLeft size={15} /> My bookings</Link></Button><PrintButton /></div>
        </article>
      )}
    </AppPage>
  );
}

function formatLabel(value: string | undefined): string {
  if (!value) return 'Not available';
  return value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDateTime(value: string | undefined): string {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' }).format(date);
}
