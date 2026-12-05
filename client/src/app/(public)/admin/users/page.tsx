import { AdminUsers } from '@/components/admin-users';
import { getServerApi } from '@/lib/server-api';

type UserRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  createdAt: string;
};

type CurrentUser = { user: { id: string; role: string } };

export default async function AdminUsersPage() {
  const [users, currentUser] = await Promise.all([
    getServerApi<UserRow[]>('admin/users'),
    getServerApi<CurrentUser>('auth/me'),
  ]);

  return (
    <AdminUsers
      initialRows={Array.isArray(users.data) ? users.data : []}
      initialStatus={users.status}
      initialUnavailable={users.unavailable}
      actorId={currentUser.data?.user?.id ?? ''}
      actorRole={currentUser.data?.user?.role ?? ''}
    />
  );
}
