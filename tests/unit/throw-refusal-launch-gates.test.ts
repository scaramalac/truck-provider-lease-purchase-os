import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// wave-2A throw-refusal instrument for lib/actions/launch-gates.ts — static-analysis only.
// Byte-classification (2027-01-01): the file carried exactly 3 `throw new Error` sites, ALL
// refusal-definite pre-write validation/authority guards in a redirect-textured action:
//   1. 'Invalid approval domain'                              — pre-write input validation
//   2. 'Evidence document is required'                        — pre-write input validation
//   3. 'Artifact hash does not match evidence document SHA-256' — pre-write input validation
//      (inside withDbContext but fired before any mutation; only SELECTs precede it)
// Zero invariant/machinery crashes exist in this file, zero useActionState catch-alls, zero
// raw passthrough channels. Per the doctrine all three convert to keyed redirects; unknown
// keys render safely on /compliance via structural fallback, so no surface surgery.

const src = readFileSync('lib/actions/launch-gates.ts', 'utf8');

const convertedKeys = ['invalid-approval-domain', 'evidence-document-required', 'artifact-hash-mismatch'];

describe('THROW-REFUSAL-LAUNCH-GATES: keyed-conversion coverage + invariant posture', () => {
  it('LG-TR-P1-ALL-CONVERTED-KEYS-PRESENT', () => {
    for (const key of convertedKeys) {
      expect(src, `missing keyed redirect for ${key}`).toContain(`/compliance?error=${key}`);
    }
  });

  it('LG-TR-P2-NO-REMAINING-THROW-NEW-ERROR', () => {
    // every throw site in this file was refusal-definite validation; none were invariant
    // crashes, so zero throws may remain. If a future invariant guard is added, this pin
    // forces a deliberate registration here rather than silent digest texture.
    const throws = [...src.matchAll(/throw new Error\(/g)];
    expect(throws, `unexpected throw new Error sites remain: ${throws.length}`).toEqual([]);
  });

  it('LG-TR-P3-NO-RAW-PASSTHROUGH', () => {
    // no channel may return error.message verbatim to the operator
    expect(src).not.toMatch(/error\.message/);
    expect(src).not.toMatch(/instanceof Error \? error/);
  });

  it('LG-TR-P4-REDIRECT-TEXTURE-UNIFORM-AND-PRE-WRITE', () => {
    // the artifact-hash refusal must fire before any mutation: no insert/update may
    // precede it inside the withDbContext callback
    const hashIdx = src.indexOf('artifact-hash-mismatch');
    expect(hashIdx).toBeGreaterThan(-1);
    const before = src.slice(0, hashIdx);
    expect(before).not.toMatch(/insert into launch_gate_approvals/);
    expect(before).not.toMatch(/update launch_gates/);
    // converted guards use redirect texture consistent with the file's existing refusals
    expect(src).toContain("redirect('/compliance?error=invalid-approval-domain');");
    expect(src).toContain("redirect('/compliance?error=evidence-document-required');");
    expect(src).toContain("redirect('/compliance?error=artifact-hash-mismatch');");
  });

  it('LG-TR-P5-NO-CATCHALL-DIGEST-SWALLOWING', () => {
    // the action must not gain a catch-all that would swallow invariant crashes or
    // convert DB-enforcement errors outside redirectOnEnforcementError channels
    expect(src).not.toMatch(/catch\s*\(/);
  });
});
