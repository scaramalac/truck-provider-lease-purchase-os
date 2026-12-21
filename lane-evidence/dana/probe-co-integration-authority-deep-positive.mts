import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { integrationControlTotals } from '../../lib/integrations/contracts';
import { integrationIdentityKey } from '../../lib/integrations/csv';
import { executeIdempotentIntegrationOperation, InMemoryIntegrationIdempotencyStore } from '../../lib/integrations/idempotency';
import { createMockIntegrationProviderAdapter, type MockProviderFixture } from '../../lib/integrations/mock-providers';
import { executeIntegrationOperationWithRetry } from '../../lib/integrations/retry-executor';

const boolPass = (object: Record<string, unknown>) => Object.values(object).every((value) => value === true);

function tmsRecord(index: number) {
  return {
    entityType: 'load_tender',
    externalRecordId: `synthetic-load-${String(index).padStart(4, '0')}`,
    revisionIdentifier: 'rev-1',
    occurredAt: '2026-01-01T00:00:00.000Z',
    payload: {
      synthetic: true,
      amountCents: 100000 + index,
      loadedMiles: 500 + (index % 25),
      contractorExternalRecordId: `synthetic-contractor-${index % 20}`
    }
  };
}

const thousandFixture: MockProviderFixture = {
  syntheticOnly: true,
  providers: {
    tms_provider: {
      records: Array.from({ length: 1000 }, (_, index) => tmsRecord(index + 1))
    }
  }
};

function pullRequest(cursor?: string) {
  return {
    provider: 'tms_provider' as const,
    operation: 'pull' as const,
    environment: 'development' as const,
    idempotencyKey: 'co04-deep-pull-0001',
    entityType: 'load_tender',
    limit: 137,
    ...(cursor ? { cursor } : {})
  };
}

const adapter = createMockIntegrationProviderAdapter('tms_provider', thousandFixture);
const pages: Array<{ count: number; cursor: string }> = [];
const pulled = [];
let cursor: string | undefined;
for (let page = 0; page < 20; page += 1) {
  const result = await adapter.pull(pullRequest(cursor));
  if (result.outcome !== 'success') throw new Error(`pull failed: ${result.failure.message}`);
  pulled.push(...result.value.records);
  pages.push({ count: result.value.records.length, cursor: result.value.nextCursor });
  if (result.value.records.length === 0) break;
  cursor = result.value.nextCursor;
  if (result.value.records.length < 137) {
    const empty = await adapter.pull(pullRequest(cursor));
    if (empty.outcome !== 'success') throw new Error('end-of-cursor pull failed');
    pages.push({ count: empty.value.records.length, cursor: empty.value.nextCursor });
    break;
  }
}
const identityKeys = pulled.map((record) => integrationIdentityKey(record.entityType, record.externalRecordId, record.revisionIdentifier));
const totals = integrationControlTotals(pulled);

const store = new InMemoryIntegrationIdempotencyStore();
let pullExecutions = 0;
const replayableRequest = pullRequest();
const operation = async () => { pullExecutions += 1; return adapter.pull(replayableRequest); };
const firstReplay = await executeIdempotentIntegrationOperation({ store, scope: 'co04-deep', idempotencyKey: 'co04-deep-replay-0001', request: replayableRequest, operation });
const secondReplay = await executeIdempotentIntegrationOperation({ store, scope: 'co04-deep', idempotencyKey: 'co04-deep-replay-0001', request: replayableRequest, operation });
const replayedIdentityRows = [...pulled, ...pulled];
const referenceUniqueKeys = new Set(replayedIdentityRows.map((record) => integrationIdentityKey(record.entityType, record.externalRecordId, record.revisionIdentifier)));

const thousandRowPaginationAndReplay = {
  exactRowsPulled: pulled.length === 1000,
  exactUniqueRows: new Set(identityKeys).size === 1000,
  pageShapeExact: pages.slice(0, 7).every((page) => page.count === 137) && pages[7]?.count === 41 && pages[8]?.count === 0,
  controlTotalsExact: totals.recordCount === 1000 && /^[0-9a-f]{64}$/.test(totals.payloadSha256),
  idempotentOperationReplayed: firstReplay.replayed === false && secondReplay.replayed === true && pullExecutions === 1,
  replayedResultByteEqual: JSON.stringify(secondReplay.result) === JSON.stringify(firstReplay.result)
};
thousandRowPaginationAndReplay.pass = boolPass(thousandRowPaginationAndReplay);

const retryAfterDelays: number[] = [];
let retryAfterAttempts = 0;
const retryAfterResult = await executeIntegrationOperationWithRetry({
  operation: async () => {
    retryAfterAttempts += 1;
    if (retryAfterAttempts === 1) return { outcome: 'retryable_failure' as const, synthetic: true as const, production: false as const, failure: { category: 'retryable' as const, code: 'rate_limited', message: 'synthetic provider rate limit', retryAfterMs: 700 } };
    return { outcome: 'success' as const, synthetic: true as const, production: false as const, value: 'recovered' };
  },
  sleep: async (ms) => { retryAfterDelays.push(ms); }
});
const backoffDelays: number[] = [];
let backoffAttempts = 0;
const backoffResult = await executeIntegrationOperationWithRetry({
  operation: async () => {
    backoffAttempts += 1;
    if (backoffAttempts < 3) return { outcome: 'retryable_failure' as const, synthetic: true as const, production: false as const, failure: { category: 'retryable' as const, code: 'temporary', message: 'temporary synthetic failure' } };
    return { outcome: 'success' as const, synthetic: true as const, production: false as const, value: 'recovered' };
  },
  sleep: async (ms) => { backoffDelays.push(ms); }
});
const retryAndRateLimitAdjacentControls = {
  retryAfterHonored: retryAfterResult.outcome === 'success' && retryAfterAttempts === 2 && retryAfterDelays.length === 1 && retryAfterDelays[0] === 700,
  exponentialBackoffExact: backoffResult.outcome === 'success' && backoffAttempts === 3 && backoffDelays.length === 2 && backoffDelays[0] === 250 && backoffDelays[1] === 500,
  noActualSleepInProbe: retryAfterDelays.length + backoffDelays.length === 3
};
retryAndRateLimitAdjacentControls.pass = boolPass(retryAndRateLimitAdjacentControls);

const settlementRecord = {
  entityType: 'settlement_export',
  externalRecordId: 'settlement-deep-001',
  revisionIdentifier: 'rev-2',
  occurredAt: '2026-01-01T00:00:00.000Z',
  payload: {
    loadExternalRecordId: 'load-deep-001',
    dispatchExternalRecordId: 'dispatch-deep-001',
    contractorExternalRecordId: 'contractor-deep-001',
    amountCents: 125000
  }
};
const settlementFixture: MockProviderFixture = { syntheticOnly: true, providers: { tms_provider: { records: [settlementRecord] } } };
const settlementAdapter = createMockIntegrationProviderAdapter('tms_provider', settlementFixture);
const projectionBase = {
  settlementExportExternalRecordId: 'settlement-deep-001',
  loadExternalRecordId: 'load-deep-001',
  dispatchExternalRecordId: 'dispatch-deep-001',
  contractorExternalRecordId: 'contractor-deep-001',
  amountCents: 125000
};
const reconcileRequest = (revisionIdentifier: string) => ({
  provider: 'tms_provider' as const,
  operation: 'reconcile' as const,
  environment: 'development' as const,
  idempotencyKey: 'co04-deep-reconcile-001',
  payload: { settlementImportProjection: [{ ...projectionBase, revisionIdentifier }] }
});
const staleRevision = await settlementAdapter.reconcile(reconcileRequest('rev-1'));
const matchingRevision = await settlementAdapter.reconcile(reconcileRequest('rev-2'));
const revisionIdentityDistinct = integrationIdentityKey('settlement_export', 'settlement-deep-001', 'rev-1') !== integrationIdentityKey('settlement_export', 'settlement-deep-001', 'rev-2');
const lateCorrectionRevisionControls = {
  revisionIdentityDistinct,
  staleRevisionDiffExact: staleRevision.outcome === 'success' && staleRevision.value.matched === false && staleRevision.value.differences.some((difference) => difference.includes('revision differs')),
  matchingRevisionClean: matchingRevision.outcome === 'success' && matchingRevision.value.matched === true && matchingRevision.value.differences.length === 0
};
lateCorrectionRevisionControls.pass = boolPass(lateCorrectionRevisionControls);

const duplicateFixture: MockProviderFixture = { syntheticOnly: true, providers: { tms_provider: { records: [settlementRecord, { ...settlementRecord, payload: { ...settlementRecord.payload, amountCents: 125001 } }] } } };
const duplicateAdapter = createMockIntegrationProviderAdapter('tms_provider', duplicateFixture);
const duplicateReconcile = await duplicateAdapter.reconcile(reconcileRequest('rev-2'));
const duplicateAmbiguityControls = {
  duplicateProviderStateReported: duplicateReconcile.outcome === 'success' && duplicateReconcile.value.matched === false && duplicateReconcile.value.differences.some((difference) => difference.includes('duplicate provider settlement export states')),
  ambiguousPairwiseComparisonSuppressed: duplicateReconcile.outcome === 'success' && !duplicateReconcile.value.differences.some((difference) => difference.includes('amount differs'))
};
duplicateAmbiguityControls.pass = boolPass(duplicateAmbiguityControls);

const beforeControlPull = await settlementAdapter.pull({ provider: 'tms_provider', operation: 'pull', environment: 'development', idempotencyKey: 'co04-control-pull-01' });
if (beforeControlPull.outcome !== 'success') throw new Error('control pull failed');
const mismatched = await settlementAdapter.reconcile({
  provider: 'tms_provider',
  operation: 'reconcile',
  environment: 'development',
  idempotencyKey: 'co04-control-recon-01',
  expectedControlTotals: { recordCount: 999, payloadSha256: '0'.repeat(64) }
});
const afterControlPull = await settlementAdapter.pull({ provider: 'tms_provider', operation: 'pull', environment: 'development', idempotencyKey: 'co04-control-pull-01' });
if (afterControlPull.outcome !== 'success') throw new Error('post-control pull failed');
const controlTotalMismatchControls = {
  countMismatchReported: mismatched.outcome === 'success' && mismatched.value.differences.some((difference) => difference.includes('recordCount expected 999')),
  hashMismatchReported: mismatched.outcome === 'success' && mismatched.value.differences.includes('payload hash mismatch'),
  reconcileDidNotMutateProviderFixture: JSON.stringify(afterControlPull.value.records) === JSON.stringify(beforeControlPull.value.records)
};
controlTotalMismatchControls.pass = boolPass(controlTotalMismatchControls);

const developmentHealth = await settlementAdapter.health('development');
const stagingHealth = await settlementAdapter.health('staging');
const productionHealth = await settlementAdapter.health('production');
const mockOnlyBoundaryControls = {
  developmentMockReady: developmentHealth.status === 'mock_ready' && developmentHealth.productionConnectivity === 'not_configured',
  nonDevelopmentDisabled: stagingHealth.status === 'disabled' && productionHealth.status === 'disabled',
  productionFlagsFalse: settlementAdapter.capabilities.productionActivated === false && settlementAdapter.capabilities.productionWritebackEnabled === false && settlementAdapter.capabilities.mockOnly === true
};
mockOnlyBoundaryControls.pass = boolPass(mockOnlyBoundaryControls);

const observations = {
  referenceOnlyReplayedRowDedupeCount: referenceUniqueKeys.size,
  referenceOnlyReplayedRowDedupeYields1000: referenceUniqueKeys.size === 1000,
  boundary: 'The 1,000-row dedupe count is a reference oracle using the product identity-key helper, not DB ingestion runtime proof. The executed product behavior here is cursor pagination plus operation-level idempotent replay.',
  absentRuntimeMatrix: ['credential revocation', 'unmapped driver end-to-end import', 'inconsistent odometer', 'provider outage stale flags']
};

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure synthetic CO04 universal-integration adapter-contract primitives; no DB/live-provider behavior certified',
  positiveControls: {
    thousandRowPaginationAndReplay,
    retryAndRateLimitAdjacentControls,
    lateCorrectionRevisionControls,
    duplicateAmbiguityControls,
    controlTotalMismatchControls,
    mockOnlyBoundaryControls
  },
  observations
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.writeFileSync('lane-evidence/dana/probe-output/co-integration-authority-deep-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-integration-authority-deep-positive.json', pass: result.pass }));
