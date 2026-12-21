import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { runSyntheticIntegrationContractChecks } from '@/lib/integrations/contract-runner';
import type { MockProviderFixture } from '@/lib/integrations/mock-providers';
import { executeIntegrationOperationWithRetry } from '@/lib/integrations/retry-executor';

const fixture = JSON.parse(readFileSync('scripts/fixtures/phase14-integration-providers.json', 'utf8')) as MockProviderFixture;

describe('synthetic integration contract runner', () => {
  it('runs health, supported transfer, and reconciliation checks for every Phase 14 provider', async () => {
    const report = await runSyntheticIntegrationContractChecks(fixture);
    expect(report.production).toBe(false);
    expect(report.providers).toEqual(['datatruck','eld_provider','gps_provider','accounting_system','electronic_signature','fuel_card','tms_provider']);
    expect(report.passed).toBe(true);
    expect(report.checks.filter((check) => check.operation === 'health')).toHaveLength(7);
    expect(report.checks.some((check) => check.provider === 'datatruck' && check.operation === 'pull' && check.status === 'passed')).toBe(true);
    expect(report.checks.some((check) => check.provider === 'gps_provider' && check.operation === 'reconcile' && check.status === 'passed')).toBe(true);
    expect(report.checks.some((check) => check.provider === 'accounting_system' && check.operation === 'push' && check.status === 'passed')).toBe(true);
    expect(report.checks.some((check) => check.provider === 'electronic_signature' && check.operation === 'push' && check.status === 'passed')).toBe(true);
    expect(report.checks.some((check) => check.provider === 'fuel_card' && check.operation === 'pull' && check.status === 'passed')).toBe(true);
    const fuelReconcile = report.checks.find((check) => check.provider === 'fuel_card' && check.operation === 'reconcile');
    expect(fuelReconcile?.status).toBe('passed');
    expect(fuelReconcile?.detail).toBe('positive control exact diff: fuel transaction fuel-phase14-transaction-unlinked-001 missing signed affirmative election linkage');
    expect(fuelReconcile?.controlTotals?.recordCount).toBe(5);
    expect(report.checks.some((check) => check.provider === 'tms_provider' && check.operation === 'pull' && check.status === 'passed')).toBe(true);
    expect(report.checks.some((check) => check.provider === 'tms_provider' && check.operation === 'reconcile' && check.status === 'passed')).toBe(true);
  });

  it('retries retryable operation results with capped application-owned delays', async () => {
    const delays: number[] = [];
    let attempts = 0;
    const result = await executeIntegrationOperationWithRetry({
      operation: async () => {
        attempts += 1;
        if (attempts === 1) return { outcome: 'retryable_failure' as const, synthetic: true as const, production: false as const, failure: { category: 'retryable' as const, code: 'temporary', message: 'temporary', retryAfterMs: 900 } };
        return { outcome: 'success' as const, synthetic: true as const, production: false as const, value: { accepted: true } };
      },
      policy: { maxAttempts: 3, baseDelayMs: 100, maxDelayMs: 250, backoffMultiplier: 2 },
      sleep: async (ms) => { delays.push(ms); }
    });
    expect(result.outcome).toBe('success');
    expect(attempts).toBe(2);
    expect(delays).toEqual([250]);
  });

  it('does not retry permanent operation failures', async () => {
    let attempts = 0;
    const result = await executeIntegrationOperationWithRetry({
      operation: async () => {
        attempts += 1;
        return { outcome: 'permanent_failure' as const, synthetic: true as const, production: false as const, failure: { category: 'permanent' as const, code: 'invalid', message: 'invalid' } };
      },
      sleep: async () => undefined
    });
    expect(result.outcome).toBe('permanent_failure');
    expect(attempts).toBe(1);
  });
});
