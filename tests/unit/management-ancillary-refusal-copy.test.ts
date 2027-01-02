import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Coverage-maintenance coupling instrument (wave-2A RN-REV management surface,
// replicating the PR212 portal instrument): the management ancillary-revenue surface
// refusal keyspace must stay exactly co-extensive with the emission keyspace in
// lib/actions/ancillary.ts — angel's census (2027-01-01) proved the outcome-missing
// family of exactly 11 keys was silently unmapped while reviewers assumed coverage
// was mechanical (census-deception genus entry six: only the invalid-* family is
// mechanically covered by the regex fallback). This census is mechanically diffable:
// emission literals extracted from ancillaryError(...) sites, coverage keys extracted
// from the two classified sets in the page source. Drift fails at introduction time.

function emissionKeys(): string[] {
  const source = readFileSync('lib/actions/ancillary.ts', 'utf8');
  return [...new Set([...source.matchAll(/ancillaryError\('([a-z0-9-]+)'\)/g)].map((m) => m[1]!))].sort();
}

function setKeys(setName: string): string[] {
  const source = readFileSync('app/(authenticated)/ancillary-revenue/page.tsx', 'utf8');
  const block = source.match(new RegExp(`${setName} = new Set\\(\\[([\\s\\S]*?)\\]\\)`));
  if (!block) throw new Error(`${setName} set not found in ancillary-revenue page`);
  return [...new Set([...block[1]!.matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1]!))].sort();
}

describe('management ancillary refusal narration coverage (wave-2A RN-REV)', () => {
  it('the two classified sets are exactly co-extensive with the emitted-literal keyspace — zero unmapped, zero stale', () => {
    // The invalid-* template-generated family is unbounded but mechanically covered by the
    // regex fallback; invalid-* literals that ARE emitted as literals must still classify.

    const emitted = emissionKeys();
    const definite = setKeys('ancillaryRefusalKeys');
    const uncertain = setKeys('ancillaryOutcomeUncertainKeys');
    const overlap = definite.filter((key) => uncertain.includes(key));
    expect(overlap, 'a key cannot be both refusal-definite and outcome-uncertain').toEqual([]);
    expect([...definite, ...uncertain].sort()).toEqual(emitted);
  });

  it('the outcome-uncertain class contains exactly the mutation-anomaly and retry-collision families', () => {
    const uncertain = setKeys('ancillaryOutcomeUncertainKeys');
    const emitted = emissionKeys();
    const outcomeMissing = emitted.filter((key) => key.endsWith('-outcome-missing'));
    expect(emitted.length, 'management ancillary emitted literals after reconciliation-outcome repair').toBe(93);
    const retryCollision = emitted.filter((key) => key.includes('key-conflict') || key.includes('retry-outcome'));
    expect(uncertain).toEqual([...outcomeMissing, ...retryCollision].sort());
    expect(outcomeMissing.length, 'outcome-missing family including consent reconciliation').toBe(12);
  });

  it('outcome-uncertain copy never fabricates write state in either direction', () => {
    const source = readFileSync('app/(authenticated)/ancillary-revenue/page.tsx', 'utf8');
    const render = source.match(/ancillaryOutcomeUncertainKeys\.has\(params\.error\) \? <p[^>]*>([^<]+)<\/p>/);
    expect(render, 'outcome-uncertain rendering present').toBeTruthy();
    const copy = render![1]!;
    expect(copy).not.toContain('No record was written');
    expect(copy).not.toContain('was recorded');
    expect(copy).toContain('could not be confirmed');
    expect(copy).toContain('before retrying');
  });

  it('the unknown-key fallback is the outcome-uncertain class — universally truthful for unmapped paths', () => {
    const source = readFileSync('app/(authenticated)/ancillary-revenue/page.tsx', 'utf8');
    const fallback = source.match(/!ancillaryOutcomeUncertainKeys\.has\(params\.error\)[^?]+\? <p[^>]*>([^<]+)<\/p>/);
    expect(fallback, 'unknown-key fallback rendering present').toBeTruthy();
    const copy = fallback![1]!;
    expect(copy).not.toContain('No record was written');
    expect(copy).toContain('could not be confirmed');
  });

  it('severe live-silence repair: consent reconciliation emits the consumable evidence id, never the dead recorded literal', () => {
    const action = readFileSync('lib/actions/ancillary.ts', 'utf8');
    const page = readFileSync('app/(authenticated)/ancillary-revenue/page.tsx', 'utf8');
    expect(action).toContain('consentReconciliationId = reconciliation.id');
    expect(action).toContain('redirect(`/ancillary-revenue?consentReconciliation=${encodeURIComponent(consentReconciliationId)}`)');
    expect(action).not.toContain('consent_reconciliation=recorded');
    expect(action).toContain("ancillaryError('consent-reconciliation-outcome-missing')");
    expect(page).toContain('params.consentReconciliation');
    expect(page).toContain("'consent-reconciliation-outcome-missing'");
  });
});
