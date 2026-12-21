import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type PerformanceEvidence = {
  syntheticOnly: boolean;
  iterations: number;
  concurrency: number;
  plannerStatisticsRefreshed: boolean;
  scope: string;
  thresholds: {
    serialP95Ms: number;
    concurrentP95Ms: number;
  };
  scale: Record<string, number>;
  results: {
    name: string;
    rows: number;
    iterations: number;
    concurrent: {
      iterations: number;
      concurrency: number;
      rows?: number;
    };
  }[];
};

describe('performance smoke evidence contract', () => {
  it('keeps committed evidence synthetic, scale-bound, and concurrency-aware', () => {
    const evidence = JSON.parse(readFileSync('docs/evidence/performance-smoke.json', 'utf8')) as PerformanceEvidence;

    expect(evidence.syntheticOnly).toBe(true);
    expect(evidence.scope).toContain('not production load certification');
    expect(evidence.plannerStatisticsRefreshed).toBe(true);
    expect(evidence.concurrency).toBeGreaterThan(1);
    expect(evidence.thresholds.serialP95Ms).toBeGreaterThan(0);
    expect(evidence.thresholds.concurrentP95Ms).toBeGreaterThan(evidence.thresholds.serialP95Ms);
    expect(evidence.scale.contractors).toBeGreaterThan(0);
    expect(evidence.scale.journal_lines).toBeGreaterThan(0);
    expect(evidence.results).toHaveLength(8);

    for (const result of evidence.results) {
      expect(result.iterations).toBe(evidence.iterations);
      expect(result.concurrent.iterations).toBe(evidence.iterations);
      expect(result.concurrent.concurrency).toBeGreaterThan(1);
      expect(result.concurrent.concurrency).toBeLessThanOrEqual(evidence.concurrency);
    }
  });
});
