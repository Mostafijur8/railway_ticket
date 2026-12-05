import Link from 'next/link';
import { ArrowLeft, CalendarDays, Clock3, MapPin, TrainFront, Users, WalletCards } from 'lucide-react';
import { AppPage, EmptyState } from '@/components/app-page';
import { Button } from '@/components/ui/button';

type ClassOption = {
  class: string;
  baseFare: number;
  fare: number;
  availableSeats: number;
  coachCount: number;
  currency: string;
};

type TrainDetails = {
  scheduleId?: string;
  trainId?: string;
  trainName?: string;
  trainNumber?: string;
  trainType?: string;
  routeName?: string;
  routeCode?: string;
  departureTime?: string;
  arrivalTime?: string;
  departureDayOffset?: number;
  arrivalDayOffset?: number;
  duration?: string;
  distanceKm?: number;
  classes?: ClassOption[];
  availableClasses?: string[];
};

export default async function TrainDetailsPage({
  params,
  searchParams,
}: PageProps<'/trains/[trainId]'>) {
  const [{ trainId: scheduleId }, query] = await Promise.all([params, searchParams]);
  const journeyDate = typeof query.journeyDate === 'string' ? query.journeyDate : '';
  const fromStation = typeof query.fromStation === 'string' ? query.fromStation : '';
  const toStation = typeof query.toStation === 'string' ? query.toStation : '';
  const fromName = typeof query.fromName === 'string' ? query.fromName : fromStation;
  const toName = typeof query.toName === 'string' ? query.toName : toStation;
  const passengerCount = typeof query.passengers === 'string' ? query.passengers : '1';
  const baseUrl = (process.env.RAILWAY_API_URL ?? 'http://localhost:5000/api/v1').replace(/\/$/, '');
  let train: TrainDetails | null = null;
  let unavailable = false;

  if (fromStation && toStation && journeyDate) {
    try {
      const search = new URLSearchParams({ fromStation, toStation, journeyDate });
      const response = await fetch(`${baseUrl}/railway/schedules/${encodeURIComponent(scheduleId)}?${search}`, { cache: 'no-store' });
      if (response.ok) {
        const result = await response.json() as { data?: TrainDetails };
        train = result.data ?? null;
      } else {
        unavailable = response.status >= 500 || response.status === 404;
      }
    } catch {
      unavailable = true;
    }
  }

  return (
    <AppPage eyebrow="SERVICE DETAILS" title={train?.trainName || 'Train details'} description="Seat availability and fares are read from the application-managed schedule and inventory.">
      {train ? (
        <section className="detail-card">
          <div className="detail-card-heading"><span className="detail-icon"><TrainFront size={21} /></span><div><h2>{train.trainName}</h2><p>{train.trainNumber ? `Train ${train.trainNumber}` : 'Train service'}{train.trainType ? ` · ${train.trainType}` : ''}{train.routeName ? ` · ${train.routeName}` : ''}</p></div></div>
          <div className="detail-grid">
            <div><small>Route</small><strong>{fromName || 'Not provided'} → {toName || 'Not provided'}</strong></div>
            <div><small>Journey date</small><strong><CalendarDays size={15} />{journeyDate || 'Select a journey date'}</strong></div>
            <div><small>Departure</small><strong>{train.departureTime || 'Not provided'}{train.departureDayOffset ? ` (+${train.departureDayOffset} day)` : ''}</strong></div>
            <div><small>Arrival</small><strong>{train.arrivalTime || 'Not provided'}{train.arrivalDayOffset ? ` (+${train.arrivalDayOffset} day)` : ''}</strong></div>
            <div><small>Duration</small><strong>{train.duration || 'Not provided'}</strong></div>
            <div><small>Distance</small><strong>{typeof train.distanceKm === 'number' ? `${train.distanceKm.toLocaleString()} km` : 'Not provided'}</strong></div>
            <div><small>Passengers</small><strong><Users size={15} />{passengerCount}</strong></div>
            <div><small>Route stops</small><strong><MapPin size={15} />{train.routeCode || 'Application route'}</strong></div>
          </div>

          <div className="class-choice">
            <span className="section-kicker">CHOOSE A CLASS</span>
            <h3>Seat availability for this segment</h3>
            {train.classes?.length ? (
              <div className="class-grid">
                {train.classes.map((entry) => {
                  const available = entry.availableSeats >= Number(passengerCount);
                  return (
                    <article className={`class-card${available ? '' : ' is-sold-out'}`} key={entry.class}>
                      <div className="class-card-head"><strong>{formatClass(entry.class)}</strong><span>Coach {entry.coachCount}</span></div>
                      <p><WalletCards size={15} /> BDT {entry.fare.toLocaleString()} <small>per passenger</small></p>
                      <p><Users size={15} /> {entry.availableSeats} seat{entry.availableSeats === 1 ? '' : 's'} available</p>
                      {available ? (
                        <Button asChild variant="green"><Link href={`/booking?${new URLSearchParams({ scheduleId, journeyDate, fromStation, toStation, fromName, toName, classCode: entry.class, passengers: passengerCount })}`}>Select {formatClass(entry.class)}</Link></Button>
                      ) : (
                        <Button disabled>{entry.availableSeats === 0 ? 'Sold out' : `Needs ${passengerCount} seats`}</Button>
                      )}
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="detail-note">No seat classes are configured for this service.</p>
            )}
          </div>

          <p className="detail-note"><Clock3 size={13} /> Fares are prorated from the configured route fare by the distance travelled. Seat holds last 15 minutes while payment is completed. This application issues its own tickets and is not an official Bangladesh Railway service.</p>
          <div className="detail-actions"><Button asChild variant="outline"><Link href={`/trains?${new URLSearchParams({ journeyDate, fromStation, toStation, fromName, toName, passengers: passengerCount })}`}><ArrowLeft size={15} /> Back to results</Link></Button></div>
        </section>
      ) : (
        <EmptyState unavailable={unavailable} title={unavailable ? 'Train details are unavailable' : 'Train service not found'} detail="We could not retrieve verified details for this service. Please return to search and try again." actionHref="/trains" actionLabel="Back to results" />
      )}
    </AppPage>
  );
}

function formatClass(value: string): string {
  return value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}
