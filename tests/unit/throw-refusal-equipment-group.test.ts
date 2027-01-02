import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Static-analysis instrument for the throw-refusal tranche repair of
 * lib/actions/equipment-group.ts. Pins:
 *  - every converted refusal-definite validation/authority gate now redirects
 *    with its registered kebab-case error key;
 *  - no throw new Error sites remain in the file (both sites were
 *    refusal-definite pre-write operator-correctable gates — none were
 *    invariant/machinery crashes, so zero throws is the correct posture);
 *  - no raw internal error passthrough (error.message egress) exists;
 *  - keyed redirects target the /equipment-financing surface, which renders
 *    unknown keys safely via structural fallback.
 */

const source = readFileSync(join(process.cwd(), 'lib/actions/equipment-group.ts'), 'utf8');

const CONVERTED_KEYS = [
  'cents-integer-required',
  'authenticated-session-required'
] as const;

describe('throw-refusal repair — lib/actions/equipment-group.ts', () => {
  it('pins every converted keyed redirect is present with its registered key', () => {
    for (const key of CONVERTED_KEYS) {
      expect(source).toContain(`redirect('/equipment-financing?error=${key}')`);
    }
  });

  it('pins keys are kebab-case and specific (no bare/generic keys)', () => {
    const keyedRedirects = source.match(/redirect\('\/equipment-financing\?error=([a-z0-9-]+)'\)/g) ?? [];
    expect(keyedRedirects.length).toBeGreaterThanOrEqual(CONVERTED_KEYS.length);
    for (const match of keyedRedirects) {
      const key = match.match(/error=([a-z0-9-]+)/)![1];
      expect(key).not.toBe('error');
      expect(key).not.toBe('invalid');
      expect(key).not.toBe('failed');
    }
  });

  it('pins zero remaining throw new Error sites (no invariant crashes existed in this file)', () => {
    expect(source).not.toMatch(/throw new Error\(/);
  });

  it('pins no raw internal error passthrough reaches the operator', () => {
    expect(source).not.toMatch(/error\.message/);
    expect(source).not.toMatch(/instanceof Error \?/);
  });

  it('pins converted validation gate fires pre-write (before any withDbContext mutation block)', () => {
    const centsGate = source.indexOf('cents-integer-required');
    const sessionGate = source.indexOf('authenticated-session-required');
    const firstWrite = source.indexOf('await withDbContext({');
    expect(centsGate).toBeGreaterThan(-1);
    expect(sessionGate).toBeGreaterThan(-1);
    expect(centsGate).toBeLessThan(firstWrite);
    expect(sessionGate).toBeLessThan(firstWrite);
  });

  it('pins success-path redirect texture is preserved (actions remain redirect-shaped)', () => {
    expect(source).toContain('redirect(`/equipment-financing?acquisition=');
    expect(source).toContain('redirect(`/equipment-financing?delinquency=');
    expect(source).toContain('redirect(`/equipment-financing?recovery=');
    expect(source).toContain('redirect(`/equipment-financing?creditLoss=');
  });
});
