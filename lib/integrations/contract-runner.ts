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

export const phase14IntegrationProviders = ['datatruck', 'eld_provider', 'gps_provider', 'accounting_system', 'electronic_signature', 'fuel_card', 'tms_provider'] as const;

function request(provider: IntegrationProviderKey, operation: IntegrationRequest['operation'], suffix: string): IntegrationRequest {
  return {
    provider,
    operation,
    environment: 'development',
    idempotencyKey: `phase14-contract-${provider}-${operation}-${suffix}`
  };
}

const fuelElectionPositiveControlDifference = 'fuel transaction fuel-phase14-transaction-unlinked-001 missing signed affirmative election linkage';

function isFuelElectionPositiveControlFixture(fixture: MockProviderFixture) {
  const records = fixture.providers.fuel_card?.records ?? [];
  const linkedTransaction = records.find((record) => record.entityType === 'fuel_transaction' && record.externalRecordId === 'fuel-phase14-transaction-linked-001');
  const unlinkedTransaction = records.find((record) => record.entityType === 'fuel_transaction' && record.externalRecordId === 'fuel-phase14-transaction-unlinked-001');
  const linkedElection = records.find((record) => record.entityType === 'settlement_deduction_linkage' && record.payload.fuelTransactionExternalRecordId === 'fuel-phase14-transaction-linked-001');
  const unlinkedElection = records.find((record) => record.entityType === 'settlement_deduction_linkage' && record.payload.fuelTransactionExternalRecordId === 'fuel-phase14-transaction-unlinked-001');
  if (!linkedTransaction || !unlinkedTransaction || !linkedElection || unlinkedElection) return false;
  return linkedTransaction.payload.deriveSettlementDeduction === true
    && unlinkedTransaction.payload.deriveSettlementDeduction === true
    && linkedElection.payload.contractorExternalRecordId === linkedTransaction.payload.cardholderExternalRecordId
    && linkedElection.payload.serviceExternalRecordId === 'fuel_card'
    && linkedElection.payload.electionSignedAffirmatively === true
    && linkedElection.payload.amountCents === linkedTransaction.payload.amountCents;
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
        const settlementDeductionLinkages = provider === 'fuel_card'
          ? (fixture.providers.fuel_card?.records ?? [])
            .filter((record) => record.entityType === 'settlement_deduction_linkage')
            .map((record) => ({ ...record.payload }))
          : null;
        const reconcileRequest = {
          ...request(provider, 'reconcile', '001'),
          expectedControlTotals: pullExecution.result.value.controlTotals,
          ...(settlementDeductionLinkages ? { payload: { settlementDeductionLinkages } } : {})
        };
        const reconciliation = await adapter.reconcile(reconcileRequest);
        const proveFuelElectionPositiveControl = provider === 'fuel_card' && isFuelElectionPositiveControlFixture(fixture);
        const exactFuelPositiveControl = reconciliation.outcome === 'success'
          && !reconciliation.value.matched
          && reconciliation.value.differences.length === 1
          && reconciliation.value.differences[0] === fuelElectionPositiveControlDifference;
        const passed = reconciliation.outcome === 'success' && (proveFuelElectionPositiveControl ? exactFuelPositiveControl : reconciliation.value.matched);
        const detail = reconciliation.outcome === 'success'
          ? proveFuelElectionPositiveControl
            ? exactFuelPositiveControl
              ? `positive control exact diff: ${fuelElectionPositiveControlDifference}`
              : `positive control failed: ${reconciliation.value.differences.join('; ') || 'no election-linkage diff reported'}`
            : reconciliation.value.matched ? 'control totals matched' : reconciliation.value.differences.join('; ')
          : reconciliation.failure.message;
        checks.push({
          provider,
          operation: 'reconcile',
          status: passed ? 'passed' : 'failed',
          synthetic: true,
          production: false,
          detail,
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
