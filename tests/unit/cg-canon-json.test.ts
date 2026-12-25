import { describe, expect, it } from 'vitest';
import {
  canonicalizeJson,
  canonicalJsonSha256,
  buildCanonicalHashInput,
  hashCanonicalObject,
  verifyCanonicalObjectHash,
  CanonicalJsonError,
  CG_CANONICALIZATION_VERSION,
} from '../../lib/contracts/canonical-json';

describe('CG-CANON-JSON-1 canonical serialization', () => {
  it('HASH-CG-CANON-REPRO: identical logical objects canonicalize byte-identically regardless of insertion order', () => {
    const a = { zebra: 1, alpha: 2, nested: { y: true, x: null } };
    const b = { nested: { x: null, y: true }, alpha: 2, zebra: 1 };
    expect(canonicalizeJson(a)).toBe(canonicalizeJson(b));
    expect(canonicalJsonSha256(a)).toBe(canonicalJsonSha256(b));
  });

  it('HASH-CG-KEY-ORDER-STABLE: keys sorted by UTF-16 code-unit ordering, never localeCompare', () => {
    // 'Z' (U+005A) sorts before 'a' (U+0061) in code-unit order; localeCompare would invert in some locales
    const canonical = canonicalizeJson({ a: 1, Z: 2 });
    expect(canonical).toBe('{"Z":2,"a":1}');
    // arrays preserve producer order
    expect(canonicalizeJson([3, 1, 2])).toBe('[3,1,2]');
  });

  it('HASH-CG-SELF-EXCLUSION: self-hash field excluded on the hashed object only, nested same-named members never stripped', () => {
    const obj = {
      canonicalizationVersion: CG_CANONICALIZATION_VERSION,
      artifactReference: {
        artifactId: 'x',
        canonicalJsonSha256: 'a'.repeat(64), // nested member must NOT be stripped
      },
      canonicalJsonSha256: 'b'.repeat(64), // self-hash on THIS object: excluded
      semantic: 42,
    };
    const input = buildCanonicalHashInput(obj);
    expect(input.canonicalJsonSha256).toBeUndefined();
    const nested = input.artifactReference as Record<string, unknown>;
    expect(nested.canonicalJsonSha256).toBe('a'.repeat(64));
  });

  it('self-hash round trip: populate then verify; one-byte semantic mutation fails verification', () => {
    const obj: Record<string, unknown> = {
      canonicalizationVersion: CG_CANONICALIZATION_VERSION,
      amountCents: 6760000,
    };
    obj.canonicalJsonSha256 = hashCanonicalObject(obj);
    expect(verifyCanonicalObjectHash(obj)).toBe(true);
    const mutated = { ...obj, amountCents: 6760001 };
    expect(verifyCanonicalObjectHash(mutated)).toBe(false);
  });

  it('HASH-CG-NULL-ABSENT-DISTINCT: null and absent produce different canonical bytes', () => {
    const withNull = canonicalizeJson({ key: null });
    const absent = canonicalizeJson({});
    expect(withNull).not.toBe(absent);
    expect(withNull).toBe('{"key":null}');
    expect(absent).toBe('{}');
  });

  it('HASH-CG-MONEY-INTEGRAL: floating-point money and non-safe integers are invalid canonical input', () => {
    expect(() => canonicalizeJson({ cents: 100.5 })).toThrow(CanonicalJsonError);
    expect(() => canonicalizeJson({ cents: Number.MAX_SAFE_INTEGER + 1 })).toThrow(CanonicalJsonError);
    expect(() => canonicalizeJson({ cents: NaN })).toThrow(CanonicalJsonError);
    expect(() => canonicalizeJson({ cents: Infinity })).toThrow(CanonicalJsonError);
    expect(canonicalizeJson({ cents: 6760000 })).toBe('{"cents":6760000}');
    expect(canonicalizeJson({ cents: 0 })).toBe('{"cents":0}');
  });

  it('prohibited host objects rejected: undefined, Date, BigInt, class instances, buffers, functions', () => {
    expect(() => canonicalizeJson({ a: undefined })).toThrow(CanonicalJsonError);
    expect(() => canonicalizeJson({ a: new Date(0) })).toThrow(CanonicalJsonError);
    expect(() => canonicalizeJson({ a: BigInt(1) })).toThrow(CanonicalJsonError);
    expect(() => canonicalizeJson({ a: Buffer.from('x') })).toThrow(CanonicalJsonError);
    expect(() => canonicalizeJson({ a: () => 1 })).toThrow(CanonicalJsonError);
    class Foo {
      x = 1;
    }
    expect(() => canonicalizeJson({ a: new Foo() })).toThrow(CanonicalJsonError);
  });

  it('unpaired surrogates invalid; valid unicode passes through unescaped as UTF-8', () => {
    expect(() => canonicalizeJson('\ud800')).toThrow(CanonicalJsonError);
    expect(() => canonicalizeJson('\udc00')).toThrow(CanonicalJsonError);
    expect(canonicalizeJson('café')).toBe('"café"');
    expect(canonicalizeJson('\ud835\udc00\ud835\udc01')).toBe('"\ud835\udc00\ud835\udc01"');
  });

  it('string escaping follows minimal RFC 8785 profile', () => {
    expect(canonicalizeJson('a"b')).toBe('"a\\"b"');
    expect(canonicalizeJson('a\\b')).toBe('"a\\\\b"');
    expect(canonicalizeJson('a\nb')).toBe('"a\\nb"');
    expect(canonicalizeJson('a\tb')).toBe('"a\\tb"');
    expect(canonicalizeJson('')).toBe('"\\u0001"');
    expect(canonicalizeJson('')).toBe('""');
  });

  it('missing canonicalizationVersion in hash input is invalid', () => {
    expect(() => hashCanonicalObject({ semantic: 1 })).toThrow(CanonicalJsonError);
    expect(() => hashCanonicalObject({ canonicalizationVersion: 'CG-CANON-JSON-0' })).toThrow(
      CanonicalJsonError,
    );
  });

  it('rowCanonicalJsonSha256 is also excluded as a self-hash alias on the hashed row', () => {
    const row = {
      canonicalizationVersion: CG_CANONICALIZATION_VERSION,
      rowCanonicalJsonSha256: 'c'.repeat(64),
      fact: 'x',
    };
    const input = buildCanonicalHashInput(row);
    expect(input.rowCanonicalJsonSha256).toBeUndefined();
    expect(input.fact).toBe('x');
  });

  it('hash output is lowercase 64-hex sha256', () => {
    const hash = canonicalJsonSha256({ a: 1 });
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('coexistence: lenient evidence-chain module lib/canonical-json remains untouched and disjoint', async () => {
    const lenient = await import('../../lib/canonical-json');
    // lenient profile normalizes undefined; strict profile rejects it. Disjoint contracts.
    expect(lenient.canonicalJson({ omitted: undefined })).toBe('{}');
    expect(() => canonicalizeJson({ omitted: undefined })).toThrow(CanonicalJsonError);
  });
});
