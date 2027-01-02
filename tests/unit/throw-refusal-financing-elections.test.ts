import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Static-analysis instrument for the wave-2A throw-refusal repair of
// lib/actions/financing-elections.ts. Pins:
//  1. keyed-conversion coverage — the refusal-definite pre-write authority gate
//     (missing session token) is a keyed redirect, not a digest crash;
//  2. the rows-shape validation throw remains inside its try/catch keyed channel
//     (it never reaches the operator — the enclosing catch converts to
//     rows-json-invalid), so it is correct texture by keyed reach;
//  3. catch blocks use pattern-matching extraction for internal classification
//     only — no verbatim error.message egress into operator-visible copy;
//  4. no copy anywhere asserts write state in either direction on the
//     outcome-uncertain re-throw paths (digest texture carries zero mutation
//     state — the operator is never told the write did or did not happen).

const source = readFileSync(join(process.cwd(), 'lib/actions/financing-elections.ts'), 'utf8');

describe('financing-elections throw-refusal repair', () => {
  it('converts the pre-write session-token authority gate to a keyed redirect', () => {
    expect(source).toContain("redirect('/portal/agreements?election_error=session-token-required')");
    expect(source).not.toContain("throw new Error('Authenticated session token is required')");
  });

  it('keeps the rows-shape validation throw inside its keyed catch channel', () => {
    // the only remaining throw new Error in the file is the rows-array shape check,
    // which is byte-positioned inside the try whose catch redirects rows-json-invalid —
    // keyed reach, never operator-visible as a digest.
    const throws = [...source.matchAll(/throw new Error\(/g)];
    expect(throws.length).toBe(1);
    expect(source).toContain("throw new Error('rows must be a non-empty array')");
    const throwIndex = source.indexOf("throw new Error('rows must be a non-empty array')");
    const catchIndex = source.indexOf('rows-json-invalid', throwIndex);
    expect(catchIndex).toBeGreaterThan(throwIndex);
    expect(source).toContain("redirect('/compliance?matrix_error=rows-json-invalid#related-party-controls')");
  });

  it('uses pattern-matching extraction in catch blocks, never verbatim passthrough', () => {
    // classification extraction via message.includes is the approved internal channel
    expect(source).toContain("message.includes('independent third-party financing cannot name Equipment Group')");
    expect(source).toContain("message.includes('Equipment Group in-house financing must name Equipment Group')");
    expect(source).toContain("message.includes('superseded election artifact not found')");
    expect(source).toContain("message.includes('matrix row')");
    // verbatim egress forbidden: no redirect or returned copy interpolates the raw message
    expect(source).not.toMatch(/redirect\([^)]*\$\{[^}]*message/);
    expect(source).not.toMatch(/error=.*encodeURIComponent\(message/);
    expect(source).not.toContain('return error.message');
    // extraction into a local for includes()-classification is the approved channel —
    // the pin is that the extracted text never egresses: no return of it, no redirect
    // interpolation of it, and it is only ever consumed by message.includes tests.
    const messageUses = [...source.matchAll(/message(?!\.includes)\b/g)].filter(
      (m) => !/String\(error instanceof Error/.test(source.slice(Math.max(0, (m.index ?? 0) - 60), m.index ?? 0))
    );
    // every remaining bare `message` reference must be a declaration or includes-call consumer
    for (const use of messageUses) {
      const line = source.slice(source.lastIndexOf('\n', use.index) + 1, source.indexOf('\n', use.index ?? 0));
      expect(line).toMatch(/const message =|message\.includes/);
    }
  });

  it('pins the keyed enforcement-copy redirects from the catch classification channels', () => {
    for (const key of [
      'independent-cannot-name-equipment-group',
      'in-house-must-name-equipment-group',
      'superseded-artifact-not-found',
      'matrix-row-invalid',
      'duplicate-election-key-conflict'
    ]) {
      expect(source).toContain(key);
    }
  });

  it('carries no copy asserting write state on outcome-uncertain paths', () => {
    // the re-throw fallthrough (throw error) is digest texture: it must not be
    // accompanied by any copy claiming the write succeeded or failed.
    expect(source).not.toMatch(/was not saved/i);
    expect(source).not.toMatch(/has been saved/i);
    expect(source).not.toMatch(/no changes were made/i);
    expect(source).not.toMatch(/write did not/i);
    // re-throw fallthroughs remain — invariant/unclassified failures stay loud internally
    const rethrows = [...source.matchAll(/throw error;/g)];
    expect(rethrows.length).toBe(2);
  });
});
