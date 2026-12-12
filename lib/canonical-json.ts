import { createHash } from 'node:crypto';

export function canonicalJson(value: unknown): string {
  // JSON-compatible values only: object keys are ordered by UTF-16 code unit,
  // undefined object properties are omitted, and undefined array entries become null.
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (!value || typeof value !== 'object') return JSON.stringify(value ?? null);
  return `{${Object.entries(value as Record<string, unknown>).filter(([, entry]) => entry !== undefined).sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0)).map(([key, entry]) => `${JSON.stringify(key)}:${canonicalJson(entry)}`).join(',')}}`;
}

export function sha256Canonical(value: unknown) {
  return createHash('sha256').update(canonicalJson(value)).digest('hex');
}
