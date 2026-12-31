import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Coverage-maintenance coupling instrument (arman additive registration, wave-2A):
// the portal consent-ceremony refusal copy map must stay co-extensive with the
// emission keyspace in lib/actions/ancillary.ts — an unmapped future failure mode
// would otherwise silently degrade to the fallback. This census is mechanically
// diffable: emission literals extracted from redirect sites, map keys extracted
// from the portal page source. Drift fails the test at introduction time, not at
// the next refusal-legibility census.

function emissionKeys(): string[] {
  const source = readFileSync('lib/actions/ancillary.ts', 'utf8');
  return [...new Set([...source.matchAll(/ancillary_error=([a-z-]+)/g)].map((m) => m[1]!))].sort();
}

function mappedKeys(): string[] {
  const source = readFileSync('app/portal/page.tsx', 'utf8');
  const mapBlock = source.match(/portalAncillaryRefusalCopy: Record<string, string> = \{([\s\S]*?)\};/);
  if (!mapBlock) throw new Error('portalAncillaryRefusalCopy map not found in portal page');
  return [...mapBlock[1]!.matchAll(/^\s*'([a-z-]+)':/gm)].map((m) => m[1]!).sort();
}

describe('portal ancillary refusal narration coverage', () => {
  it('copy map is exactly co-extensive with the emission keyspace — zero unmapped, zero stale', () => {
    const emitted = emissionKeys();
    const mapped = mappedKeys();
    expect(mapped).toEqual(emitted);
  });

  it('outcome-uncertain copy never fabricates write state', () => {
    const source = readFileSync('app/portal/page.tsx', 'utf8');
    for (const key of ['duplicate-election-key-conflict', 'election-retry-outcome-not-found']) {
      const entry = source.match(new RegExp(`'${key}': '([^']+)'`));
      expect(entry, `${key} copy present`).toBeTruthy();
      // outcome-uncertain class: must direct to the contractor's own record, must not
      // assert the write did or did not happen.
      expect(entry![1]).toContain('Check your elections');
      expect(entry![1]).not.toContain('Nothing was saved');
    }
  });

  it('fallback copy is the outcome-uncertain class — universally truthful for unknown paths', () => {
    const source = readFileSync('app/portal/page.tsx', 'utf8');
    const fallback = source.match(/portalAncillaryRefusalFallback = '([^']+)'/);
    expect(fallback).toBeTruthy();
    expect(fallback![1]).not.toContain('Nothing was saved');
    expect(fallback![1]).toContain('Check your elections');
  });
});
