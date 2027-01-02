import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const actionSource = readFileSync('lib/actions/ancillary.ts', 'utf8');
const portalSource = readFileSync('app/portal/page.tsx', 'utf8');
const managementSource = readFileSync('app/(authenticated)/ancillary-revenue/page.tsx', 'utf8');

function literalThrowMessages() {
  return [...actionSource.matchAll(/throw new Error\(\s*(['"`])([^'"`]+)\1\s*\)/g)].map((match) => match[2]!);
}

describe('ancillary throw-refusal repair posture', () => {
  it('converts both extracted pre-write request-key validation crashes to keyed redirects', () => {
    expect(actionSource).toContain("redirect('/portal?ancillary_error=election-request-key-invalid')");
    expect(actionSource).toContain("ancillaryError('consent-request-key-invalid')");
    expect(actionSource).not.toContain("throw new Error('electionRequestKey is invalid')");
    expect(actionSource).not.toContain("throw new Error('consentRequestKey is invalid')");
    // The absent-key case is covered by the same keyed refusal rather than by
    // requiredString's redacted validation throw.
    expect(actionSource).toContain("optionalString(formData, 'electionRequestKey') ?? ''");
    expect(actionSource).toContain("optionalString(formData, 'consentRequestKey') ?? ''");
  });

  it('keeps literal throws reserved for invariant/machinery violations only', () => {
    // The byte-classified ancillary.ts extraction carries zero invariant sites today.
    // If a future machinery assertion is added, it may remain a throw, but validation,
    // authority, and existence refusal text may not re-enter digest texture.
    for (const message of literalThrowMessages()) {
      expect(message).toMatch(/^(Governed|Invariant violation|Impossible state)/);
    }
  });

  it('never returns or redirects raw internal error text to the operator', () => {
    expect(actionSource).not.toMatch(/message\s*:\s*error\.message\b/);
    expect(actionSource).not.toMatch(/return\s*\{[^;\n]*error\s+instanceof\s+Error\s*\?\s*error\.message/);
    expect(actionSource).not.toMatch(/redirect\([^\n]*(?:error\.message|String\(error|\$\{error)/);
    // Pattern-matching extraction for internal classification remains present and is
    // distinct from verbatim egress.
    expect(actionSource).toContain("includes('duplicate key')");
    expect(actionSource).toContain('redirectOnEnforcementError(error');
  });

  it('keeps unknown-key surface fallbacks outcome-uncertain and write-state-neutral', () => {
    expect(portalSource).toContain('portalAncillaryRefusalCopy[params.ancillary_error] ?? portalAncillaryRefusalFallback');
    const portalFallback = portalSource.match(/portalAncillaryRefusalFallback = '([^']+)'/);
    expect(portalFallback).toBeTruthy();
    expect(portalFallback![1]).toContain('Check your elections');
    expect(portalFallback![1]).toContain('before retrying');
    expect(portalFallback![1]).not.toContain('Nothing was saved');

    expect(managementSource).toContain('!ancillaryRefusalKeys.has(params.error)');
    expect(managementSource).toContain('!ancillaryOutcomeUncertainKeys.has(params.error)');
    const managementFallback = "This action&apos;s outcome could not be confirmed ({params.error}). Verify the record on this page before retrying.";
    expect(managementSource).toContain(managementFallback);
    expect(managementFallback).not.toContain('No record was written');
    expect(managementFallback).not.toContain('was recorded');
  });
});
