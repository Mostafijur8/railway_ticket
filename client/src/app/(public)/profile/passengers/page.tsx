import { AppPage, EmptyState } from '@/components/app-page';
import { SavedPassengersManager } from '@/components/saved-passengers-manager';
import { getServerApi } from '@/lib/server-api';

type SavedPassenger = { id?: string; _id?: string; name: string; age?: number; gender?: string };

export default async function SavedPassengersPage() {
  const result = await getServerApi<SavedPassenger[]>('passengers');
  return (
    <AppPage eyebrow="YOUR ACCOUNT" title="Saved passengers" description="Manage passenger details saved for future bookings. Saved details do not reserve seats.">
      {result.status === 401 ? (
        <EmptyState title="Sign in to view saved passengers" detail="Saved passenger details are private to your account." actionHref="/login?next=%2Fprofile%2Fpassengers" actionLabel="Sign in" />
      ) : result.unavailable ? (
        <EmptyState unavailable title="Passenger service is unavailable" detail="The saved passenger service is not connected." actionHref="/profile" actionLabel="Back to profile" />
      ) : (
        <SavedPassengersManager initialPassengers={result.data ?? []} />
      )}
      <p className="detail-note">Only information required for booking is stored. You can also enter passenger details for a single booking without saving them.</p>
    </AppPage>
  );
}
