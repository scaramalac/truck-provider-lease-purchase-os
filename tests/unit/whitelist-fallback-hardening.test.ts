import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Constructional pin (wave-2A whitelist-fallback hardening, census completion 2027-01-01):
// texture-4 surfaces (operating-kpis, portal-agreements) previously rendered NOTHING for
// keys outside manually-synchronized whitelists — silence-by-drift construction. The
// hardening adds outcome-uncertain fallbacks; these atoms pin the construction so the
// silence texture cannot regress unnoticed.

describe('whitelist-gated silence construction hardening (wave-2A)', () => {
  it('operating-kpis: unknown keys resolve to the outcome-uncertain fallback, never null', () => {
    const source = readFileSync('app/(authenticated)/operating-kpis/page.tsx', 'utf8');
    expect(source).toContain('errorMessages[params.error] ?? kpiRefusalFallback');
    expect(source).not.toContain('errorMessages[params.error] ?? null');
    const fallback = source.match(/kpiRefusalFallback = '([^']+)'/);
    expect(fallback).toBeTruthy();
    expect(fallback![1]).not.toContain('Nothing was written');
    expect(fallback![1]).not.toContain('was recorded');
    expect(fallback![1]).toContain('before retrying');
  });

  it('portal-agreements: every error param family renders an outcome-uncertain fallback for unmapped keys', () => {
    const source = readFileSync('app/portal/agreements/page.tsx', 'utf8');
    // election_error fallback
    expect(source).toContain('electionErrorFallback');
    expect(source).toContain('outcome could not be confirmed');
    // signing_error unknown-key fallback
    expect(source).toContain('signingErrorUnknown');
    // consent_error non-exact fallback
    expect(source).toContain("params.consent_error && params.consent_error !== 'no-current-consent-grant'");
    // fallbacks never fabricate write state in either direction
    const fallbacks = [...source.matchAll(/outcome could not be confirmed[^<]*/g)].map((m) => m[0]);
    expect(fallbacks.length).toBeGreaterThanOrEqual(2);
    for (const copy of fallbacks) {
      expect(copy).not.toContain('Nothing was written');
      expect(copy).not.toContain('was recorded');
    }
  });

  it('keyed copy paths are unchanged — the exact-key machinery still resolves first', () => {
    const source = readFileSync('app/portal/agreements/page.tsx', 'utf8');
    expect(source).toContain("Object.prototype.hasOwnProperty.call(electionErrorMessages, params.election_error)");
    expect(source).toContain('signingOperatorMessage(params.signing_error)');
    const kpi = readFileSync('app/(authenticated)/operating-kpis/page.tsx', 'utf8');
    expect(kpi).toContain("'invalid-reporting-period': 'KPI validation failed: Reporting period does not match the selected mode.'");
  });
});
