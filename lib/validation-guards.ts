import type { PoolClient } from 'pg';
import { isIsoDateString } from '@/lib/lifecycle/purchase-payments';

export { isIsoDateString };

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuidString(value: string) {
  return UUID_PATTERN.test(value);
}

const ISO_DATETIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})?$/;

export function isIsoTimestampString(value: string) {
  if (!ISO_DATETIME_PATTERN.test(value)) return false;
  return !Number.isNaN(Date.parse(value));
}

export function isoDatesOrdered(start: string, end: string, options?: { strict?: boolean }) {
  return options?.strict ? end > start : end >= start;
}

export function isFiniteNumericString(value: string) {
  return value.trim() !== '' && Number.isFinite(Number(value));
}

export async function documentObjectExists(db: PoolClient, organizationId: string, id: string) {
  const result = await db.query(`select 1 from document_objects where organization_id=$1 and id=$2 limit 1`, [organizationId, id]);
  return Boolean(result.rows[0]);
}
