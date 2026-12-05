'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle, Plus, Trash2, UsersRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type SavedPassenger = { id?: string; _id?: string; name: string; age?: number; gender?: string };

export function SavedPassengersManager({ initialPassengers }: { initialPassengers: SavedPassenger[] }) {
  const router = useRouter();
  const [passengers, setPassengers] = useState(initialPassengers);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('OTHER');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function addPassenger(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!name.trim() || age === '') {
      setError('Enter a passenger name and age.');
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/railway/passengers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), age: Number(age), gender }),
      });
      const result = await response.json() as { data?: SavedPassenger; error?: { message?: string } };
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent('/profile/passengers')}`);
        return;
      }
      if (!response.ok || !result.data) throw new Error(result.error?.message || 'The passenger could not be saved.');
      setPassengers((current) => [result.data as SavedPassenger, ...current]);
      setName('');
      setAge('');
      setGender('OTHER');
      setMessage('Saved passenger added.');
    } catch (addError) {
      setError(addError instanceof Error ? addError.message : 'The passenger service is unavailable.');
    } finally {
      setBusy(false);
    }
  }

  async function removePassenger(id: string) {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const response = await fetch(`/api/railway/passengers/${encodeURIComponent(id)}`, { method: 'DELETE' });
      const result = await response.json() as { error?: { message?: string } };
      if (!response.ok) throw new Error(result.error?.message || 'The passenger could not be removed.');
      setPassengers((current) => current.filter((passenger) => String(passenger.id ?? passenger._id) !== id));
      setMessage('Saved passenger removed.');
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : 'The passenger service is unavailable.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="saved-passengers-layout">
      <form className="passenger-form-card saved-passenger-form" onSubmit={addPassenger}>
        <span className="section-kicker">ADD PASSENGER</span>
        <h2>Save a passenger</h2>
        <p>Saved details can be added to future bookings. They do not reserve a seat.</p>
        <label>Name<Input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" /></label>
        <div className="passenger-field-row">
          <label>Age<Input required type="number" min="0" max="120" value={age} onChange={(event) => setAge(event.target.value)} /></label>
          <label>Gender
            <select className="native-select" value={gender} onChange={(event) => setGender(event.target.value)}>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
        </div>
        {error && <p className="app-form-error" role="alert">{error}</p>}
        {message && <p className="app-form-success" role="status">{message}</p>}
        <Button variant="green" type="submit" disabled={busy}>{busy ? <><LoaderCircle className="is-spinning" size={15} /> Saving</> : <><Plus size={15} /> Save passenger</>}</Button>
      </form>

      <section className="saved-passenger-panel">
        <span className="section-kicker">SAVED PASSENGERS</span>
        <h2>{passengers.length} passenger{passengers.length === 1 ? '' : 's'}</h2>
        {passengers.length === 0 ? (
          <div className="saved-passenger-empty"><UsersRound size={20} /><p>No saved passengers yet. Add one using the form.</p></div>
        ) : (
          <div className="saved-passenger-list">
            {passengers.map((passenger, index) => (
              <article className="saved-passenger-card" key={passenger.id ?? passenger._id ?? index}>
                <span><UsersRound size={18} /></span>
                <div><strong>{passenger.name}</strong><small>{[passenger.age !== undefined && `Age ${passenger.age}`, formatLabel(passenger.gender)].filter(Boolean).join(' · ') || 'Passenger details'}</small></div>
                <Button variant="outline" onClick={() => removePassenger(String(passenger.id ?? passenger._id))} disabled={busy} aria-label={`Remove ${passenger.name}`}><Trash2 size={14} /></Button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function formatLabel(value: string | undefined): string {
  if (!value) return '';
  return value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}
