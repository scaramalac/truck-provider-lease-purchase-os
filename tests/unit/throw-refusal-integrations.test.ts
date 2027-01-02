import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Static-analysis instrument for the throw-refusal tranche repair of
 * lib/actions/integrations.ts. Byte-classification of the file's 4 throw sites:
 *
 *  1. 'CSV file is required' — pre-write input-validation gate, uncaught digest.
 *     Converted to keyed redirect csvError=csv-file-required.
 *  2. 'Only CSV files are supported' — pre-write input-validation gate.
 *     Converted to csvError=csv-file-type-invalid.
 *  3. 'CSV exceeds the 5 MB foundation limit' — pre-write input-validation gate.
 *     Converted to csvError=csv-file-too-large.
 *  4. 'Development integration connection is not registered' — refusal-definite
 *     existence gate: fires only when the update matched zero rows (no write
 *     occurred; the audit insert never ran). The throw is retained as the
 *     internal signal inside the governed callback and converted at the catch
 *     boundary via exact-whitelist match to configError=connection-not-registered.
 *
 * No invariant/machinery crashes exist in this file; the residual `throw error`
 * re-throw is the deliberate non-whitelisted digest path for machinery failures,
 * which must stay loud internally and never reach the operator as raw text.
 *
 * Pins:
 *  - every converted keyed redirect is present with its registered kebab-case key;
 *  - the exact-whitelist conversion shape at the configure catch boundary;
 *  - no verbatim error.message egress reaches the operator (pattern-matching
 *    extraction for internal classification is permitted; interpolation into
 *    redirect copy or operator-visible returns is not);
 *  - step-up carve-outs and redirectOnEnforcementError channels are preserved;
 *  - validation gates fire pre-write (before the first withDbContext block).
 */

const source = readFileSync(join(process.cwd(), 'lib/actions/integrations.ts'), 'utf8');

const CONVERTED_CSV_KEYS = [
  'csv-file-required',
  'csv-file-type-invalid',
  'csv-file-too-large'
] as const;

describe('throw-refusal repair — lib/actions/integrations.ts', () => {
  it('pins every converted pre-write CSV validation gate redirects with its registered key', () => {
    for (const key of CONVERTED_CSV_KEYS) {
      expect(source).toContain(`redirect('/integrations?csvError=${key}')`);
    }
  });

  it('pins converted CSV validation gates fire pre-write (before any withDbContext mutation block)', () => {
    const firstWrite = source.indexOf('await withDbContext({');
    expect(firstWrite).toBeGreaterThan(-1);
    for (const key of CONVERTED_CSV_KEYS) {
      const gate = source.indexOf(`csvError=${key}`);
      expect(gate).toBeGreaterThan(-1);
      expect(gate).toBeLessThan(firstWrite);
    }
  });

  it('pins the existence-gate conversion is exact-whitelist matched at the catch boundary', () => {
    expect(source).toContain(
      "error.message === 'Development integration connection is not registered'"
    );
    expect(source).toContain("redirect('/integrations?configError=connection-not-registered')");
  });

  it('pins keyed refusal redirects use specific kebab-case keys (no bare/generic keys)', () => {
    const keyed = source.match(/redirect\('\/integrations\?(csvError|configError|error)=([a-z0-9-]+)'\)/g) ?? [];
    expect(keyed.length).toBeGreaterThanOrEqual(4);
    for (const match of keyed) {
      const key = match.match(/=([a-z0-9-]+)'\)/)![1];
      expect(key).not.toBe('error');
      expect(key).not.toBe('invalid');
      expect(key).not.toBe('failed');
    }
  });

  it('pins no verbatim raw internal error passthrough reaches the operator', () => {
    // error.message may be used ONLY for exact-match/startsWith internal
    // classification — never interpolated into redirect copy or returned.
    expect(source).not.toMatch(/\$\{\s*(error|message)\b/);
    expect(source).not.toMatch(/return[^;]*error\.message/);
    expect(source).not.toMatch(/redirect\([^'`)][^)]*error\.message/);
    // every error.message reference must be exact-match whitelist classification
    // or assignment into a local classifier variable — never egress
    const uses = source.match(/error\.message[^\n]*/g) ?? [];
    expect(uses.length).toBeGreaterThanOrEqual(1);
    for (const use of uses) {
      expect(use).toMatch(/error\.message\s*(===|!==|:)/);
    }
    // the classifier variable itself is used only for prefix classification,
    // and the constant fallback in the ternary never carries internals
    expect(source).toContain("message.startsWith('Missing required CSV headers: ')");
    expect(source).not.toMatch(/redirect\(`[^`]*\$\{[^}]*message/);
    expect(source).not.toMatch(/return\s+message\b/);
  });

  it('pins internal-classification extraction for CSV failures remains keyed on egress', () => {
    expect(source).toContain("redirect('/integrations?csvError=missing-required-headers')");
    expect(source).toContain("redirect('/integrations?csvError=csv-validation-failed')");
  });

  it('pins step-up carve-outs are preserved on every ceremony action', () => {
    const carveOuts = source.match(/redirect\('\/integrations\?error=privileged-step-up-required'\)/g) ?? [];
    expect(carveOuts.length).toBe(5);
  });

  it('pins redirectOnEnforcementError channel is preserved for DB-enforcement errors', () => {
    expect(source).toContain('redirectOnEnforcementError(error');
    expect(source).toContain('isDbEnforcementError(error)');
  });

  it('pins no unconditional invariant crash remains converted — residual rethrow stays loud internally', () => {
    // the configure catch must still rethrow non-whitelisted internals as digests
    expect(source).toMatch(/if \(error instanceof Error && error\.message === 'Development integration connection is not registered'\) redirect\('\/integrations\?configError=connection-not-registered'\);\n\s*throw error;/);
  });

  it('pins the only remaining throw-new-Error site is the whitelisted existence-gate signal', () => {
    const throws = source.match(/throw new Error\('([^']+)'\)/g) ?? [];
    expect(throws).toEqual(["throw new Error('Development integration connection is not registered')"]);
  });

  it('pins success-path redirect texture is preserved (actions remain redirect-shaped)', () => {
    expect(source).toContain('redirect(`/integrations?batch=${result.batchReference}&duplicates=${result.duplicateCount}`)');
    expect(source).toContain('redirect(`/integrations?processed=');
    expect(source).toContain('redirect(`/integrations?reviewed=');
    expect(source).toContain('redirect(`/integrations?approved=');
    expect(source).toContain('redirect(`/integrations?configured=');
  });
});
