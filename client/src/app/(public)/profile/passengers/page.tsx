import { UsersRound } from 'lucide-react';
import { AppPage, EmptyState } from '@/components/app-page';
import { getServerApi } from '@/lib/server-api';

type SavedPassenger = { id?: string; _id?: string; name: string; age?: number; gender?: string };

export default async function SavedPassengersPage() {
  const result = await getServerApi<SavedPassenger[]>('passengers');
  return (
    <AppPage eyebrow="YOUR ACCOUNT" title="Saved passengers" description="Manage passenger details saved for your future booking requests.">
      {result.status === 401 ? (
        <EmptyState title="Sign in to view saved passengers" detail="Saved passenger details are private to your account." actionHref="/login?next=%2Fprofile%2Fpassengers" actionLabel="Sign in" />
      ) : result.unavailable ? (
        <EmptyState unavailable title="Passenger service is unavailable" detail="The saved passenger service is not connected yet." actionHref="/profile" actionLabel="Back to profile" />
      ) : !result.data?.length ? (
        <EmptyState title="No saved passengers" detail="Passengers you save will appear here. You can also enter details for one booking without saving them." actionHref="/profile" actionLabel="Back to profile" />
      ) : (
        <div className="saved-passenger-list">{result.data.map((passenger, index) => <article className="saved-passenger-card" key={passenger.id ?? passenger._id ?? index}><span><UsersRound size={18} /></span><div><strong>{passenger.name}</strong><small>{[passenger.age && `Age ${passenger.age}`, passenger.gender].filter(Boolean).join(' · ') || 'Passenger details'}</small></div></article>)}</div>
      )}
      <p className="detail-note">Only information required by the configured booking service should be stored here.</p>
    </AppPage>
  );
}
