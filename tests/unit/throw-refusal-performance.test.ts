import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Static-analysis instrument for the throw-refusal tranche repair of
 * lib/actions/performance.ts. No database access.
 *
 * Byte-classification of the file's 15 extracted throw sites:
 *  - numeric-policy input validation (mixed pre-write/intra-write depending on
 *    which numericField invocation refuses; the enclosing withDbContext is
 *    transactional, so redirect-control-flow rollback prevents partial state);
 *  - source-policy existence, category-weight totals, coverage ordering,
 *    subject/driver population, recency ordering, and transition-state gates:
 *    refusal-definite pre-write operator-correctable validation;
 *  - enabled-metric/category equality in draft creation: refusal-definite
 *    operator-correctable validation detected intra-write, still atomic under
 *    withDbContext rollback;
 *  - policy-version existence, submit/approve/reject state, creator/approver
 *    independence, and stale-transition gates: refusal-definite existence,
 *    authority, or concurrency refusals.
 *
 * Zero sites were invariant/machinery crashes. All 15 converted to keyed
 * redirects on /performance, the nearest performance surface that renders
 * unknown keys through a structural fallback; the policy workspace itself does
 * not consume error params and surface surgery is outside this tranche's scope.
 */

const source = readFileSync(join(process.cwd(), 'lib/actions/performance.ts'), 'utf8');
const dbSource = readFileSync(join(process.cwd(), 'lib/db.ts'), 'utf8');

const CONVERTED_KEYS = [
  'invalid-policy-numeric-input',
  'policy-source-version-not-found',
  'policy-category-weights-total-100',
  'provisional-coverage-below-standard-required',
  'performance-subject-population-required',
  'driver-population-required',
  'recency-weights-non-increasing-required',
  'enabled-metric-points-must-match-category-weight',
  'performance-policy-version-not-found',
  'only-draft-policy-versions-can-be-submitted',
  'policy-configuration-totals-invalid',
  'policy-version-not-pending-approval',
  'independent-policy-approval-required',
  'only-draft-or-pending-policy-versions-can-be-rejected',
  'stale-or-missing-performance-policy-version'
] as const;

describe('throw-refusal repair — lib/actions/performance.ts', () => {
  it('pins every converted refusal-definite gate to its registered keyed redirect', () => {
    for (const key of CONVERTED_KEYS) {
      expect(source).toContain(`redirect('/performance?error=${key}')`);
    }
  });

  it('pins exactly the 15 converted keys and kebab-case specificity', () => {
    expect(CONVERTED_KEYS.length).toBe(15);
    for (const key of CONVERTED_KEYS) {
      expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)+$/);
      expect(key).not.toBe('error');
      expect(key).not.toBe('invalid');
      expect(key).not.toBe('failed');
    }
  });

  it('pins zero remaining throw sites because no invariant/machinery crashes existed in this file', () => {
    expect(source).not.toMatch(/throw new Error\(/);
    expect(source).not.toMatch(/\bthrow\b/);
  });

  it('pins no raw internal error passthrough reaches the operator', () => {
    expect(source).not.toMatch(/error\.message/);
    expect(source).not.toMatch(/instanceof Error \?/);
    expect(source).not.toMatch(/return[^;\n]*error\b/);
  });

  it('pins the intra-write validation conversions remain atomic through withDbContext rollback', () => {
    expect(dbSource).toContain("await client.query('begin')");
    expect(dbSource).toContain("await client.query('commit')");
    expect(dbSource).toMatch(/catch \(error\) \{\s*await client\.query\('rollback'\);\s*throw error;/);
    const metricInsert = source.indexOf('insert into performance_metric_definitions');
    const metricGate = source.indexOf('enabled-metric-points-must-match-category-weight');
    expect(metricInsert).toBeGreaterThan(-1);
    expect(metricGate).toBeGreaterThan(metricInsert);
  });

  it('pins representative pre-write validation and authority gates before their mutation boundary', () => {
    const draftInsert = source.indexOf('insert into performance_scorecard_policy_versions');
    for (const key of [
      'policy-source-version-not-found',
      'policy-category-weights-total-100',
      'provisional-coverage-below-standard-required',
      'performance-subject-population-required',
      'driver-population-required',
      'recency-weights-non-increasing-required'
    ]) {
      expect(source.indexOf(key)).toBeGreaterThan(-1);
      expect(source.indexOf(key)).toBeLessThan(draftInsert);
    }

    const transitionUpdate = source.indexOf('update performance_scorecard_policy_versions set status');
    for (const key of [
      'performance-policy-version-not-found',
      'only-draft-policy-versions-can-be-submitted',
      'policy-configuration-totals-invalid',
      'policy-version-not-pending-approval',
      'independent-policy-approval-required',
      'only-draft-or-pending-policy-versions-can-be-rejected'
    ]) {
      expect(source.indexOf(key)).toBeGreaterThan(-1);
      expect(source.indexOf(key)).toBeLessThan(transitionUpdate);
    }
  });

  it('pins success-path redirect texture is preserved', () => {
    expect(source).toContain("redirect('/performance/policy?draft=created')");
    expect(source).toContain("redirect('/performance/policy?policy=updated')");
    expect(source).toContain("redirect(`/portal/performance?dispute=");
    expect(source).toContain('redirect(safeReturnPath(formData.get(\'returnPath\')))');
  });
});
