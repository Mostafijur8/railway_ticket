import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { AuditLog, type AuditAction } from './audit-log.model.js';

/** Convert Mongoose lean documents (including populated references) into JSON-safe API values. */
export function serialize(value: unknown): unknown {
  if (value instanceof Types.ObjectId) return value.toString();
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(serialize);
  if (value && typeof value === 'object') {
    const document = value as { toObject?: unknown };
    if (typeof document.toObject === 'function') {
      return serialize((document.toObject as () => unknown)());
    }
    const record = value as Record<string, unknown>;
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(record)) {
      if (key === '__v') continue;
      if (key === '_id') {
        result.id = entry instanceof Types.ObjectId ? entry.toString() : String(entry);
        continue;
      }
      result[key] = serialize(entry);
    }
    return result;
  }
  return value;
}

export function sendData<T>(response: Response, data: T, status = 200): void {
  response.status(status).json({ status: 'ok', data: serialize(data) });
}

export function notFound(response: Response, resource: string): void {
  response.status(404).json({
    status: 'error',
    error: { code: 'NOT_FOUND', message: `${resource} not found` },
  });
}

export function conflict(response: Response, code: string, message: string): void {
  response.status(409).json({ status: 'error', error: { code, message } });
}

export function searchRegex(query: string): RegExp {
  return new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

export async function recordAudit(
  request: Request,
  action: AuditAction,
  resource: string,
  resourceId: string,
  summary: string,
): Promise<void> {
  try {
    await AuditLog.create({
      actorId: request.authUser?.id ?? 'unknown',
      actorEmail: request.authUser?.email ?? '',
      actorRole: request.authUser?.role ?? 'UNKNOWN',
      action,
      resource,
      resourceId,
      summary,
      requestId: String((request as Request & { id?: string | number }).id ?? ''),
    });
  } catch (error) {
    request.log.error({ err: error }, 'Failed to write audit log');
  }
}
