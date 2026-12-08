'use client';

import { FormEvent, Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, LoaderCircle, Plus, Trash2, UserRound, Users } from 'lucide-react';
import { AppPage } from '@/components/app-page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Gender = 'MALE' | 'FEMALE' | 'OTHER';
type Passenger = { name: string; age: string; gender: Gender };
type SavedPassenger = { id?: string; _id?: string; name: string; age?: number; gender?: string };
type Quote = { class: string; fare: number; availableSeats: number; currency: string };

const MAX_PASSENGERS = 6;

export default function BookingPage() {
  return <Suspense fallback={<AppPage eyebrow="BOOK A JOURNEY" title="Passenger details" description="Loading your selected journey…"><div className="app-empty-state" aria-busy="true">Loading booking details…</div></AppPage>}><BookingForm /></Suspense>;
}

function BookingForm() {
  const params = useSearchParams();
  const router = useRouter();
  const scheduleId = params.get('scheduleId') || '';
  const fromStation = params.get('fromStation') || '';
  const toStation = params.get('toStation') || '';
  const fromName = params.get('fromName') || fromStation;
  const toName = params.get('toName') || toStation;
  const journeyDate = params.get('journeyDate') || '';
  const classCode = params.get('classCode') || '';
  const passengerCount = Math.min(MAX_PASSENGERS, Math.max(1, Number(params.get('passengers') || '1') || 1));
  const [passengers, setPassengers] = useState<Passenger[]>(() =>
    Array.from({ length: passengerCount }, () => ({ name: '', age: '', gender: 'OTHER' as Gender })),
  );
  const [savedPassengers, setSavedPassengers] = useState<SavedPassenger[]>([]);
  const [savedChoice, setSavedChoice] = useState('');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteFailed, setQuoteFailed] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/railway/passengers', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((result: { data?: SavedPassenger[] } | null) => {
        if (Array.isArray(result?.data)) setSavedPassengers(result.data);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!scheduleId || !fromStation || !toStation || !journeyDate) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ scheduleId, fromStation, toStation, journeyDate });
    fetch(`/api/railway/railway/schedules/${encodeURIComponent(scheduleId)}?${query}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((result: { data?: { classes?: Quote[] } } | null) => {
        const selected = result?.data?.classes?.find((entry) => entry.class === classCode);
        if (selected) setQuote(selected);
        else setQuoteFailed(true);
      })
      .catch(() => {
        if (!controller.signal.aborted) setQuoteFailed(true);
      });
    return () => controller.abort();
  }, [scheduleId, fromStation, toStation, journeyDate, classCode]);

  const totalFare = useMemo(
    () => (quote ? quote.fare * passengers.length : null),
    [quote, passengers.length],
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!scheduleId || !classCode) {
      setError('Choose a train and class before entering passenger details.');
      return;
    }
    if (passengers.some((passenger) => !passenger.name.trim() || passenger.age === '')) {
      setError('Complete each passenger’s name and age.');
      return;
    }
    if (passengers.some((passenger) => Number(passenger.age) < 0 || Number(passenger.age) > 120)) {
      setError('Each passenger age must be between 0 and 120.');
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch('/api/railway/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify({
          scheduleId,
          fromStation,
          toStation,
          journeyDate,
          classCode,
          passengers: passengers.map((passenger) => ({
            name: passenger.name.trim(),
            age: Number(passenger.age),
            gender: passenger.gender,
          })),
        }),
      });
      const result = await response.json() as {
        data?: { bookingId?: string; id?: string };
        error?: { code?: string; message?: string; issues?: Array<{ message?: string }> };
      };
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
        return;
      }
      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('This account cannot create bookings. Sign in with an active Passenger, Admin, or Super Admin account.');
        }
        const issueMessage = result.error?.issues?.find((issue) => issue.message)?.message;
        throw new Error(issueMessage || result.error?.message || 'We could not create this booking request.');
      }
      const bookingId = result.data?.bookingId || result.data?.id;
      if (!bookingId) throw new Error('The booking service did not return a booking reference.');
      router.push(`/checkout/${encodeURIComponent(bookingId)}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'The booking service is unavailable.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppPage eyebrow="BOOK A JOURNEY" title="Passenger details" description="Seats are held for 15 minutes while you complete the demo payment.">
      {!scheduleId || !fromStation || !toStation || !journeyDate || !classCode ? (
        <section className="app-empty-state"><span className="app-empty-icon"><UserRound size={22} /></span><h2>Choose a train first</h2><p>Booking needs a selected service, class, route, and date from a verified search result.</p><Button asChild variant="green"><Link href="/">Search journeys</Link></Button></section>
      ) : (
        <div className="booking-flow-layout">
          <form className="passenger-form-card" onSubmit={submit}>
            <div className="booking-stepper" aria-label="Booking steps"><span className="is-current">1 <small>Passengers</small></span><i /><span>2 <small>Seat hold</small></span><i /><span>3 <small>Demo payment</small></span></div>
            {savedPassengers.length > 0 && (
              <label className="saved-passenger-picker">Add a saved passenger
                <span>
                  <Users size={15} />
                  <select
                    value={savedChoice}
                    onChange={(event) => {
                      const value = event.target.value;
                      setSavedChoice('');
                      const saved = savedPassengers.find((entry) => String(entry.id ?? entry._id) === value);
                      if (!saved || passengers.length >= MAX_PASSENGERS) return;
                      setPassengers((current) => [...current, {
                        name: saved.name,
                        age: saved.age === undefined ? '' : String(saved.age),
                        gender: normalizeGender(saved.gender),
                      }]);
                    }}
                  >
                    <option value="">Choose a saved passenger</option>
                    {savedPassengers.map((saved) => (
                      <option key={saved.id ?? saved._id ?? saved.name} value={String(saved.id ?? saved._id)}>{saved.name}{saved.age ? ` · ${saved.age} years` : ''}</option>
                    ))}
                  </select>
                </span>
              </label>
            )}
            {passengers.map((passenger, index) => (
              <fieldset className="passenger-fields" key={index}>
                <legend>Passenger {index + 1}</legend>
                <label>Name<Input required autoComplete="name" value={passenger.name} onChange={(event) => updatePassenger(index, 'name', event.target.value)} /></label>
                <div className="passenger-field-row">
                  <label>Age<Input required type="number" min="0" max="120" inputMode="numeric" value={passenger.age} onChange={(event) => updatePassenger(index, 'age', event.target.value)} /></label>
                  <label>Gender
                    <select className="native-select" value={passenger.gender} onChange={(event) => updatePassenger(index, 'gender', event.target.value)}>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </label>
                </div>
                {passengers.length > 1 && <button className="remove-passenger" type="button" onClick={() => setPassengers((current) => current.filter((_, passengerIndex) => passengerIndex !== index))}><Trash2 size={14} /> Remove passenger</button>}
              </fieldset>
            ))}
            {passengers.length < MAX_PASSENGERS && <button className="add-passenger" type="button" onClick={() => setPassengers((current) => [...current, { name: '', age: '', gender: 'OTHER' }])}><Plus size={15} /> Add another passenger</button>}
            {quote && quote.availableSeats < passengers.length && <p className="app-form-error" role="alert">Only {quote.availableSeats} seat{quote.availableSeats === 1 ? ' is' : 's are'} currently available in {formatClass(classCode)}.</p>}
            {error && <p className="app-form-error" role="alert">{error}</p>}
            <Button className="booking-submit" variant="green" disabled={submitting} type="submit">{submitting ? <><LoaderCircle className="is-spinning" size={16} /> Holding seats</> : <>Hold seats and review <ArrowRight size={16} /></>}</Button>
          </form>
          <aside className="journey-side-card"><span className="section-kicker">JOURNEY SUMMARY</span><h2>{fromName} <span>→</span> {toName}</h2><p>{journeyDate}</p><dl><div><dt>Class</dt><dd>{formatClass(classCode)}</dd></div><div><dt>Passengers</dt><dd>{passengers.length}</dd></div><div><dt>Fare</dt><dd>{quote ? `BDT ${quote.fare.toLocaleString()} each` : quoteFailed ? 'Fare unavailable' : 'Checking fare…'}</dd></div><div><dt>Total</dt><dd>{typeof totalFare === 'number' ? `BDT ${totalFare.toLocaleString()}` : '—'}</dd></div><div><dt>Seats left</dt><dd>{quote ? quote.availableSeats : '—'}</dd></div></dl><p className="detail-note">Fare is prorated by the distance travelled on the configured route. Creating a booking places a temporary seat hold; it is not a confirmed ticket until demo payment is verified.</p></aside>
        </div>
      )}
    </AppPage>
  );

  function updatePassenger(index: number, field: keyof Passenger, value: string) {
    setPassengers((current) => current.map((passenger, passengerIndex) => passengerIndex === index ? { ...passenger, [field]: value } : passenger));
  }
}

function normalizeGender(value: string | undefined): Gender {
  return value === 'MALE' || value === 'FEMALE' ? value : 'OTHER';
}

function formatClass(value: string): string {
  return value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}
