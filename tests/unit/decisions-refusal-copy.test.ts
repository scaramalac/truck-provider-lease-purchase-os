import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// wave-2A administration/decisions refusal-copy instrument — machine-verified co-extensivity
// between the emission keyspace (lib/actions/decisions.ts) and the whitelist set, plus
// copy truthfulness pins per the PR212 two-class doctrine: refusal-definite copy may assert
// "No record was written"; the unknown-key fallback must never assert write state.

const actionSrc = readFileSync('lib/actions/decisions.ts', 'utf8');
const pageSrc = readFileSync('app/(authenticated)/administration/decisions/page.tsx', 'utf8');

function emissionKeys(): Set<string> {
  const keys = new Set<string>();
  for (const m of actionSrc.matchAll(/decisions\?error=([a-z0-9-]+)/g)) keys.add(m[1]!);
  // the dynamic channel: `return { error: '...' as const }` literals flow through line 46 redirect
  for (const m of actionSrc.matchAll(/error: '([a-z0-9-]+)' as const/g)) keys.add(m[1]!);
  return keys;
}

function setKeys(): Set<string> {
  const m = pageSrc.match(/decisionRefusalKeys = new Set\(\[([\s\S]*?)\]\)/);
  expect(m, 'whitelist declaration missing').toBeTruthy();
  return new Set([...m![1]!.matchAll(/'([a-z0-9-]+)'/g)].map((x) => x[1]!));
}

describe('DECISIONS-REFUSAL-COPY: emission/rendering co-extensivity + two-class truthfulness', () => {
  it('DECISIONS-RC-P1-EXACT-COEXTENSIVITY', () => {
    const emissions = emissionKeys();
    const whitelist = setKeys();
    expect(emissions.size).toBeGreaterThan(0);
    const unmapped = [...emissions].filter((k) => !whitelist.has(k));
    const unemitted = [...whitelist].filter((k) => !emissions.has(k));
    expect(unmapped, `emitted but unmapped: ${unmapped.join(',')}`).toEqual([]);
    expect(unemitted, `whitelisted but never emitted (drift): ${unemitted.join(',')}`).toEqual([]);
  });

  it('DECISIONS-RC-P2-DEFINITE-COPY-TRUTHFUL', () => {
    expect(pageSrc).toContain('Decision update rejected ({params.error}). No record was written.');
    expect(pageSrc).toContain('decisionRefusalKeys.has(params.error)');
  });

  it('DECISIONS-RC-P3-UNKNOWN-KEY-FALLBACK-UNCERTAIN-CLASS', () => {
    // the fallback must exist and must never assert write state in either direction
    expect(pageSrc).toContain('!decisionRefusalKeys.has(params.error)');
    expect(pageSrc).toContain('outcome could not be confirmed');
    expect(pageSrc).toContain('verify the decision record on this page before retrying');
    const fallbackIdx = pageSrc.indexOf('outcome could not be confirmed');
    const fallbackRegion = pageSrc.slice(fallbackIdx, fallbackIdx + 400);
    expect(fallbackRegion).not.toContain('No record was written');
    expect(fallbackRegion).not.toMatch(/was written|was saved|was not written/i);
  });
});
