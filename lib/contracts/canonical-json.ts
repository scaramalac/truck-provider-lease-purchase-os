import { createHash } from 'node:crypto';

export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>).sort(([a],[b]) => a.localeCompare(b)).map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function withoutCanonicalHashes(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutCanonicalHashes);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).filter(([key]) => key !== 'canonicalJsonSha256').map(([key, item]) => [key, withoutCanonicalHashes(item)]));
  }
  return value;
}

export function canonicalJsonSha256(value: unknown): string {
  return createHash('sha256').update(canonicalJson(value)).digest('hex');
}

export function canonicalContentSha256(value: unknown): string {
  return canonicalJsonSha256(withoutCanonicalHashes(value));
}
