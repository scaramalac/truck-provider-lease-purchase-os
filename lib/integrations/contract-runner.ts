import { executeIdempotentIntegrationOperation, InMemoryIntegrationIdempotencyStore } from '@/lib/integrations/idempotency';
import { createMockIntegrationProviderAdapter, type MockProviderFixture } from '@/lib/integrations/mock-providers';
import type { IntegrationControlTotals, IntegrationProviderKey, IntegrationRequest } from '@/lib/integrations/contracts';
import { executeIntegrationOperationWithRetry } from '@/lib/integrations/retry-executor';

export type IntegrationContractCheck = {
  provider: IntegrationProviderKey;
  operation: 'health' | 'pull' | 'push' | 'reconcile';
  status: 'passed' | 'failed';
  synthetic: true;
  production: false;
  detail: string;
  controlTotals?: IntegrationControlTotals;
};

export type IntegrationContractRunReport = {
  syntheticOnly: true;
  production: false;
  providers: readonly IntegrationProviderKey[];
  checks: IntegrationContractCheck[];
  passed: boolean;
};

export const phase14IntegrationProviders = ['datatruck', 'eld_provider', 'gps_provider', 'accounting_system', 'electronic_signature', 'fuel_card'] as const;

function request(provider: IntegrationProviderKey, operation: IntegrationRequest['operation'], suffix: string): IntegrationRequest {
  return {
    provider,
    operation,
    environment: 'development',
    idempotencyKey: `phase14-contract-${provider}-${operation}-${suffix}`
  };
}

export async function runSyntheticIntegrationContractChecks(fixture: MockProviderFixture): Promise<IntegrationContractRunReport> {
  if (!fixture.syntheticOnly) throw new Error('integration contract runner requires an explicitly synthetic-only fixture');
  const checks: IntegrationContractCheck[] = [];
  const idempotencyStore = new InMemoryIntegrationIdempotencyStore();

  for (const provider of phase14IntegrationProviders) {
    const adapter = createMockIntegrationProviderAdapter(provider, fixture);
    const health = await adapter.health('development');
    checks.push({
      provider,
      operation: 'health',
      status: health.status === 'mock_ready' ? 'passed' : 'failed',
      synthetic: true,
      production: false,
      detail: `${health.status}; ${health.detail}`
    });

    if (adapter.capabilities.supportedOperations.includes('pull')) {
      const pullRequest = request(provider, 'pull', '001');
      const pullExecution = await executeIdempotentIntegrationOperation({
        store: idempotencyStore,
        scope: 'phase14-contract-runner',
        idempotencyKey: pullRequest.idempotencyKey,
        request: pullRequest,
        operation: () => executeIntegrationOperationWithRetry({ operation: () => adapter.pull(pullRequest) })
      });
      if (pullExecution.result.outcome === 'success') {
        checks.push({
          provider,
          operation: 'pull',
          status: 'passed',
          synthetic: true,
          production: false,
          detail: `${pullExecution.result.value.records.length} synthetic records through ${pullExecution.result.value.nextCursor}`,
          controlTotals: pullExecution.result.value.controlTotals
        });
        const reconcileRequest = { ...request(provider, 'reconcile', '001'), expectedControlTotals: pullExecution.result.value.controlTotals };
        const reconciliation = await adapter.reconcile(reconcileRequest);
        const passed = reconciliation.outcome === 'success' && reconciliation.value.matched;
        checks.push({
          provider,
          operation: 'reconcile',
          status: passed ? 'passed' : 'failed',
          synthetic: true,
          production: false,
          detail: reconciliation.outcome === 'success' ? (reconciliation.value.matched ? 'control totals matched' : reconciliation.value.differences.join('; ')) : reconciliation.failure.message,
          ...(reconciliation.outcome === 'success' ? { controlTotals: reconciliation.value.actual } : {})
        });
      } else {
        checks.push({ provider, operation: 'pull', status: 'failed', synthetic: true, production: false, detail: pullExecution.result.failure.message });
      }
    }

    if (adapter.capabilities.supportedOperations.includes('push')) {
      const entityType = adapter.capabilities.supportedEntityTypes[0] ?? 'integration_contract';
      const pushRequest = {
        ...request(provider, 'push', '001'),
        payload: { synthetic: true, nonProductionAcknowledgement: true, contract: 'phase14', provider, entityType }
      };
      const pushExecution = await executeIdempotentIntegrationOperation({
        store: idempotencyStore,
        scope: 'phase14-contract-runner',
        idempotencyKey: pushRequest.idempotencyKey,
        request: pushRequest,
        operation: () => executeIntegrationOperationWithRetry({ operation: () => adapter.push(pushRequest) })
      });
      checks.push({
        provider,
        operation: 'push',
        status: pushExecution.result.outcome === 'success' ? 'passed' : 'failed',
        synthetic: true,
        production: false,
        detail: pushExecution.result.outcome === 'success' ? `synthetic acknowledgement ${pushExecution.result.value.providerReference}` : pushExecution.result.failure.message
      });
    }
  }

  return {
    syntheticOnly: true,
    production: false,
    providers: phase14IntegrationProviders,
    checks,
    passed: checks.every((check) => check.status === 'passed')
  };
}
