import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/auth-shell';
import { ResetPasswordForm } from '@/features/auth/reset-password-form';

export const metadata: Metadata = {
  title: 'Choose a new password — Railway',
  description: 'Finish resetting your Railway account password with a one-time recovery link.',
  robots: { index: false, follow: false },
};

type ResetPasswordPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const params = await searchParams;
  const token = typeof params.token === 'string' ? params.token : '';
  const invalidLink = Boolean(params.error);

  return (
    <AuthShell>
      <ResetPasswordForm token={token} invalidLink={invalidLink} />
    </AuthShell>
  );
}
