import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { integrationControlTotals } from '@/lib/integrations/contracts';
import { executeIdempotentIntegrationOperation, InMemoryIntegrationIdempotencyStore } from '@/lib/integrations/idempotency';
import { createMockIntegrationProviderAdapter, type MockProviderFixture } from '@/lib/integrations/mock-providers';
import { integrationRetryDelayMs, shouldRetryIntegrationResult, syntheticIntegrationRetryPolicy } from '@/lib/integrations/retry';

const fixture = JSON.parse(readFileSync('scripts/fixtures/phase14-integration-providers.json', 'utf8')) as MockProviderFixture;

function request(provider: 'datatruck' | 'eld_provider' | 'gps_provider' | 'accounting_system' | 'electronic_signature', operation: 'pull' | 'push' | 'reconcile') {
  return { provider, operation, environment: 'development' as const, idempotencyKey: `phase14-${provider}-${operation}` };
}

describe('Phase 14 synthetic integration provider contracts', () => {
  it('declares mock-only capabilities without production activation or writeback', () => {
    for (const provider of ['datatruck','eld_provider','gps_provider','accounting_system','electronic_signature'] as const) {
      const adapter = createMockIntegrationProviderAdapter(provider, fixture);
      expect(adapter.capabilities.mockOnly).toBe(true);
      expect(adapter.capabilities.productionActivated).toBe(false);
      expect(adapter.capabilities.productionWritebackEnabled).toBe(false);
      expect(adapter.capabilities.idempotencyRequired).toBe(true);
    }
  });

  it('pulls deterministic synthetic fixture records with control totals and cursors', async () => {
    const adapter = createMockIntegrationProviderAdapter('datatruck', fixture);
    const result = await adapter.pull({ ...request('datatruck', 'pull'), entityType: 'freight_transaction' });
    if (result.outcome !== 'success') throw new Error('expected success');
    expect(result.value.records).toHaveLength(1);
    expect(result.value.records[0]?.payloadHash).toMatch(/^[0-9a-f]{64}$/);
    expect(result.value.nextCursor).toBe('cursor:1');
    expect(result.value.controlTotals.recordCount).toBe(1);
  });

  it('rejects operations outside declared capabilities instead of inventing provider behavior', async () => {
    const adapter = createMockIntegrationProviderAdapter('datatruck', fixture);
    const result = await adapter.push({ ...request('datatruck', 'push'), payload: { synthetic: true } });
    expect(result.outcome).toBe('permanent_failure');
    if (result.outcome !== 'success') expect(result.failure.code).toBe('operation_unsupported');
  });

  it('fails closed outside synthetic development use', async () => {
    const adapter = createMockIntegrationProviderAdapter('gps_provider', fixture);
    const result = await adapter.pull({ ...request('gps_provider', 'pull'), environment: 'production' });
    expect(result.outcome).toBe('permanent_failure');
    expect((await adapter.health('production')).status).toBe('disabled');
  });

  it('reconciles matching and mismatched control totals explicitly', async () => {
    const adapter = createMockIntegrationProviderAdapter('eld_provider', fixture);
    const pull = await adapter.pull(request('eld_provider', 'pull'));
    if (pull.outcome !== 'success') throw new Error('expected success');
    const matched = await adapter.reconcile({ ...request('eld_provider', 'reconcile'), expectedControlTotals: pull.value.controlTotals });
    if (matched.outcome !== 'success') throw new Error('expected success');
    expect(matched.value.matched).toBe(true);
    const mismatched = await adapter.reconcile({ ...request('eld_provider', 'reconcile'), expectedControlTotals: { ...pull.value.controlTotals, recordCount: 99 } });
    if (mismatched.outcome !== 'success') throw new Error('expected success');
    expect(mismatched.value.matched).toBe(false);
    expect(mismatched.value.differences.join(' ')).toMatch(/recordCount/);
  });

  it('accepts accounting pushes as deterministic synthetic acknowledgements only', async () => {
    const adapter = createMockIntegrationProviderAdapter('accounting_system', fixture);
    const result = await adapter.push({ ...request('accounting_system', 'push'), payload: { synthetic: true, journalBatch: 'phase14-test' } });
    if (result.outcome !== 'success') throw new Error('expected success');
    expect(result.value.providerReference).toMatch(/^synthetic-accounting_system-/);
    expect(result.production).toBe(false);
  });

  it('replays identical idempotent operations and rejects key reuse for changed requests', async () => {
    const store = new InMemoryIntegrationIdempotencyStore();
    let calls = 0;
    const input = { store, scope: 'phase14-test', idempotencyKey: 'phase14-idempotent-001', request: { amount: 100 }, operation: async () => { calls += 1; return { outcome: 'success' as const, synthetic: true as const, production: false as const, value: { accepted: true } }; } };
    const first = await executeIdempotentIntegrationOperation(input);
    const second = await executeIdempotentIntegrationOperation(input);
    expect(first.replayed).toBe(false);
    expect(second.replayed).toBe(true);
    expect(calls).toBe(1);
    await expect(executeIdempotentIntegrationOperation({ ...input, request: { amount: 101 } })).rejects.toThrow(/conflict/);
  });


  it('does not memoize retryable failures, so the same key can retry and succeed', async () => {
    const store = new InMemoryIntegrationIdempotencyStore();
    let calls = 0;
    const input = {
      store,
      scope: 'phase14-test',
      idempotencyKey: 'phase14-transient-001',
      request: { amount: 100 },
      operation: async () => {
        calls += 1;
        if (calls === 1) return { outcome: 'retryable_failure' as const, synthetic: true as const, production: false as const, failure: { category: 'retryable' as const, code: 'temporary', message: 'temporary' } };
        return { outcome: 'success' as const, synthetic: true as const, production: false as const, value: { accepted: true } };
      }
    };
    const first = await executeIdempotentIntegrationOperation(input);
    const second = await executeIdempotentIntegrationOperation(input);
    expect(first.result.outcome).toBe('retryable_failure');
    expect(second.result.outcome).toBe('success');
    expect(second.replayed).toBe(false);
    expect(calls).toBe(2);
    const third = await executeIdempotentIntegrationOperation(input);
    expect(third.replayed).toBe(true);
    expect(calls).toBe(2);
  });

  it('serializes concurrent same-key execution in the development store', async () => {
    const store = new InMemoryIntegrationIdempotencyStore();
    let calls = 0;
    const input = {
      store,
      scope: 'phase14-test',
      idempotencyKey: 'phase14-concurrent-001',
      request: { amount: 100 },
      operation: async () => {
        calls += 1;
        await new Promise((resolve) => setTimeout(resolve, 5));
        return { outcome: 'success' as const, synthetic: true as const, production: false as const, value: { accepted: true } };
      }
    };
    const [first, second] = await Promise.all([executeIdempotentIntegrationOperation(input), executeIdempotentIntegrationOperation(input)]);
    expect([first.replayed, second.replayed].sort()).toEqual([false, true]);
    expect(calls).toBe(1);
  });

  it('uses bounded application-owned retry decisions', () => {
    expect(integrationRetryDelayMs(syntheticIntegrationRetryPolicy, 1)).toBe(250);
    expect(integrationRetryDelayMs(syntheticIntegrationRetryPolicy, 3)).toBe(1000);
    expect(shouldRetryIntegrationResult({ outcome: 'retryable_failure', synthetic: true, production: false, failure: { category: 'retryable', code: 'temporary', message: 'temporary' } }, 2)).toBe(true);
    expect(shouldRetryIntegrationResult({ outcome: 'permanent_failure', synthetic: true, production: false, failure: { category: 'permanent', code: 'invalid', message: 'invalid' } }, 1)).toBe(false);
  });
});
