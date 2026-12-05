import Link from 'next/link';
import { ArrowLeft, TicketCheck } from 'lucide-react';
import { AppPage, EmptyState } from '@/components/app-page';
import { Button } from '@/components/ui/button';
import { PrintButton } from '@/components/print-button';
import { getServerApi } from '@/lib/server-api';

type TicketDetails = {
  ticketReference?: string;
  status?: string;
  trainName?: string;
  journeyDate?: string;
  fromStationName?: string;
  toStationName?: string;
  passengers?: Array<{ name: string; seat?: string }>;
};

export default async function TicketPage({ params }: PageProps<'/tickets/[ticketId]'>) {
  const { ticketId } = await params;
  const result = await getServerApi<TicketDetails>(`tickets/${ticketId}`);
  return (
    <AppPage eyebrow="JOURNEY DOCUMENT" title="Ticket details" description="Only ticket information confirmed by the booking service is displayed.">
      {result.status === 401 ? (
        <EmptyState title="Sign in to view this ticket" detail="Ticket information is private to the booking owner." actionHref={`/login?next=${encodeURIComponent(`/tickets/${ticketId}`)}`} actionLabel="Sign in" />
      ) : result.unavailable ? (
        <EmptyState unavailable title="Ticket service is unavailable" detail="We could not verify this ticket. No reference or confirmation has been generated." actionHref="/my-bookings" actionLabel="My bookings" />
      ) : !result.data ? (
        <EmptyState title="Ticket not found" detail="There is no confirmed ticket available for this reference." actionHref="/my-bookings" actionLabel="My bookings" />
      ) : (
        <article className="ticket-card">
          <div className="ticket-card-head"><span><TicketCheck size={21} /></span><div><small>CONFIRMED TICKET</small><h2>{result.data.ticketReference || 'Ticket reference unavailable'}</h2></div><span className="status-pill status-confirmed">{result.data.status || 'Confirmed'}</span></div>
          <div className="ticket-route"><strong>{result.data.fromStationName || 'Origin'} <i /> {result.data.toStationName || 'Destination'}</strong><span>{result.data.trainName || 'Train information unavailable'}</span><span>{result.data.journeyDate || 'Journey date unavailable'}</span></div>
          <h3>Passengers</h3>
          {result.data.passengers?.length ? <ul>{result.data.passengers.map((passenger, index) => <li key={`${passenger.name}-${index}`}><span>{passenger.name}</span><span>{passenger.seat || 'Seat not provided'}</span></li>)}</ul> : <p>Passenger information was not provided by the booking service.</p>}
          <p className="ticket-disclaimer">This application ticket is valid only as described by the confirmed booking service response.</p>
          <div className="detail-actions"><Button asChild variant="outline"><Link href="/my-bookings"><ArrowLeft size={15} /> My bookings</Link></Button><PrintButton /></div>
        </article>
      )}
    </AppPage>
  );
}
