'use client';

import { FormEvent, Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, LoaderCircle, Plus, Trash2, UserRound } from 'lucide-react';
import { AppPage } from '@/components/app-page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Passenger = { name: string; age: string };

export default function BookingPage() {
  return <Suspense fallback={<AppPage eyebrow="BOOK A JOURNEY" title="Passenger details" description="Loading your selected journey…"><div className="app-empty-state" aria-busy="true">Loading booking details…</div></AppPage>}><BookingForm /></Suspense>;
}

function BookingForm() {
  const params = useSearchParams();
  const router = useRouter();
  const trainId = params.get('trainId') || '';
  const fromStation = params.get('fromStation') || '';
  const toStation = params.get('toStation') || '';
  const fromName = params.get('fromName') || fromStation;
  const toName = params.get('toName') || toStation;
  const journeyDate = params.get('journeyDate') || '';
  const classCode = params.get('classCode') || '';
  const [passengers, setPassengers] = useState<Passenger[]>([{ name: '', age: '' }]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (passengers.some((passenger) => !passenger.name.trim() || !passenger.age)) {
      setError('Complete each passenger’s name and age.');
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch('/api/railway/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify({
          trainId,
          fromStation,
          toStation,
          journeyDate,
          classCode,
          passengers: passengers.map((passenger) => ({ ...passenger, age: Number(passenger.age) })),
        }),
      });
      const result = await response.json() as { data?: { bookingId?: string }; error?: { message?: string } };
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
        return;
      }
      if (!response.ok || !result.data?.bookingId) throw new Error(result.error?.message || 'We could not create this booking request.');
      router.push(`/checkout/${encodeURIComponent(result.data.bookingId)}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'The booking service is unavailable.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppPage eyebrow="BOOK A JOURNEY" title="Passenger details" description="Enter only the details needed to request this journey.">
      {!trainId || !fromStation || !toStation || !journeyDate ? (
        <section className="app-empty-state"><span className="app-empty-icon"><UserRound size={22} /></span><h2>Choose a train first</h2><p>Booking needs a selected train, route, and date from a verified search result.</p><Button asChild variant="green"><Link href="/">Search journeys</Link></Button></section>
      ) : (
        <div className="booking-flow-layout">
          <form className="passenger-form-card" onSubmit={submit}>
            <div className="booking-stepper" aria-label="Booking steps"><span className="is-current">1 <small>Passengers</small></span><i /><span>2 <small>Review</small></span><i /><span>3 <small>Payment</small></span></div>
            {passengers.map((passenger, index) => (
              <fieldset className="passenger-fields" key={index}>
                <legend>Passenger {index + 1}</legend>
                <label>Name<Input required autoComplete="name" value={passenger.name} onChange={(event) => updatePassenger(index, 'name', event.target.value)} /></label>
                <div className="passenger-field-row"><label>Age<Input required type="number" min="0" max="120" inputMode="numeric" value={passenger.age} onChange={(event) => updatePassenger(index, 'age', event.target.value)} /></label></div>
                {passengers.length > 1 && <button className="remove-passenger" type="button" onClick={() => setPassengers((current) => current.filter((_, passengerIndex) => passengerIndex !== index))}><Trash2 size={14} /> Remove passenger</button>}
              </fieldset>
            ))}
            <button className="add-passenger" type="button" onClick={() => setPassengers((current) => [...current, { name: '', age: '' }])}><Plus size={15} /> Add another passenger</button>
            {error && <p className="app-form-error" role="alert">{error}</p>}
            <Button className="booking-submit" variant="green" disabled={submitting} type="submit">{submitting ? <><LoaderCircle className="is-spinning" size={16} /> Sending request</> : <>Review booking <ArrowRight size={16} /></>}</Button>
          </form>
          <aside className="journey-side-card"><span className="section-kicker">JOURNEY SUMMARY</span><h2>{fromName} <span>→</span> {toName}</h2><p>{journeyDate}</p><dl><div><dt>Train</dt><dd>{trainId}</dd></div><div><dt>Class</dt><dd>{classCode || 'Choose after availability check'}</dd></div><div><dt>Fare</dt><dd>Shown after verified quote</dd></div></dl><p className="detail-note">This request does not confirm a seat or ticket. Availability and fare are checked by the booking service.</p></aside>
        </div>
      )}
    </AppPage>
  );

  function updatePassenger(index: number, field: keyof Passenger, value: string) {
    setPassengers((current) => current.map((passenger, passengerIndex) => passengerIndex === index ? { ...passenger, [field]: value } : passenger));
  }
}
