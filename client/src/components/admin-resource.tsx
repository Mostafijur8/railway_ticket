import Link from 'next/link';
import { ArrowUpRight, CircleAlert, LockKeyhole } from 'lucide-react';
import { AdminHeading, AdminShell } from '@/components/admin-shell';
import { getServerApi } from '@/lib/server-api';

export type AdminColumn = { key: string; label: string };

export async function AdminResource({
  title,
  description,
  endpoint,
  columns,
  eyebrow = 'OPERATIONS',
}: {
  title: string;
  description: string;
  endpoint: string;
  columns: AdminColumn[];
  eyebrow?: string;
}) {
  const result = await getServerApi<unknown>(endpoint);
  const rows = Array.isArray(result.data)
    ? result.data
    : result.data && typeof result.data === 'object'
      ? Object.values(result.data).find(Array.isArray) as unknown[] | undefined ?? []
      : [];
  return (
    <AdminShell>
      <AdminHeading title={title} description={description} eyebrow={eyebrow} />
      {result.status === 401 || result.status === 403 ? (
        <div className="admin-empty-state"><LockKeyhole size={22} /><h2>{result.status === 401 ? 'Sign in required' : 'Admin access required'}</h2><p>{result.status === 401 ? 'Sign in with an administrator account to open this workspace.' : 'Your account does not have permission to view this page.'}</p>{result.status === 401 && <Link href="/login?next=%2Fadmin">Sign in <ArrowUpRight size={14} /></Link>}</div>
      ) : result.unavailable ? (
        <div className="admin-empty-state"><CircleAlert size={22} /><h2>{title} service unavailable</h2><p>The backend service for this page is not connected yet. No sample records are shown.</p></div>
      ) : rows.length === 0 ? (
        <div className="admin-empty-state"><CircleAlert size={22} /><h2>No {title.toLowerCase()} to show</h2><p>Verified application records will appear here when this service is available.</p></div>
      ) : (
        <div className="admin-table-wrap"><table><thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={rowKey(row, index)}>{columns.map((column) => <td key={column.key}>{formatCell(row, column.key)}</td>)}</tr>)}</tbody></table></div>
      )}
      <p className="admin-data-note">Actions that change account, booking, or payment status are not available unless the backend authorizes them.</p>
    </AdminShell>
  );
}

function rowKey(row: unknown, index: number): string {
  if (row && typeof row === 'object') {
    const record = row as Record<string, unknown>;
    const id = record.id ?? record._id ?? record.reference;
    if (typeof id === 'string' || typeof id === 'number') return String(id);
  }
  return `row-${index}`;
}

function formatCell(row: unknown, key: string): string {
  if (!row || typeof row !== 'object') return '—';
  const value = (row as Record<string, unknown>)[key];
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    if (typeof value === 'string' && /(?:At|Date)$/.test(key)) {
      const date = new Date(value);
      if (!Number.isNaN(date.getTime())) return adminDateFormatter.format(date);
    }
    return String(value);
  }
  if (value instanceof Date) return adminDateFormatter.format(value);
  return '—';
}

const adminDateFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Dhaka',
});
