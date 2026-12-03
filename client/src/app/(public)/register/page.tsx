import type { Metadata } from 'next';
import { AuthShell } from '@/components/auth/auth-shell';
import { RegisterForm } from '@/features/auth/register-form';

export const metadata: Metadata = {
  title: 'Create an account — Railway',
  description: 'Create your Railway account to manage bookings, passengers, and every journey.',
};

export default function RegisterPage() {
  return (
    <AuthShell variant="signup">
      <RegisterForm />
    </AuthShell>
  );
}
