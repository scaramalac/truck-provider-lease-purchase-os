import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Static byte instrument for the wave-2A throw-refusal repair of
// lib/actions/performance-operations.ts. No database or server runtime is touched:
// this pins emission texture directly from the action source.

const source = readFileSync('lib/actions/performance-operations.ts', 'utf8');

const operationsRefusalKeys = [
  'attributable-preventability-required',
  'score-inclusion-requires-substantiated-complaint',
  'load-offer-not-found',
  'protected-refusal-not-attributable-failure',
  'compliance-evidence-not-verified',
  'exemption-reason-required'
] as const;

const screeningRefusalKeys = [
  'legal-ineligibility-requires-compliance-authority',
  'performance-driver-not-found'
] as const;

const convertedInputKeys = [
  'invalid-performance-review-input',
  'invalid-qualification-status-input'
] as const;

const retiredDigestCopy = [
  'attributable equipment findings require a preventability determination',
  'only substantiated complaints can be score-included',
  'performance load offer not found',
  'protected or safety refusals cannot be marked attributable failures',
  'completion or missed-status scoring evidence must be verified before confirmation',
  'exempt, outage and not-applicable statuses require a reason',
  'legal ineligibility status requires authorized compliance review',
  'performance driver not found'
] as const;

describe('performance-operations throw-refusal repair (wave-2A)', () => {
  it('converts all eight census-classified refusal-definite throws to keyed redirects', () => {
    for (const key of operationsRefusalKeys) {
      expect(source, `operations refusal key ${key}`).toContain(`performanceErrorPath(formData.get('returnPath'), '${key}')`);
    }
    for (const key of screeningRefusalKeys) {
      expect(source, `screening refusal key ${key}`).toContain(`/performance/screening?error=${key}`);
    }
    for (const copy of retiredDigestCopy) {
      expect(source, `retired digest copy: ${copy}`).not.toContain(copy);
    }
  });

  it('pins the byte-classification: zero invariant/machinery throw sites exist in this file', () => {
    // The census classification found no invariant crashes here. Because every
    // refusal-definite site is keyed, any future literal throw is new machinery
    // surface and must be classified deliberately rather than drift in silently.
    expect(source.match(/throw new Error\(/g) ?? []).toEqual([]);
  });

  it('keeps malformed-form input refusals keyed instead of zod digest crashes', () => {
    expect(source).toContain('safeParse(Object.fromEntries(formData))');
    expect(source).not.toContain('.parse(Object.fromEntries(formData))');
    for (const key of convertedInputKeys) {
      expect(source, `input refusal key ${key}`).toContain(key);
    }
    expect(source.match(/invalid-performance-review-input/g) ?? []).toHaveLength(5);
  });

  it('carries no raw error passthrough or write-state-asserting fallback copy', () => {
    expect(source).not.toContain('error.message');
    expect(source).not.toMatch(/error\s+instanceof\s+Error\s*\?\s*error\.message/);
    expect(source).not.toContain('Nothing was written');
    expect(source).not.toContain('No changes were saved');
    expect(source).not.toContain('The record was not written');
    expect(source).not.toContain('was recorded');
  });
});
