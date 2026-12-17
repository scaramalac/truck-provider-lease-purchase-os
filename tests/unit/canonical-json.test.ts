import { describe, expect, it } from 'vitest';
import { canonicalJson, sha256Canonical } from '@/lib/canonical-json';

describe('canonical JSON', () => {
  it('uses deterministic UTF-16 code-unit key ordering and explicit undefined normalization', () => {
    expect(canonicalJson({ z: 1, Z: 2, a: 3, ä: 4 })).toBe('{"Z":2,"a":3,"z":1,"ä":4}');
    expect(canonicalJson({ omitted: undefined, nested: [undefined, null, { b: 1, a: 2 }] })).toBe('{"nested":[null,null,{"a":2,"b":1}]}');
    expect(sha256Canonical({ b: 1, a: 2 })).toBe(sha256Canonical({ a: 2, b: 1 }));
  });
});
