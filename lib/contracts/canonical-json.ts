/**
 * CG-CANON-JSON-1 canonical serialization profile.
 *
 * Implements the canonical JSON / hash contract specified in
 * lane-evidence/compliance/contract-generation-remediation-canonical-hash-addendum-2026-12-17.md
 *
 * Rules (sections 2-3 of the addendum):
 * - UTF-8 JSON text, no insignificant whitespace
 * - object members sorted recursively by RFC 8785/JCS UTF-16 code-unit ordering
 * - arrays ordered; producer order semantic
 * - every JSON number must be a safe integer
 * - undefined/functions/symbols/class instances/raw Date/raw BigInt/buffers/NaN/infinity prohibited
 * - null and absent are distinct; canonicalization is not a sanitizer
 * - unpaired surrogates invalid
 * - canonicalJsonSha256 = lowercase hex sha256 of utf8 bytes of the canonical semantic input
 * - the self-hash field (canonicalJsonSha256 / rowCanonicalJsonSha256) is excluded only on the
 *   object being hashed itself, never recursively stripped from same-named nested members
 * - every governed hash input must carry canonicalizationVersion: "CG-CANON-JSON-1"
 *
 * Coexistence note: lib/canonical-json.ts is the lenient normalization serializer used by the
 * certified evidence-chain machinery (omits undefined, accepts floats). It is intentionally NOT
 * reused here: CG-CANON-JSON-1 is a strict schema-invalidating profile in which undefined members,
 * non-integer numbers, and host objects are invalid input rather than normalized input, and the
 * certified machinery module may not be mutated. The two profiles serve disjoint contracts.
 */

import { createHash } from 'node:crypto';

export const CG_CANONICALIZATION_VERSION = 'CG-CANON-JSON-1';

export class CanonicalJsonError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CanonicalJsonError';
  }
}

function hasUnpairedSurrogates(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      if (i + 1 >= s.length) return true;
      const next = s.charCodeAt(i + 1);
      if (next < 0xdc00 || next > 0xdfff) return true;
      i++;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return true;
    }
  }
  return false;
}

function serializeString(s: string): string {
  if (hasUnpairedSurrogates(s)) {
    throw new CanonicalJsonError('string contains unpaired surrogates');
  }
  let out = '"';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    const code = s.charCodeAt(i);
    if (ch === '"') out += '\\"';
    else if (ch === '\\') out += '\\\\';
    else if (ch === '\b') out += '\\b';
    else if (ch === '\f') out += '\\f';
    else if (ch === '\n') out += '\\n';
    else if (ch === '\r') out += '\\r';
    else if (ch === '\t') out += '\\t';
    else if (code < 0x20) out += '\\u' + code.toString(16).padStart(4, '0');
    else out += ch;
  }
  return out + '"';
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function serializeValue(value: unknown, path: string): string {
  if (value === null) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') {
    if (!Number.isSafeInteger(value)) {
      throw new CanonicalJsonError(
        `non-safe-integer number at ${path}: every canonical numeric field must be a safe integer`,
      );
    }
    return String(value);
  }
  if (typeof value === 'string') return serializeString(value);
  if (typeof value === 'undefined') {
    throw new CanonicalJsonError(`undefined value at ${path}: prohibited host value`);
  }
  if (typeof value === 'bigint') {
    throw new CanonicalJsonError(`raw BigInt at ${path}: prohibited host object`);
  }
  if (typeof value === 'function' || typeof value === 'symbol') {
    throw new CanonicalJsonError(`prohibited host value at ${path}`);
  }
  if (Array.isArray(value)) {
    const items = value.map((item, idx) => serializeValue(item, `${path}[${idx}]`));
    return '[' + items.join(',') + ']';
  }
  if (!isPlainObject(value)) {
    throw new CanonicalJsonError(
      `class instance or host object at ${path}: only plain objects are canonical input`,
    );
  }
  const keys = Object.keys(value).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const members: string[] = [];
  for (const key of keys) {
    const member = (value as Record<string, unknown>)[key];
    if (typeof member === 'undefined') {
      throw new CanonicalJsonError(`undefined member at ${path}.${key}: absent vs null must be explicit`);
    }
    members.push(serializeString(key) + ':' + serializeValue(member, `${path}.${key}`));
  }
  return '{' + members.join(',') + '}';
}

/** Serialize a plain object/array/scalar to CG-CANON-JSON-1 canonical text. Throws on invalid input. */
export function canonicalizeJson(value: unknown): string {
  return serializeValue(value, '$');
}

/** Lowercase hex SHA-256 of the UTF-8 bytes of the canonical serialization. */
export function canonicalJsonSha256(value: unknown): string {
  const canonical = canonicalizeJson(value);
  return createHash('sha256').update(Buffer.from(canonical, 'utf8')).digest('hex');
}

const SELF_HASH_FIELDS = new Set(['canonicalJsonSha256', 'rowCanonicalJsonSha256']);

/**
 * Build the hash input for a governed object: exact semantic fields plus the mandatory
 * canonicalizationVersion metadata, with the self-hash field excluded on THIS object only.
 * Nested members named canonicalJsonSha256 are never stripped (CGREL-NC-2).
 */
export function buildCanonicalHashInput(
  semanticObject: Record<string, unknown>,
): Record<string, unknown> {
  const input: Record<string, unknown> = {};
  for (const key of Object.keys(semanticObject)) {
    if (SELF_HASH_FIELDS.has(key)) continue;
    input[key] = semanticObject[key];
  }
  if (input.canonicalizationVersion !== CG_CANONICALIZATION_VERSION) {
    throw new CanonicalJsonError(
      'hash input must carry canonicalizationVersion: "CG-CANON-JSON-1" as downgrade-prevention metadata',
    );
  }
  return input;
}

/** Compute the self-exclusion-aware canonical hash of a governed object. */
export function hashCanonicalObject(semanticObject: Record<string, unknown>): string {
  return canonicalJsonSha256(buildCanonicalHashInput(semanticObject));
}

/**
 * Verify a governed object's self-hash: recompute over the semantic input with the
 * self-hash field excluded and compare exactly.
 */
export function verifyCanonicalObjectHash(semanticObject: Record<string, unknown>): boolean {
  const claimed = semanticObject.canonicalJsonSha256;
  if (typeof claimed !== 'string' || !/^[0-9a-f]{64}$/.test(claimed)) return false;
  return hashCanonicalObject(semanticObject) === claimed;
}
