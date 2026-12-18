import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { sha256Canonical } from '../../lib/canonical-json';
import { executeIdempotentIntegrationOperation, InMemoryIntegrationIdempotencyStore, integrationRequestFingerprint } from '../../lib/integrations/idempotency';
import { executeIntegrationOperationWithRetry } from '../../lib/integrations/retry-executor';
import { integrationRetryDelayMs } from '../../lib/integrations/retry';
import { createMockIntegrationProviderAdapter, type MockProviderFixture } from '../../lib/integrations/mock-providers';
import { phase14IntegrationProviders } from '../../lib/integrations/contract-runner';
import type { IntegrationOperationResult } from '../../lib/integrations/contracts';

const sha256 = (buffer: Buffer | string) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path: string) => fs.readFileSync(path, 'utf8');
const lower = (path: string) => text(path).toLowerCase();
const controlsPass = (controls: Record<string, unknown>) => Object.entries(controls).filter(([key]) => key !== 'pass').every(([, value]) => typeof value !== 'boolean' || value === true);
const finish = <T extends Record<string, unknown>>(controls: T) => ({ ...controls, pass: controlsPass(controls) });
const success = <T,>(value: T): IntegrationOperationResult<T> => ({ outcome: 'success', synthetic: true, production: false, value });
const retryable = (message: string, retryAfterMs?: number): IntegrationOperationResult<never> => ({ outcome: 'retryable_failure', synthetic: true, production: false, failure: { category: 'retryable', code: 'synthetic_retryable', message, ...(retryAfterMs === undefined ? {} : { retryAfterMs }) } });
const permanent = (message: string): IntegrationOperationResult<never> => ({ outcome: 'permanent_failure', synthetic: true, production: false, failure: { category: 'permanent', code: 'synthetic_permanent', message } });

// 1. Canonical digest primitive only; this is not the absent CO16 approval registry.
const approvalLikePayload = {
  tenantId: '00000000-0000-4000-8000-0000000000a1',
  entityId: '00000000-0000-4000-8000-0000000000b2',
  actionType: 'synthetic_readonly_export',
  actionPayload: { provider: 'accounting_system', object: 'journal_batch', amountCents: 12500 },
  sourceSnapshotSha256: 'a'.repeat(64),
  recipient: 'synthetic-accounting-endpoint',
  expiresAt: '2026-12-18T17:00:00.000Z',
  actorUserId: '00000000-0000-4000-8000-0000000000c3',
  policyVersion: 'synthetic-policy-v1'
};
const reorderedApprovalLikePayload = {
  policyVersion: approvalLikePayload.policyVersion,
  actorUserId: approvalLikePayload.actorUserId,
  expiresAt: approvalLikePayload.expiresAt,
  recipient: approvalLikePayload.recipient,
  sourceSnapshotSha256: approvalLikePayload.sourceSnapshotSha256,
  actionPayload: { object: 'journal_batch', amountCents: 12500, provider: 'accounting_system' },
  actionType: approvalLikePayload.actionType,
  entityId: approvalLikePayload.entityId,
  tenantId: approvalLikePayload.tenantId
};
const baseDigest = sha256Canonical(approvalLikePayload);
const digestMutations = {
  tenant: sha256Canonical({ ...approvalLikePayload, tenantId: '00000000-0000-4000-8000-0000000000d4' }) !== baseDigest,
  entity: sha256Canonical({ ...approvalLikePayload, entityId: '00000000-0000-4000-8000-0000000000e5' }) !== baseDigest,
  actionPayload: sha256Canonical({ ...approvalLikePayload, actionPayload: { ...approvalLikePayload.actionPayload, amountCents: 12501 } }) !== baseDigest,
  sourceSnapshot: sha256Canonical({ ...approvalLikePayload, sourceSnapshotSha256: 'b'.repeat(64) }) !== baseDigest,
  recipient: sha256Canonical({ ...approvalLikePayload, recipient: 'other-endpoint' }) !== baseDigest,
  expiry: sha256Canonical({ ...approvalLikePayload, expiresAt: '2026-12-18T17:00:01.000Z' }) !== baseDigest,
  actor: sha256Canonical({ ...approvalLikePayload, actorUserId: '00000000-0000-4000-8000-0000000000f6' }) !== baseDigest,
  policyVersion: sha256Canonical({ ...approvalLikePayload, policyVersion: 'synthetic-policy-v2' }) !== baseDigest
};
const canonicalDigestPrimitive = finish({
  deterministicSha256: /^[0-9a-f]{64}$/.test(baseDigest),
  objectKeyOrderInsensitive: sha256Canonical(reorderedApprovalLikePayload) === baseDigest,
  nestedObjectKeyOrderInsensitive: sha256Canonical({ a: 1, nested: { z: 2, y: 3 } }) === sha256Canonical({ nested: { y: 3, z: 2 }, a: 1 }),
  arrayOrderSensitive: sha256Canonical({ rows: ['a', 'b'] }) !== sha256Canonical({ rows: ['b', 'a'] }),
  requestFingerprintUsesSamePrimitive: integrationRequestFingerprint(approvalLikePayload) === baseDigest,
  everyMaterialMutationChangesDigest: Object.values(digestMutations).every(Boolean),
  digestMutations
});

// 2. Idempotent integration execution in the explicit development-only store.
const store = new InMemoryIntegrationIdempotencyStore();
let providerCalls = 0;
const idempotentRequest = { provider: 'accounting_system', operation: 'push', amountCents: 12500 };
const firstIdempotent = await executeIdempotentIntegrationOperation({
  store, scope: 'co16-positive', idempotencyKey: 'co16-exact-replay-key-001', request: idempotentRequest,
  operation: async () => { providerCalls += 1; return success({ providerReference: 'synthetic-001' }); }
});
const replayIdempotent = await executeIdempotentIntegrationOperation({
  store, scope: 'co16-positive', idempotencyKey: 'co16-exact-replay-key-001', request: idempotentRequest,
  operation: async () => { providerCalls += 1; return success({ providerReference: 'synthetic-001' }); }
});
let conflictObserved = false;
try {
  await executeIdempotentIntegrationOperation({
    store, scope: 'co16-positive', idempotencyKey: 'co16-exact-replay-key-001', request: { ...idempotentRequest, amountCents: 12501 },
    operation: async () => success({ providerReference: 'must-not-execute' })
  });
} catch (error) {
  conflictObserved = error instanceof Error && error.message.includes('idempotency key conflict');
}
let retryableCalls = 0;
await executeIdempotentIntegrationOperation({
  store, scope: 'co16-positive', idempotencyKey: 'co16-retryable-key-001', request: { attempt: 'retryable' },
  operation: async () => { retryableCalls += 1; return retryable('first synthetic failure'); }
});
const retryableSecond = await executeIdempotentIntegrationOperation({
  store, scope: 'co16-positive', idempotencyKey: 'co16-retryable-key-001', request: { attempt: 'retryable' },
  operation: async () => { retryableCalls += 1; return success({ recovered: true }); }
});
let concurrentCalls = 0;
const concurrentRequest = { provider: 'tms_provider', operation: 'pull', cursor: 'cursor:0' };
const concurrentResults = await Promise.all([
  executeIdempotentIntegrationOperation({ store, scope: 'co16-positive', idempotencyKey: 'co16-concurrency-key-001', request: concurrentRequest, operation: async () => { concurrentCalls += 1; await new Promise((resolve) => setTimeout(resolve, 15)); return success({ row: 1 }); } }),
  executeIdempotentIntegrationOperation({ store, scope: 'co16-positive', idempotencyKey: 'co16-concurrency-key-001', request: concurrentRequest, operation: async () => { concurrentCalls += 1; return success({ row: 1 }); } })
]);
const idempotentExecutionControls = finish({
  firstExecutionNotReplayed: firstIdempotent.replayed === false,
  exactRetryReplayed: replayIdempotent.replayed === true,
  providerExecutedOnceForExactRetry: providerCalls === 1,
  replayReturnsSameResult: JSON.stringify(firstIdempotent.result) === JSON.stringify(replayIdempotent.result),
  changedRequestSameKeyConflicts: conflictObserved,
  retryableFailureNotMemoized: retryableCalls === 2 && retryableSecond.result.outcome === 'success' && retryableSecond.replayed === false,
  concurrentSameKeySingleProviderExecution: concurrentCalls === 1,
  concurrentSecondResultReplayed: concurrentResults[0]?.replayed === false && concurrentResults[1]?.replayed === true,
  developmentStoreExplicitlyNonproduction: store.developmentOnly === true
});

// 3. Bounded application-owned retry behavior.
const sleeps: number[] = [];
let retryAttempts = 0;
const retryResult = await executeIntegrationOperationWithRetry({
  policy: { maxAttempts: 3, baseDelayMs: 100, maxDelayMs: 150, backoffMultiplier: 2 },
  sleep: async (ms) => { sleeps.push(ms); },
  operation: async (attempt) => {
    retryAttempts = attempt;
    if (attempt < 3) return retryable('synthetic transient', 10000);
    return success({ attempt });
  }
});
let permanentAttempts = 0;
const permanentResult = await executeIntegrationOperationWithRetry({
  policy: { maxAttempts: 3, baseDelayMs: 100, maxDelayMs: 150, backoffMultiplier: 2 },
  sleep: async () => {},
  operation: async () => { permanentAttempts += 1; return permanent('synthetic permanent'); }
});
let invalidAttemptRejected = false;
try { integrationRetryDelayMs({ maxAttempts: 2, baseDelayMs: 1, maxDelayMs: 2, backoffMultiplier: 2 }, 0); } catch { invalidAttemptRejected = true; }
const retryExecutorControls = finish({
  retryableEventuallyReturnsSuccess: retryResult.outcome === 'success' && retryResult.value.attempt === 3,
  boundedAttemptsReachedExactlyThree: retryAttempts === 3,
  sleepsAreCappedAndApplicationOwned: sleeps.length === 2 && sleeps.every((ms) => ms <= 150),
  providerRetryAfterDoesNotExceedCap: sleeps.every((ms) => ms === 150),
  permanentFailureNotRetried: permanentResult.outcome === 'permanent_failure' && permanentAttempts === 1,
  deterministicBackoffPrimitive: integrationRetryDelayMs({ maxAttempts: 4, baseDelayMs: 100, maxDelayMs: 250, backoffMultiplier: 2 }, 3) === 250,
  invalidAttemptRejected
});

// 4. Synthetic provider/adapter boundary and read-only reconciliation behavior.
const fixture = JSON.parse(text('scripts/fixtures/phase14-integration-providers.json')) as MockProviderFixture;
const adapters = phase14IntegrationProviders.map((provider) => createMockIntegrationProviderAdapter(provider, fixture));
const datatruck = createMockIntegrationProviderAdapter('datatruck', fixture);
const unsupportedPush = await datatruck.push({ provider: 'datatruck', operation: 'push', environment: 'development', idempotencyKey: 'co16-unsupported-push', payload: { synthetic: true } });
const gps = createMockIntegrationProviderAdapter('gps_provider', fixture);
const productionPull = await gps.pull({ provider: 'gps_provider', operation: 'pull', environment: 'production', idempotencyKey: 'co16-production-pull' });
const productionHealth = await gps.health('production');
const eld = createMockIntegrationProviderAdapter('eld_provider', fixture);
const eldPull = await eld.pull({ provider: 'eld_provider', operation: 'pull', environment: 'development', idempotencyKey: 'co16-eld-pull' });
const eldMatched = eldPull.outcome === 'success'
  ? await eld.reconcile({ provider: 'eld_provider', operation: 'reconcile', environment: 'development', idempotencyKey: 'co16-eld-reconcile', expectedControlTotals: eldPull.value.controlTotals })
  : null;
const eldMismatched = eldPull.outcome === 'success'
  ? await eld.reconcile({ provider: 'eld_provider', operation: 'reconcile', environment: 'development', idempotencyKey: 'co16-eld-reconcile-mismatch', expectedControlTotals: { ...eldPull.value.controlTotals, recordCount: 99 } })
  : null;
const syntheticProviderBoundary = finish({
  allSevenProvidersRegistered: phase14IntegrationProviders.length === 7 && adapters.length === 7,
  everyProviderMockOnly: adapters.every((adapter) => adapter.capabilities.mockOnly === true),
  noProviderProductionActivated: adapters.every((adapter) => adapter.capabilities.productionActivated === false),
  noProviderProductionWritebackEnabled: adapters.every((adapter) => adapter.capabilities.productionWritebackEnabled === false),
  everyProviderRequiresIdempotency: adapters.every((adapter) => adapter.capabilities.idempotencyRequired === true),
  retryOwnershipApplication: adapters.every((adapter) => adapter.capabilities.retryOwnership === 'application'),
  unsupportedProviderOperationFailsClosed: unsupportedPush.outcome === 'permanent_failure' && unsupportedPush.failure.code === 'operation_unsupported',
  productionAdapterUseFailsClosed: productionPull.outcome === 'permanent_failure' && productionPull.failure.code === 'production_activation_disabled',
  productionHealthDisabled: productionHealth.status === 'disabled' && productionHealth.productionConnectivity === 'not_configured',
  syntheticPullHasControlTotalsAndFrozenRecords: eldPull.outcome === 'success' && eldPull.value.controlTotals.recordCount > 0 && eldPull.value.records.every((record) => Object.isFrozen(record) && Object.isFrozen(record.payload)),
  exactControlTotalsReconcileMatched: eldMatched?.outcome === 'success' && eldMatched.value.matched === true,
  tamperedControlTotalsReconcileDiff: eldMismatched?.outcome === 'success' && eldMismatched.value.matched === false && eldMismatched.value.differences.join(' ').includes('recordCount'),
  reconciliationIsReadOnlyProjectionStyle: lower('lib/integrations/mock-providers.ts').includes('never writes legal or signature state') && lower('lib/integrations/mock-providers.ts').includes('never auto-applied')
});

// 5. Adjacent generic approval/evidence substrate: static source evidence, not DB execution.
const approvalMigration = lower('db/migrations/0144_evidence_approval_primitives.sql');
const approvalRuntime = lower('lib/evidence/approval-primitives.ts');
const canonicalApprovalFields = ['action_payload_digest','source_snapshot','recipient','expires_at','policy_version','autonomy_level','recipe_id','recipe_version','execution_state','business_effect_id'];
const canonicalApprovalFieldHits = canonicalApprovalFields.filter((needle) => approvalMigration.includes(needle) || approvalRuntime.includes(needle));
const approvalEvidenceSubstrate = finish({
  evidenceReferencesTablePresent: approvalMigration.includes('create table if not exists evidence_references'),
  approvalEventsTablePresent: approvalMigration.includes('create table if not exists approval_events'),
  typedEvidenceHashConstraintsPresent: approvalMigration.includes('evidence_hash text not null check') && approvalMigration.includes('evidence_payload_hash text not null check'),
  lifecycleOrderingTriggerPresent: approvalMigration.includes('approval lifecycle requires a prepared or submitted event first') && approvalMigration.includes('approval decision requires independent review first'),
  verificationRequiresApprovalPresent: approvalMigration.includes('posting or verification requires approval first'),
  distinctActorControlPresent: approvalMigration.includes('requires an actor distinct from the preparer'),
  highImpactTypedEvidenceRequired: approvalMigration.includes('high-impact approval requires typed evidence'),
  appendOnlyTriggersPresent: approvalMigration.includes('evidence_references_append_only') && approvalMigration.includes('approval_events_append_only') && approvalMigration.includes('prevent_update_delete'),
  tenantRlsPresent: approvalMigration.includes('enable row level security') && approvalMigration.includes('force row level security') && approvalMigration.includes('tenant_isolation'),
  idempotencyConflictControlPresent: approvalRuntime.includes('approval.event_duplicate_retry') && approvalRuntime.includes('approval.event_idempotency_conflict') && approvalRuntime.includes('on conflict do nothing'),
  exactPayloadHashBindingPrimitivePresent: approvalRuntime.includes('event_payload_hash') && approvalRuntime.includes('sha256canonical(payload)'),
  canonicalCo16ApprovalBindingFieldsAbsent: canonicalApprovalFieldHits.length === 0,
  canonicalApprovalFieldHits,
  substrateIsGenericNotAutonomousRuntime: !approvalMigration.includes('recipe') && !approvalMigration.includes('autonomy') && !approvalRuntime.includes('execution state')
});

// 6. Absence control: canonical autonomous-control runtime surfaces are not present.
// Passing this group means the negative evidence scan itself is non-vacuous, not that CO16 passes.
const implementationFiles = execSync('git ls-files app lib db scripts tests', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter((file) => /\.(ts|tsx|mts|js|sql)$/.test(file));
const implementationCorpus = implementationFiles.map((file) => lower(file)).join('\n');
const canonicalRuntimeNeedles = [
  'recipe_registry','canonical versioned recipe registry','autonomy_level','l0 observe','l4 preauthorized',
  'transactional_outbox','worker_leases','worker lease','kill_switch','organization kill switch',
  'execution_attempts','immutable execution attempt','business_effect_id','unknown_external_result',
  'manual reconciliation, never blindly retry','compensation_plan','per-action allowlist','dry_run_execution',
  'detected → evaluated','queued → executing','outcome measured','mock/csv/sandbox/live'
];
const canonicalRuntimeHits = Object.fromEntries(canonicalRuntimeNeedles.map((needle) => [needle, implementationCorpus.includes(needle.toLowerCase())]));
const autonomousPathHits = implementationFiles.filter((file) => /autonomous|recipe-registry|recipe_registry|control-runtime|transactional-outbox|worker-lease|kill-switch/i.test(file));
const canonicalAutonomousRuntimeAbsence = finish({
  zeroCanonicalRuntimeNeedleHits: Object.values(canonicalRuntimeHits).every((hit) => hit === false),
  zeroAutonomousRuntimePathHits: autonomousPathHits.length === 0,
  canonicalRuntimeHits,
  autonomousPathHits,
  scannerCorpusNonVacuous: implementationFiles.length > 500 && implementationCorpus.includes('approval_events') && implementationCorpus.includes('mockonly: true'),
  adjacentIntegrationSubstratePresentForContrast: implementationCorpus.includes('executeidempotentintegrationoperation') && implementationCorpus.includes('executeintegrationoperationwithretry')
});

const groups = {
  canonicalDigestPrimitive,
  idempotentExecutionControls,
  retryExecutorControls,
  syntheticProviderBoundary,
  approvalEvidenceSubstrate,
  canonicalAutonomousRuntimeAbsence
};
const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'positive narrow synthetic/pure/static development evidence on a Windows host; proves adjacent primitives and non-vacuous absence scanning only, not canonical CO16 autonomous runtime implementation; DB-backed behavior, live providers, crashes, restores, browser behavior, and production activation were not executed; non-certifying under the CTO Linux pivot',
  groups,
  summary: {
    pass: Object.values(groups).every((group) => group.pass),
    groupsPassed: Object.values(groups).filter((group) => group.pass).length,
    groupCount: Object.keys(groups).length,
    controlsPassed: Object.values(groups).flatMap((group) => Object.entries(group).filter(([key]) => key !== 'pass')).filter(([, value]) => value === true).length,
    controlCount: Object.values(groups).flatMap((group) => Object.entries(group).filter(([key, value]) => key !== 'pass' && typeof value === 'boolean')).length,
    canonicalCo16Overall: 'FAIL — canonical autonomous runtime implementation and acceptance evidence absent; adjacent generic approval/idempotency/retry/mock-only primitives pass only narrow synthetic/pure scope'
  }
};
const outputPath = 'lane-evidence/dana/probe-co16-autonomous-runtime-positive-output.json';
fs.writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ pass: result.summary.pass, outputPath, outputSha256: sha256(fs.readFileSync(outputPath)), summary: result.summary }, null, 2));
if (!result.summary.pass) process.exit(1);
