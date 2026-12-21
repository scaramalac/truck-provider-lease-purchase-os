import type { PoolClient } from 'pg';
import { isIsoDateString } from '@/lib/lifecycle/purchase-payments';

export { isIsoDateString };

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuidString(value: string) {
  return UUID_PATTERN.test(value);
}

const ISO_DATETIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d{1,3})?(Z|[+-](0\d|1[0-4]):[0-5]\d)?$/;

export function isIsoTimestampString(value: string) {
  const match = ISO_DATETIME_PATTERN.exec(value);
  if (!match) return false;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const hour = Number(value.slice(11, 13));
  const minute = Number(value.slice(14, 16));
  const second = match[1] ? Number(match[1].slice(1)) : 0;
  const parsed = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day
    && parsed.getUTCHours() === hour && parsed.getUTCMinutes() === minute && parsed.getUTCSeconds() === second;
}

export function isoDatesOrdered(start: string, end: string, options?: { strict?: boolean }) {
  return options?.strict ? end > start : end >= start;
}

const PG_NUMERIC_PATTERN = /^[+-]?(\d+\.?\d*|\.\d+)$/;

export function isFiniteNumericString(value: string) {
  return PG_NUMERIC_PATTERN.test(value.trim()) && Number.isFinite(Number(value));
}

export async function documentObjectExists(db: PoolClient, organizationId: string, id: string) {
  const result = await db.query(`select 1 from document_objects where organization_id=$1 and id=$2 limit 1`, [organizationId, id]);
  return Boolean(result.rows[0]);
}
