import { AppPage, EmptyState } from '@/components/app-page';
import { ProfileUpdateForm } from '@/features/auth/profile-update-form';
import { getServerApi } from '@/lib/server-api';

type ProfileUser = { id: string; name: string; email: string; phone: string; role: string; image?: string | null };

export default async function ProfileUpdatePage() {
  const result = await getServerApi<{ user: ProfileUser }>('auth/me');

  return (
    <AppPage
      eyebrow="YOUR ACCOUNT"
      title="Update profile"
      description="Keep your contact details current for a smoother booking experience."
    >
      {result.status === 401 ? (
        <EmptyState
          title="Sign in to update your profile"
          detail="Your account details are private. Sign in to make changes."
          actionHref="/login?next=%2Fprofile%2Fupdate"
          actionLabel="Sign in"
        />
      ) : result.unavailable ? (
        <EmptyState
          unavailable
          title="Profile service is unavailable"
          detail="Your profile could not be loaded. Please try again later."
          actionHref="/profile"
          actionLabel="Back to profile"
        />
      ) : result.data?.user ? (
        <ProfileUpdateForm user={result.data.user} />
      ) : (
        <EmptyState
          unavailable
          title="Profile could not be loaded"
          detail="Your account details were not returned by the profile service."
          actionHref="/profile"
          actionLabel="Back to profile"
        />
      )}
    </AppPage>
  );
}
