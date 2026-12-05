import Link from 'next/link';
import { ArrowLeft, CalendarDays, TrainFront } from 'lucide-react';
import { AppPage, EmptyState } from '@/components/app-page';
import { Button } from '@/components/ui/button';

type TrainDetails = {
  trainId?: string;
  trainName?: string;
  trainNumber?: string;
  departureTime?: string;
  arrivalTime?: string;
  availableClasses?: string[];
};

export default async function TrainDetailsPage({
  params,
  searchParams,
}: PageProps<'/trains/[trainId]'>) {
  const [{ trainId }, query] = await Promise.all([params, searchParams]);
  const journeyDate = typeof query.journeyDate === 'string' ? query.journeyDate : '';
  const fromStation = typeof query.fromStation === 'string' ? query.fromStation : '';
  const toStation = typeof query.toStation === 'string' ? query.toStation : '';
  const fromName = typeof query.fromName === 'string' ? query.fromName : fromStation;
  const toName = typeof query.toName === 'string' ? query.toName : toStation;
  const baseUrl = (process.env.RAILWAY_API_URL ?? 'http://localhost:5000/api/v1').replace(/\/$/, '');
  let train: TrainDetails | null = null;
  let unavailable = false;

  try {
    const response = await fetch(`${baseUrl}/railway/trains/${encodeURIComponent(trainId)}`, { cache: 'no-store' });
    if (response.ok) {
      const result = await response.json() as { data?: TrainDetails };
      train = result.data ?? null;
    } else {
      unavailable = response.status >= 500 || response.status === 404;
    }
  } catch {
    unavailable = true;
  }

  return (
    <AppPage eyebrow="SERVICE DETAILS" title={train?.trainName || 'Train details'} description="Journey information is provided by the configured schedule service.">
      {train ? (
        <section className="detail-card">
          <div className="detail-card-heading"><span className="detail-icon"><TrainFront size={21} /></span><div><h2>{train.trainName}</h2><p>{train.trainNumber ? `Train ${train.trainNumber}` : 'Train service'}</p></div></div>
          <div className="detail-grid">
            <div><small>Route</small><strong>{fromName || 'Not provided'} → {toName || 'Not provided'}</strong></div>
            <div><small>Journey date</small><strong><CalendarDays size={15} />{journeyDate || 'Select a journey date'}</strong></div>
            <div><small>Departure</small><strong>{train.departureTime || 'Not provided'}</strong></div>
            <div><small>Arrival</small><strong>{train.arrivalTime || 'Not provided'}</strong></div>
            <div><small>Available classes</small><strong>{train.availableClasses?.length ? train.availableClasses.join(', ') : 'Not provided'}</strong></div>
          </div>
          <p className="detail-note">Seat availability and fare are shown only after the schedule service confirms them.</p>
          <div className="detail-actions"><Button asChild variant="outline"><Link href={`/trains?${new URLSearchParams({ journeyDate, fromStation, toStation, fromName, toName })}`}><ArrowLeft size={15} /> Back to results</Link></Button>{train.availableClasses?.length ? <div className="class-actions">{train.availableClasses.map((classCode) => <Button asChild variant="green" key={classCode}><Link href={`/booking?${new URLSearchParams({ trainId, journeyDate, fromStation, toStation, fromName, toName, classCode })}`}>Book {classCode}</Link></Button>)}</div> : <Button disabled>No classes available</Button>}</div>
        </section>
      ) : (
        <EmptyState unavailable={unavailable} title={unavailable ? 'Train details are unavailable' : 'Train service not found'} detail="We could not retrieve verified details for this service. Please return to search and try again." actionHref="/trains" actionLabel="Back to results" />
      )}
    </AppPage>
  );
}
