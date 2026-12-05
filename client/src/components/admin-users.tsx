'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CircleAlert, LockKeyhole, Search } from 'lucide-react';
import { AdminHeading, AdminShell } from '@/components/admin-shell';

type UserRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  createdAt: string;
};

type AdminUsersProps = {
  initialRows: UserRow[];
  initialStatus: number;
  initialUnavailable: boolean;
  actorId: string;
  actorRole: string;
};

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Dhaka',
});

export function AdminUsers({ initialRows, initialStatus, initialUnavailable, actorId, actorRole }: AdminUsersProps) {
  const [rows, setRows] = useState<UserRow[]>(initialRows);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pendingId, setPendingId] = useState('');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter((row) =>
      [row.name, row.email, row.phone].some((value) => value.toLowerCase().includes(query)),
    );
  }, [rows, search]);

  const readOnly = initialStatus === 401 || initialStatus === 403 || initialUnavailable;

  async function refreshRows() {
    const response = await fetch('/api/railway/admin/users', { cache: 'no-store' });
    const result = (await response.json().catch(() => ({}))) as { data?: unknown };
    if (response.ok && Array.isArray(result.data)) setRows(result.data as UserRow[]);
  }

  async function changeStatus(id: string, status: string) {
    setPendingId(id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/railway/admin/users/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
      if (!response.ok) {
        setError(result.error?.message ?? 'The account status could not be changed.');
        return;
      }
      await refreshRows();
      setNotice('Account status updated.');
    } catch {
      setError('The service is temporarily unavailable.');
    } finally {
      setPendingId('');
    }
  }

  async function changeRole(id: string, role: string) {
    setPendingId(id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/railway/admin/users/${id}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
      if (!response.ok) {
        setError(result.error?.message ?? 'The account role could not be changed.');
        return;
      }
      await refreshRows();
      setNotice('Account role updated.');
    } catch {
      setError('The service is temporarily unavailable.');
    } finally {
      setPendingId('');
    }
  }

  return (
    <AdminShell>
      <AdminHeading
        title="Users"
        description="Account records, roles, and status from the application user service."
        eyebrow="OPERATIONS"
      />

      {readOnly ? (
        <div className="admin-empty-state">
          <LockKeyhole size={22} />
          <h2>{initialStatus === 401 ? 'Sign in required' : initialStatus === 403 ? 'Admin access required' : 'User service unavailable'}</h2>
          <p>
            {initialStatus === 401
              ? 'Sign in with an administrator account to open this workspace.'
              : initialStatus === 403
                ? 'Your account does not have permission to manage user records.'
                : 'The backend service for this page is not connected yet.'}
          </p>
          {initialStatus === 401 && <Link href="/login?next=%2Fadmin">Sign in <ArrowUpRight size={14} /></Link>}
        </div>
      ) : (
        <>
          <div className="admin-crud-toolbar">
            <label className="admin-search">
              <Search size={14} />
              <input
                type="search"
                placeholder="Search name, email, or phone"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <div><strong>{filtered.length}</strong> {filtered.length === 1 ? 'account' : 'accounts'}</div>
          </div>

          {notice && <p className="admin-notice">{notice}</p>}
          {error && (
            <div className="admin-form-error" role="alert">
              <CircleAlert size={14} />
              <div><strong>{error}</strong></div>
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="admin-empty-state">
              <CircleAlert size={22} />
              <h2>No accounts to show</h2>
              <p>{search ? 'No account matches the current search.' : 'Registered accounts will appear here.'}</p>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => {
                    const isSelf = row.id === actorId;
                    const isSuperAdmin = row.role === 'SUPER_ADMIN';
                    const roleLocked = actorRole !== 'SUPER_ADMIN' || isSelf || pendingId === row.id;
                    const statusLocked = isSelf || pendingId === row.id || (isSuperAdmin && actorRole !== 'SUPER_ADMIN');
                    return (
                      <tr key={row.id}>
                        <td>{row.name}{isSelf ? ' (you)' : ''}</td>
                        <td>{row.email}</td>
                        <td>{row.phone}</td>
                        <td>
                          <select
                            aria-label={`Role for ${row.email}`}
                            value={row.role}
                            disabled={roleLocked}
                            onChange={(event) => changeRole(row.id, event.target.value)}
                          >
                            <option value="PASSENGER">Passenger</option>
                            <option value="ADMIN">Admin</option>
                            <option value="SUPER_ADMIN">Super Admin</option>
                          </select>
                        </td>
                        <td>
                          <select
                            aria-label={`Status for ${row.email}`}
                            value={row.status}
                            disabled={statusLocked}
                            onChange={(event) => changeStatus(row.id, event.target.value)}
                          >
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                            <option value="SUSPENDED">Suspended</option>
                          </select>
                        </td>
                        <td>{dateFormatter.format(new Date(row.createdAt))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <p className="admin-data-note">
        <CircleAlert size={13} /> Role changes require a Super Admin. You cannot change your own role or status.
      </p>
    </AdminShell>
  );
}
