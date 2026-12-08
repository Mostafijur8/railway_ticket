'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CircleAlert, LockKeyhole, Pencil, Plus, Trash2, X } from 'lucide-react';
import { AdminHeading, AdminShell } from '@/components/admin-shell';

export type AdminOption = { value: string; label: string };
export type AdminRow = Record<string, unknown>;

export type AdminColumn = {
  key: string;
  label: string;
  type?: 'text' | 'status' | 'date' | 'array' | 'money' | 'number' | 'days';
};

export type RouteStopDraft = {
  station: string;
  sequence: string | number;
  distanceKm: string | number;
  arrivalOffsetMinutes: string | number;
  departureOffsetMinutes: string | number;
};

export type AdminField = {
  key: string;
  label: string;
  type: 'text' | 'number' | 'money' | 'time' | 'select' | 'boolean' | 'multiselect' | 'stops';
  required?: boolean;
  placeholder?: string;
  options?: AdminOption[];
  min?: number;
  max?: number;
  step?: number;
  help?: string;
  numericItems?: boolean;
  defaultValue?: string | string[];
};

type AdminCrudProps = {
  title: string;
  description: string;
  endpoint: string;
  columns: AdminColumn[];
  fields: AdminField[];
  initialRows: AdminRow[];
  initialStatus: number;
  initialUnavailable: boolean;
  eyebrow?: string;
  createLabel?: string;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  statusKey?: string;
  note?: string;
};

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Dhaka',
});
const numberFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const DAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function emptyStop(sequence: number): RouteStopDraft {
  return {
    station: '',
    sequence,
    distanceKm: 0,
    arrivalOffsetMinutes: 0,
    departureOffsetMinutes: 0,
  };
}

function initialValues(fields: AdminField[]): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const field of fields) {
    if (field.defaultValue !== undefined) {
      values[field.key] = field.defaultValue;
    } else if (field.type === 'multiselect') {
      values[field.key] = [];
    } else if (field.type === 'stops') {
      values[field.key] = [emptyStop(1), emptyStop(2)];
    } else if (field.type === 'select') {
      values[field.key] = field.options?.[0]?.value ?? '';
    } else if (field.type === 'boolean') {
      values[field.key] = 'true';
    } else {
      values[field.key] = '';
    }
  }
  return values;
}

export function AdminCrud({
  title,
  description,
  endpoint,
  columns,
  fields,
  initialRows,
  initialStatus,
  initialUnavailable,
  eyebrow = 'OPERATIONS',
  createLabel,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  statusKey,
  note,
}: AdminCrudProps) {
  const [rows, setRows] = useState<AdminRow[]>(initialRows);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [error, setError] = useState('');
  const [issues, setIssues] = useState<Array<{ path: string; message: string }>>([]);
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);

  const readOnly = initialStatus === 401 || initialStatus === 403 || initialUnavailable;

  function openCreate() {
    setEditingId(null);
    setValues(initialValues(fields));
    setError('');
    setIssues([]);
    setNotice('');
    setFormOpen(true);
  }

  function openEdit(row: AdminRow) {
    const next: Record<string, unknown> = {};
    for (const field of fields) {
      const raw = row[field.key];
      if (field.type === 'stops') {
        next[field.key] = Array.isArray(raw)
          ? (raw as Array<Record<string, unknown>>).map((stop, index) => {
              const station = stop.station;
              const stationId =
                station && typeof station === 'object'
                  ? String((station as Record<string, unknown>).id ?? '')
                  : String(station ?? '');
              return {
                station: stationId,
                sequence: Number(stop.sequence ?? index + 1),
                distanceKm: Number(stop.distanceKm ?? 0),
                arrivalOffsetMinutes: Number(stop.arrivalOffsetMinutes ?? 0),
                departureOffsetMinutes: Number(stop.departureOffsetMinutes ?? 0),
              };
            })
          : [emptyStop(1), emptyStop(2)];
      } else if (field.type === 'multiselect') {
        next[field.key] = Array.isArray(raw) ? raw.map(String) : [];
      } else if (field.type === 'boolean') {
        next[field.key] = raw === true || raw === 'true' ? 'true' : 'false';
      } else if (field.type === 'select') {
        next[field.key] = raw === null || raw === undefined ? '' : String(raw);
      } else {
        next[field.key] = raw ?? '';
      }
    }
    setValues(next);
    setEditingId(String(row.id));
    setError('');
    setIssues([]);
    setNotice('');
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setError('');
    setIssues([]);
  }

  function setValue(key: string, value: unknown) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function refreshRows() {
    const response = await fetch(`/api/railway/${endpoint}`, { cache: 'no-store' });
    const result = (await response.json().catch(() => ({}))) as {
      data?: unknown;
      error?: { message?: string };
    };
    if (response.ok && Array.isArray(result.data)) {
      setRows(result.data as AdminRow[]);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError('');
    setIssues([]);
    setNotice('');

    const payload: Record<string, unknown> = {};
    for (const field of fields) {
      const raw = values[field.key];
      if (field.type === 'number' || field.type === 'money') {
        if (raw !== '' && raw !== undefined && raw !== null) payload[field.key] = Number(raw);
      } else if (field.type === 'boolean') {
        payload[field.key] = raw === 'true' || raw === true;
      } else if (field.type === 'multiselect') {
        const selected = Array.isArray(raw) ? raw.map(String) : [];
        payload[field.key] = selected.map((value) => (field.numericItems ? Number(value) : value));
      } else if (field.type === 'stops') {
        const stops = Array.isArray(raw) ? (raw as RouteStopDraft[]) : [];
        payload[field.key] = stops.map((stop, index) => ({
          station: stop.station,
          sequence: Number(stop.sequence || index + 1),
          distanceKm: Number(stop.distanceKm),
          arrivalOffsetMinutes: Number(stop.arrivalOffsetMinutes),
          departureOffsetMinutes: Number(stop.departureOffsetMinutes),
        }));
      } else {
        const value = typeof raw === 'string' ? raw.trim() : raw;
        if (value !== '' || field.required) payload[field.key] = value;
      }
    }

    try {
      const url = editingId ? `/api/railway/${endpoint}/${editingId}` : `/api/railway/${endpoint}`;
      const response = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => ({}))) as {
        error?: { message?: string; issues?: Array<{ path: string; message: string }> };
      };
      if (!response.ok) {
        setError(result.error?.message ?? 'The request could not be completed.');
        setIssues(Array.isArray(result.error?.issues) ? result.error.issues : []);
        return;
      }
      await refreshRows();
      closeForm();
      setNotice(editingId ? 'Record updated.' : 'Record created.');
    } catch {
      setError('The service is temporarily unavailable.');
    } finally {
      setPending(false);
    }
  }

  async function remove(row: AdminRow) {
    if (!window.confirm('Delete this record? This action cannot be undone.')) return;
    setPending(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/railway/${endpoint}/${String(row.id)}`, {
        method: 'DELETE',
      });
      const result = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
      if (!response.ok) {
        setError(result.error?.message ?? 'The record could not be deleted.');
        return;
      }
      await refreshRows();
      setNotice('Record deleted.');
    } catch {
      setError('The service is temporarily unavailable.');
    } finally {
      setPending(false);
    }
  }

  async function toggleStatus(row: AdminRow) {
    if (!statusKey) return;
    setPending(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/railway/${endpoint}/${String(row.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [statusKey]: !row[statusKey] }),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
      if (!response.ok) {
        setError(result.error?.message ?? 'The record could not be updated.');
        return;
      }
      await refreshRows();
      setNotice('Status updated.');
    } catch {
      setError('The service is temporarily unavailable.');
    } finally {
      setPending(false);
    }
  }

  function updateStop(index: number, key: keyof RouteStopDraft, value: string) {
    const stops = Array.isArray(values.stops) ? [...(values.stops as RouteStopDraft[])] : [];
    stops[index] = { ...stops[index], [key]: value };
    setValue('stops', stops);
  }

  function addStop() {
    const stops = Array.isArray(values.stops) ? [...(values.stops as RouteStopDraft[])] : [];
    const previous = stops[stops.length - 1];
    stops.push({
      station: '',
      sequence: stops.length + 1,
      distanceKm: previous ? previous.distanceKm : 0,
      arrivalOffsetMinutes: previous ? previous.departureOffsetMinutes : 0,
      departureOffsetMinutes: previous ? previous.departureOffsetMinutes : 0,
    });
    setValue('stops', stops);
  }

  function removeStop(index: number) {
    const stops = Array.isArray(values.stops) ? [...(values.stops as RouteStopDraft[])] : [];
    if (stops.length <= 2) return;
    stops.splice(index, 1);
    setValue(
      'stops',
      stops.map((stop, position) => ({ ...stop, sequence: position + 1 })),
    );
  }

  return (
    <AdminShell>
      <AdminHeading title={title} description={description} eyebrow={eyebrow} />

      {readOnly ? (
        <div className="admin-empty-state">
          <LockKeyhole size={22} />
          <h2>
            {initialStatus === 401
              ? 'Sign in required'
              : initialStatus === 403
                ? 'Admin access required'
                : `${title} service unavailable`}
          </h2>
          <p>
            {initialStatus === 401
              ? 'Sign in with an administrator account to open this workspace.'
              : initialStatus === 403
                ? 'Your account does not have permission to manage these records.'
                : 'The backend service for this page is not connected yet. No sample records are shown.'}
          </p>
          {initialStatus === 401 && (
            <Link href="/login?next=%2Fadmin">
              Sign in <ArrowUpRight size={14} />
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="admin-crud-toolbar">
            <div>
              <strong>{rows.length}</strong> {rows.length === 1 ? 'record' : 'records'}
            </div>
            {canCreate && (
              <button type="button" className="admin-button primary" onClick={openCreate}>
                <Plus size={14} /> {createLabel ?? `New ${title.replace(/s$/, '').toLowerCase()}`}
              </button>
            )}
          </div>

          {notice && <p className="admin-notice">{notice}</p>}
          {error && (
            <div className="admin-form-error" role="alert">
              <CircleAlert size={14} />
              <div>
                <strong>{error}</strong>
                {issues.length > 0 && (
                  <ul>
                    {issues.map((issue, index) => (
                      <li key={`${issue.path}-${index}`}>
                        {issue.path ? `${issue.path}: ` : ''}
                        {issue.message}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {formOpen && (
            <form className="admin-form-panel" onSubmit={submit}>
              <div className="admin-form-heading">
                <div>
                  <span>{editingId ? 'EDIT RECORD' : 'NEW RECORD'}</span>
                  <h2>
                    {editingId
                      ? `Edit ${title.replace(/s$/, '').toLowerCase()}`
                      : `Create ${title.replace(/s$/, '').toLowerCase()}`}
                  </h2>
                </div>
                <button
                  type="button"
                  className="admin-icon-button"
                  onClick={closeForm}
                  aria-label="Close form"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="admin-form-grid">
                {fields.map((field) => (
                  <div
                    className={`admin-field${field.type === 'stops' || field.type === 'multiselect' ? ' full' : ''}`}
                    key={field.key}
                  >
                    <label htmlFor={`admin-field-${field.key}`}>
                      {field.label}
                      {field.required ? ' *' : ''}
                    </label>
                    {field.type === 'select' || field.type === 'boolean' ? (
                      <select
                        id={`admin-field-${field.key}`}
                        value={String(values[field.key] ?? '')}
                        required={field.required}
                        onChange={(event) => setValue(field.key, event.target.value)}
                      >
                        {field.type === 'boolean' ? (
                          <>
                            <option value="true">Active</option>
                            <option value="false">Inactive</option>
                          </>
                        ) : (
                          (field.options ?? []).map((option) => (
                            <option value={option.value} key={option.value}>
                              {option.label}
                            </option>
                          ))
                        )}
                      </select>
                    ) : field.type === 'multiselect' ? (
                      <div className="admin-check-group" id={`admin-field-${field.key}`}>
                        {(field.options ?? []).map((option) => {
                          const selected =
                            Array.isArray(values[field.key]) &&
                            (values[field.key] as string[]).includes(option.value);
                          return (
                            <label className="admin-check" key={option.value}>
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={(event) => {
                                  const current = Array.isArray(values[field.key])
                                    ? [...(values[field.key] as string[])]
                                    : [];
                                  const next = event.target.checked
                                    ? [...current, option.value]
                                    : current.filter((value) => value !== option.value);
                                  setValue(field.key, next);
                                }}
                              />
                              <span>{option.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    ) : field.type === 'stops' ? (
                      <div className="admin-stops">
                        <div className="admin-stop-head">
                          <span>Station</span>
                          <span>Seq.</span>
                          <span>Distance (km)</span>
                          <span>Arrival (min)</span>
                          <span>Departure (min)</span>
                          <span />
                        </div>
                        {(Array.isArray(values[field.key])
                          ? (values[field.key] as RouteStopDraft[])
                          : []
                        ).map((stop, index) => (
                          <div className="admin-stop-row" key={`stop-${index}`}>
                            <select
                              aria-label={`Station for stop ${index + 1}`}
                              value={stop.station}
                              required
                              onChange={(event) => updateStop(index, 'station', event.target.value)}
                            >
                              <option value="">Select station</option>
                              {(field.options ?? []).map((option) => (
                                <option value={option.value} key={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                            <input
                              aria-label={`Sequence for stop ${index + 1}`}
                              type="number"
                              min={1}
                              value={stop.sequence}
                              required
                              onChange={(event) =>
                                updateStop(index, 'sequence', event.target.value)
                              }
                            />
                            <input
                              aria-label={`Distance for stop ${index + 1}`}
                              type="number"
                              min={0}
                              step="0.1"
                              value={stop.distanceKm}
                              required
                              onChange={(event) =>
                                updateStop(index, 'distanceKm', event.target.value)
                              }
                            />
                            <input
                              aria-label={`Arrival offset for stop ${index + 1}`}
                              type="number"
                              min={0}
                              value={stop.arrivalOffsetMinutes}
                              required
                              onChange={(event) =>
                                updateStop(index, 'arrivalOffsetMinutes', event.target.value)
                              }
                            />
                            <input
                              aria-label={`Departure offset for stop ${index + 1}`}
                              type="number"
                              min={0}
                              value={stop.departureOffsetMinutes}
                              required
                              onChange={(event) =>
                                updateStop(index, 'departureOffsetMinutes', event.target.value)
                              }
                            />
                            <button
                              type="button"
                              className="admin-icon-button danger"
                              aria-label={`Remove stop ${index + 1}`}
                              disabled={(values[field.key] as RouteStopDraft[]).length <= 2}
                              onClick={() => removeStop(index)}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ))}
                        <button type="button" className="admin-button subtle" onClick={addStop}>
                          <Plus size={13} /> Add stop
                        </button>
                      </div>
                    ) : (
                      <input
                        id={`admin-field-${field.key}`}
                        type={
                          field.type === 'time' ? 'time' : field.type === 'text' ? 'text' : 'number'
                        }
                        value={String(values[field.key] ?? '')}
                        required={field.required}
                        placeholder={field.placeholder}
                        min={field.min}
                        max={field.max}
                        step={field.step ?? (field.type === 'money' ? '0.01' : undefined)}
                        onChange={(event) => setValue(field.key, event.target.value)}
                      />
                    )}
                    {field.help && <small className="admin-field-help">{field.help}</small>}
                  </div>
                ))}
              </div>

              <div className="admin-form-actions">
                <button
                  type="button"
                  className="admin-button subtle"
                  onClick={closeForm}
                  disabled={pending}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-button primary" disabled={pending}>
                  {pending ? 'Saving…' : editingId ? 'Save changes' : 'Create record'}
                </button>
              </div>
            </form>
          )}

          {rows.length === 0 ? (
            <div className="admin-empty-state">
              <CircleAlert size={22} />
              <h2>No {title.toLowerCase()} to show</h2>
              <p>Create the first record to make it available to search and booking workflows.</p>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <th key={column.key}>{column.label}</th>
                    ))}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={String(row.id ?? `row-${index}`)}>
                      {columns.map((column) => (
                        <td key={column.key}>{formatCell(row, column)}</td>
                      ))}
                      <td className="admin-row-actions">
                        {statusKey && (
                          <button
                            type="button"
                            className="admin-link-button"
                            disabled={pending}
                            onClick={() => toggleStatus(row)}
                          >
                            {row[statusKey] ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                        {canEdit && (
                          <button
                            type="button"
                            className="admin-link-button"
                            disabled={pending}
                            onClick={() => openEdit(row)}
                          >
                            <Pencil size={12} /> Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className="admin-link-button danger"
                            disabled={pending}
                            onClick={() => remove(row)}
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <p className="admin-data-note">
        <CircleAlert size={13} />{' '}
        {note ??
          'Changes are recorded in the administrative audit log. No sample or estimated data is displayed.'}
      </p>
    </AdminShell>
  );
}

function formatCell(row: AdminRow, column: AdminColumn): React.ReactNode {
  const value = row[column.key];

  if (column.type === 'status') {
    if (typeof value === 'boolean') {
      return (
        <span className={`admin-badge ${value ? 'is-active' : 'is-inactive'}`}>
          {value ? 'Active' : 'Inactive'}
        </span>
      );
    }
    if (typeof value === 'string' && value) {
      const normalized = value.toLowerCase();
      return (
        <span className={`admin-badge ${normalized === 'active' ? 'is-active' : 'is-inactive'}`}>
          {value}
        </span>
      );
    }
  }

  if (column.type === 'date' && typeof value === 'string') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date);
  }

  if (column.type === 'money') {
    return `৳ ${numberFormatter.format(Number(value ?? 0))}`;
  }

  if (column.type === 'days') {
    return Array.isArray(value)
      ? value.map((day) => DAY_LABELS[Number(day)] ?? String(day)).join(', ')
      : '—';
  }

  if (Array.isArray(value)) {
    return value.length === 0
      ? '—'
      : value
          .map((entry) => {
            if (entry && typeof entry === 'object') {
              const record = entry as Record<string, unknown>;
              const station = record.station;
              if (station && typeof station === 'object') {
                const stationRecord = station as Record<string, unknown>;
                return String(stationRecord.code ?? stationRecord.name ?? 'Stop');
              }
              if (record.name) return String(record.name);
              if (record.number) return String(record.number);
              if (record.code) return String(record.code);
            }
            return String(entry);
          })
          .join(' → ');
  }

  if (value === null || value === undefined || value === '') return '—';

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if (typeof record.name === 'string') {
      return typeof record.number === 'string' ? `${record.name} (${record.number})` : record.name;
    }
    if (typeof record.number === 'string') {
      return typeof record.class === 'string'
        ? `${record.number} · ${record.class}`
        : record.number;
    }
    if (typeof record.code === 'string') return record.code;
    return '—';
  }

  return String(value);
}
