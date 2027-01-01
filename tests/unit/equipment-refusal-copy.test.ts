import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Coverage-maintenance coupling instrument (wave-2A equipment surface, census completion
// 2027-01-01): the equipment surface copy map must stay exactly co-extensive with the
// emission keyspace — the pre-repair catch-all asserted a fabricated concurrency cause
// for half the keyspace, and drift must now fail at introduction time. Emission literals
// extracted from redirect sites targeting /equipment?error= across lib/actions.

function emissionKeys(): string[] {
  const keys = new Set<string>();
  for (const file of readdirSync('lib/actions')) {
    if (!file.endsWith('.ts')) continue;
    const source = readFileSync(`lib/actions/${file}`, 'utf8');
    for (const match of source.matchAll(/redirect\(\s*['`]\/equipment\?error=([a-z0-9-]+)['`]/g)) {
      keys.add(match[1]!);
    }
  }
  return [...keys].sort();
}

function mappedKeys(): string[] {
  const source = readFileSync('app/(authenticated)/equipment/page.tsx', 'utf8');
  const block = source.match(/equipmentRefusalCopy: Record<string, string> = \{([\s\S]*?)\};/);
  if (!block) throw new Error('equipmentRefusalCopy map not found in equipment page');
  return [...block[1]!.matchAll(/^\s*'([a-z0-9-]+)':/gm)].map((m) => m[1]!).sort();
}

describe('equipment refusal narration coverage (wave-2A)', () => {
  it('copy map is exactly co-extensive with the emission keyspace — zero unmapped, zero stale', () => {
    expect(mappedKeys()).toEqual(emissionKeys());
    expect(emissionKeys().length, 'census: exactly 6 emitted keys').toBe(6);
  });

  it('no copy fabricates cause or write state — the pre-repair dishonesty genus stays closed', () => {
    const source = readFileSync('app/(authenticated)/equipment/page.tsx', 'utf8');
    const block = source.match(/equipmentRefusalCopy: Record<string, string> = \{([\s\S]*?)\};/)![1]!;
    // input-validation and existence keys must not assert the concurrency cause
    for (const key of ['invalid-equipment-dates', 'invalid-equipment-event', 'missing-assignment']) {
      const entry = block.match(new RegExp(`'${key}': '([^']+)'`));
      expect(entry, `${key} copy present`).toBeTruthy();
      expect(entry![1]).not.toContain('conflicting active assignment');
    }
    // the concurrency key keeps the accurate cause
    expect(block).toContain("'assignment-conflict': 'Assignment rejected. The equipment already has a conflicting active assignment.'");
  });

  it('fallback copy is the outcome-uncertain class — universally truthful for unknown paths', () => {
    const source = readFileSync('app/(authenticated)/equipment/page.tsx', 'utf8');
    const fallback = source.match(/equipmentRefusalFallback = '([^']+)'/);
    expect(fallback).toBeTruthy();
    expect(fallback![1]).not.toContain('conflicting active assignment');
    expect(fallback![1]).not.toContain('Nothing was written');
    expect(fallback![1]).toContain('before retrying');
  });
});
