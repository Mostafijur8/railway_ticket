import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CalendarDays, Clock3, TrainFront } from 'lucide-react';
import { AppPage, EmptyState } from '@/components/app-page';
import { Button } from '@/components/ui/button';

type TrainResult = {
  trainId: string;
  trainName: string;
  trainNumber?: string;
  departureTime?: string;
  arrivalTime?: string;
  duration?: string;
  availableClasses?: string[];
};

type SearchResult = { success?: boolean; data?: TrainResult[] };
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function searchTrains(query: URLSearchParams): Promise<{ trains: TrainResult[]; unavailable: boolean }> {
  const baseUrl = (process.env.RAILWAY_API_URL ?? 'http://localhost:5000/api/v1').replace(/\/$/, '');
  try {
    const response = await fetch(`${baseUrl}/railway/trains/search?${query}`, { cache: 'no-store' });
    if (!response.ok) return { trains: [], unavailable: response.status >= 500 || response.status === 404 };
    const result = await response.json() as SearchResult;
    return { trains: Array.isArray(result.data) ? result.data : [], unavailable: false };
  } catch {
    return { trains: [], unavailable: true };
  }
}

export default async function TrainsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const fromStation = first(params.fromStation);
  const toStation = first(params.toStation);
  const fromName = first(params.fromName) || fromStation;
  const toName = first(params.toName) || toStation;
  const journeyDate = first(params.journeyDate);
  const passengerCount = first(params.passengers) || '1';
  const validQuery = Boolean(fromStation && toStation && journeyDate && fromStation !== toStation);
  const query = new URLSearchParams({ fromStation, toStation, journeyDate });
  const { trains, unavailable } = validQuery ? await searchTrains(query) : { trains: [], unavailable: false };

  return (
    <AppPage eyebrow="YOUR JOURNEY" title="Train search" description="Review available services for the journey you selected.">
      <section className="journey-summary" aria-label="Search details">
        <div className="journey-stations"><span>{fromName || 'Choose a start'}</span><ArrowRight size={16} /><span>{toName || 'Choose a destination'}</span></div>
        <div className="journey-meta"><span><CalendarDays size={15} />{journeyDate || 'Date not selected'}</span><span><TrainFront size={15} />{passengerCount} {passengerCount === '1' ? 'passenger' : 'passengers'}</span></div>
        <Button asChild variant="outline"><Link href="/#search">Edit search</Link></Button>
      </section>

      {!validQuery ? (
        <EmptyState title="Complete your journey details" detail="Choose two different stations and a travel date to start a search." />
      ) : trains.length === 0 ? (
        <EmptyState
          unavailable={unavailable}
          title={unavailable ? 'Train search is not connected yet' : 'No trains found'}
          detail={unavailable
            ? 'The train schedule service is currently unavailable. No schedule or fare has been assumed.'
            : 'There are no services for these search details. Try another date or route.'}
          actionHref="/#search"
          actionLabel="Change search"
        />
      ) : (
        <div className="train-results" aria-label="Train results">
          <p className="result-count">{trains.length} {trains.length === 1 ? 'service' : 'services'} found</p>
          {trains.map((train) => (
            <article className="train-result-card" key={train.trainId}>
              <div className="train-result-brand"><span><TrainFront size={19} /></span><div><strong>{train.trainName}</strong><small>{train.trainNumber ? `Train ${train.trainNumber}` : 'Train service'}</small></div></div>
              <div className="train-time"><strong>{train.departureTime || '—'}</strong><small>{fromName}</small></div>
              <div className="train-duration"><span /><small>{train.duration || <Clock3 size={14} />}</small><span /></div>
              <div className="train-time"><strong>{train.arrivalTime || '—'}</strong><small>{toName}</small></div>
              <div className="train-result-action"><Button asChild variant="green"><Link href={`/trains/${encodeURIComponent(train.trainId)}?${new URLSearchParams({ journeyDate, fromStation, toStation, fromName, toName })}`}>View details <ArrowUpRight size={15} /></Link></Button></div>
              {train.availableClasses?.length ? <p className="train-classes">Classes: {train.availableClasses.join(', ')}</p> : null}
            </article>
          ))}
        </div>
      )}
    </AppPage>
  );
}

function first(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value.trim() : '';
}
