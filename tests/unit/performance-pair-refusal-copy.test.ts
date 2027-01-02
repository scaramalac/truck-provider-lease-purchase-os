import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Coverage-maintenance coupling instrument (wave-2A performance pair, census completion
// 2027-01-01): both management performance surfaces must stay exactly co-extensive with
// their emission keyspaces, and key-material-as-copy is prohibited. Drift fails at
// introduction time. Emission literals extracted from redirect sites targeting each surface.

function emissionKeys(surface: string): string[] {
  const keys = new Set<string>();
  for (const file of readdirSync('lib/actions')) {
    if (!file.endsWith('.ts')) continue;
    const source = readFileSync(`lib/actions/${file}`, 'utf8');
    for (const match of source.matchAll(new RegExp(`redirect\\(\\s*['\`]${surface.replace(/\//g, '\\/')}\\?error=([a-z0-9-]+)['\`]`, 'g'))) {
      keys.add(match[1]!);
    }
  }
  return [...keys].sort();
}

function mapKeys(pagePath: string, mapName: string): string[] {
  const source = readFileSync(pagePath, 'utf8');
  const block = source.match(new RegExp(`${mapName}[^\\{]*\\{([\\s\\S]*?)\\}`));
  if (!block) throw new Error(`${mapName} not found in ${pagePath}`);
  return [...new Set([...block[1]!.matchAll(/'([a-z0-9-]+)':/g)].map((m) => m[1]!))].sort();
}

describe('performance pair refusal narration coverage (wave-2A)', () => {
  it('performance: banner map exactly co-extensive with the emission keyspace — stale keys pruned', () => {
    const emitted = emissionKeys('/performance');
    const mapped = mapKeys('app/(authenticated)/performance/page.tsx', 'performanceErrorBanners');
    expect(mapped).toEqual(emitted);
    expect(emitted.length, 'census: exactly 26 emitted keys').toBe(26);
  });

  it('performance-analytics: keyed map exactly co-extensive, raw-key echo eliminated', () => {
    const emitted = emissionKeys('/performance/analytics');
    const mapped = mapKeys('app/(authenticated)/performance/analytics/page.tsx', 'analyticsRefusalCopy');
    expect(mapped).toEqual(emitted);
    expect(emitted.length, 'census: exactly 5 emitted keys').toBe(5);
    const source = readFileSync('app/(authenticated)/performance/analytics/page.tsx', 'utf8');
    expect(source, 'key-material-as-copy must not regress').not.toContain("params.error.replaceAll('-', ' ')");
  });

  it('both fallbacks are the outcome-uncertain class — universally truthful for unknown paths', () => {
    const analytics = readFileSync('app/(authenticated)/performance/analytics/page.tsx', 'utf8');
    const fallback = analytics.match(/analyticsRefusalFallback = '([^']+)'/);
    expect(fallback).toBeTruthy();
    expect(fallback![1]).not.toContain('Nothing was written');
    expect(fallback![1]).not.toContain('was recorded');
    expect(fallback![1]).toContain('before retrying');
    const performance = readFileSync('app/(authenticated)/performance/page.tsx', 'utf8');
    const perfFallback = performance.match(/performanceErrorBanners\[params\.error\] \?\? '([^']+)'/);
    expect(perfFallback, 'performance truthy-gate fallback present').toBeTruthy();
    expect(perfFallback![1]).not.toContain('Nothing was written');
  });
});
