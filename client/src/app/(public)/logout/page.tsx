import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/auth-shell';
import { LogoutPanel } from '@/features/auth/logout-panel';

export const metadata: Metadata = {
  title: 'Sign out — Railway',
  description: 'Securely end your Railway session on this device.',
  robots: { index: false, follow: false },
};

export default function LogoutPage() {
  return (
    <AuthShell variant="logout">
      <LogoutPanel />
    </AuthShell>
  );
}
