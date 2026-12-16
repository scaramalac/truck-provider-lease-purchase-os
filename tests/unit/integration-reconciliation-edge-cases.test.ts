import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCsv } from '@/lib/integrations/csv';
import type { IntegrationProviderKey } from '@/lib/integrations/contracts';
import { createMockIntegrationProviderAdapter, type MockProviderFixture } from '@/lib/integrations/mock-providers';

const fixture = JSON.parse(readFileSync('scripts/fixtures/phase14-integration-providers.json', 'utf8')) as MockProviderFixture;

function request(provider: IntegrationProviderKey, operation: 'pull' | 'reconcile') {
  return { provider, operation, environment: 'development' as const, idempotencyKey: `edge-${provider}-${operation}` };
}

function cloneFixture() {
  return structuredClone(fixture) as MockProviderFixture;
}

function validFuelLinkage(overrides: Record<string, unknown> = {}) {
  return {
    fuelTransactionExternalRecordId: 'fuel-phase14-transaction-linked-001',
    contractorExternalRecordId: 'cardholder-phase14-001',
    serviceExternalRecordId: 'fuel_card',
    electionExternalRecordId: 'synthetic-election-affirmative-001',
    electionSignedAffirmatively: true,
    amountCents: 12550,
    ...overrides
  };
}

function completeFuelLinkageProjection() {
  return [
    validFuelLinkage(),
    validFuelLinkage({
      fuelTransactionExternalRecordId: 'fuel-phase14-transaction-unlinked-001',
      electionExternalRecordId: 'synthetic-election-affirmative-002',
      amountCents: 8425
    })
  ];
}

async function fuelReconcileWithCompleteLinkage(payloadControlTotals?: { recordCount: number; payloadSha256: string }, cursor?: string, limit?: number) {
  const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
  return adapter.reconcile({
    ...request('fuel_card', 'reconcile'),
    ...(cursor ? { cursor } : {}),
    ...(limit ? { limit } : {}),
    ...(payloadControlTotals ? { expectedControlTotals: payloadControlTotals } : {}),
    payload: { settlementDeductionLinkages: completeFuelLinkageProjection() }
  });
}


function matchedTmsSettlementProjection(overrides: Record<string, unknown> = {}) {
  return {
    settlementExportExternalRecordId: 'tms-phase14-settlement-001',
    loadExternalRecordId: 'tms-phase14-load-001',
    dispatchExternalRecordId: 'tms-phase14-dispatch-001',
    contractorExternalRecordId: 'dt-phase14-contractor-001',
    amountCents: 125000,
    revisionIdentifier: 'rev-1',
    ...overrides
  };
}

async function reconcileTmsProjection(projection: unknown[], mutableFixture?: MockProviderFixture) {
  const adapter = createMockIntegrationProviderAdapter('tms_provider', mutableFixture ?? fixture);
  const reconcile = await adapter.reconcile({
    ...request('tms_provider', 'reconcile'),
    payload: { settlementImportProjection: projection }
  });
  if (reconcile.outcome !== 'success') throw new Error('expected reconcile success');
  return reconcile.value;
}

describe('integration reconciliation edge-case suite', () => {
  it('rejects duplicate CSV headers instead of collapsing ambiguous fields', () => {
    expect(() => parseCsv('entity_type,entity_type,external_record_id\ncontractor,contractor,c-1\n')).toThrow(/duplicate header/);
  });

  it('reconciles exact partial cursor windows and rejects the wrong same-size window', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const firstPage = await adapter.pull({ ...request('fuel_card', 'pull'), limit: 1 });
    const secondPage = await adapter.pull({ ...request('fuel_card', 'pull'), cursor: firstPage.outcome === 'success' ? firstPage.value.nextCursor : 'cursor:1', limit: 1 });
    if (firstPage.outcome !== 'success' || secondPage.outcome !== 'success') throw new Error('expected pull success');
    expect(firstPage.value.controlTotals.recordCount).toBe(1);
    expect(secondPage.value.controlTotals.recordCount).toBe(1);

    const correctSecondWindow = await fuelReconcileWithCompleteLinkage(secondPage.value.controlTotals, 'cursor:1', 1);
    if (correctSecondWindow.outcome !== 'success') throw new Error('expected reconcile success');
    expect(correctSecondWindow.value.matched).toBe(true);
    expect(correctSecondWindow.value.differences).toEqual([]);

    const wrongSameSizeWindow = await fuelReconcileWithCompleteLinkage(firstPage.value.controlTotals, 'cursor:1', 1);
    if (wrongSameSizeWindow.outcome !== 'success') throw new Error('expected reconcile success');
    expect(wrongSameSizeWindow.value.matched).toBe(false);
    expect(wrongSameSizeWindow.value.differences).toEqual(['payload hash mismatch']);
  });

  it('detects reordered provider events through control-total reconciliation even when record count is unchanged', async () => {
    const originalAdapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const originalPull = await originalAdapter.pull({ ...request('fuel_card', 'pull'), entityType: 'fuel_transaction' });
    if (originalPull.outcome !== 'success') throw new Error('expected pull success');

    const reorderedFixture = cloneFixture();
    const fuelRecords = reorderedFixture.providers.fuel_card?.records;
    if (!fuelRecords) throw new Error('missing fuel fixture');
    const fuelTransactions = fuelRecords.filter((record) => record.entityType === 'fuel_transaction');
    const otherRecords = fuelRecords.filter((record) => record.entityType !== 'fuel_transaction');
    reorderedFixture.providers.fuel_card!.records = [...fuelTransactions.reverse(), ...otherRecords];

    const reorderedAdapter = createMockIntegrationProviderAdapter('fuel_card', reorderedFixture);
    const reconcile = await reorderedAdapter.reconcile({
      ...request('fuel_card', 'reconcile'),
      entityType: 'fuel_transaction',
      expectedControlTotals: originalPull.value.controlTotals,
      payload: { settlementDeductionLinkages: completeFuelLinkageProjection() }
    });
    if (reconcile.outcome !== 'success') throw new Error('expected reconcile success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual(['payload hash mismatch']);
  });

  it('does not confuse TMS contractor identity with fuel-card cardholder identity across providers', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const datatruckContractorExternalId = 'dt-phase14-contractor-001';
    const reconcile = await adapter.reconcile({
      ...request('fuel_card', 'reconcile'),
      payload: {
        settlementDeductionLinkages: [
          validFuelLinkage(),
          validFuelLinkage({
            fuelTransactionExternalRecordId: 'fuel-phase14-transaction-unlinked-001',
            contractorExternalRecordId: datatruckContractorExternalId,
            electionExternalRecordId: 'synthetic-election-affirmative-002',
            amountCents: 8425
          })
        ]
      }
    });
    if (reconcile.outcome !== 'success') throw new Error('expected reconcile success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual(['fuel transaction fuel-phase14-transaction-unlinked-001 election linkage grain mismatch']);
  });

  it('reports contradictory electronic-signature composite identifiers instead of matching on any single identifier', async () => {
    const conflictingFixture = cloneFixture();
    const signatureRecords = conflictingFixture.providers.electronic_signature?.records;
    const envelope = signatureRecords?.find((record) => record.externalRecordId === 'sig-phase14-envelope-001');
    if (!envelope) throw new Error('missing signature envelope fixture');
    envelope.payload = { ...envelope.payload, requiredDocumentInstanceId: 'synthetic-required-document-conflicting-provider-copy' };

    const adapter = createMockIntegrationProviderAdapter('electronic_signature', conflictingFixture);
    const reconcile = await adapter.reconcile({
      ...request('electronic_signature', 'reconcile'),
      payload: {
        localEnvelopeStates: [{
          providerEnvelopeId: 'sig-phase14-envelope-001',
          documentInstanceId: 'synthetic-required-document-001',
          status: 'completed',
          documentHash: '0f'.repeat(32)
        }]
      }
    });
    if (reconcile.outcome !== 'success') throw new Error('expected reconcile success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual(['envelope sig-phase14-envelope-001 composite identity conflicts with legal required-document state']);
  });

  it('reports duplicate provider envelopes competing for the same legal document state', async () => {
    const duplicateFixture = cloneFixture();
    const signatureRecords = duplicateFixture.providers.electronic_signature?.records;
    const envelope = signatureRecords?.find((record) => record.externalRecordId === 'sig-phase14-envelope-001');
    if (!signatureRecords || !envelope) throw new Error('missing signature envelope fixture');
    signatureRecords.push({
      ...structuredClone(envelope),
      externalRecordId: 'sig-phase14-envelope-duplicate-001'
    });

    const adapter = createMockIntegrationProviderAdapter('electronic_signature', duplicateFixture);
    const reconcile = await adapter.reconcile({
      ...request('electronic_signature', 'reconcile'),
      payload: {
        localEnvelopeStates: [{
          documentInstanceId: 'synthetic-required-document-001',
          status: 'completed',
          documentHash: '0f'.repeat(32)
        }]
      }
    });
    if (reconcile.outcome !== 'success') throw new Error('expected reconcile success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual(['legal document instance synthetic-required-document-001 has duplicate provider envelope states']);
  });

  it('requires explicitly granted affirmative consent and confirmed intent on signed evidence', async () => {
    const emptyFixture: MockProviderFixture = { syntheticOnly: true, providers: { electronic_signature: { records: [] } } };
    const adapter = createMockIntegrationProviderAdapter('electronic_signature', emptyFixture);
    const push = await adapter.push({
      provider: 'electronic_signature',
      operation: 'push',
      environment: 'development',
      idempotencyKey: 'edge-consent-intent-0001',
      payload: { synthetic: true, requiredDocumentInstanceId: 'synthetic-required-document-consent-unconfirmed-null', envelopeStatus: 'completed' }
    });
    if (push.outcome !== 'success') throw new Error('expected success');
    const reconcile = await adapter.reconcile({
      ...request('electronic_signature', 'reconcile'),
      payload: {
        localEnvelopeStates: [{
          providerEnvelopeId: push.value.providerReference,
          requiredDocumentInstanceId: 'synthetic-required-document-consent-unconfirmed-null',
          status: 'completed',
          consentAction: 'granted'
        }]
      }
    });
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual([`envelope ${push.value.providerReference} signature evidence consent lacks confirmed affirmative intent`]);

    const revoked = await adapter.reconcile({
      ...request('electronic_signature', 'reconcile'),
      payload: {
        localEnvelopeStates: [{
          providerEnvelopeId: push.value.providerReference,
          requiredDocumentInstanceId: 'synthetic-required-document-consent-unconfirmed-null',
          status: 'completed',
          consentAction: 'revoked',
          consentIntentConfirmed: true
        }]
      }
    });
    if (revoked.outcome !== 'success') throw new Error('expected success');
    expect(revoked.value.matched).toBe(false);
    expect(revoked.value.differences).toEqual([`envelope ${push.value.providerReference} signature evidence consent action 'revoked' is not a recognized consent state`]);
  });

  it('requires exact TMS revision, amount, load, dispatch, and contractor identity rather than silently accepting missing linkage fields', async () => {
    const result = await reconcileTmsProjection([matchedTmsSettlementProjection({
      revisionIdentifier: null,
      amountCents: null,
      loadExternalRecordId: null,
      dispatchExternalRecordId: null,
      contractorExternalRecordId: null
    })]);
    expect(result.matched).toBe(false);
    expect(result.differences).toEqual([
      'settlement export tms-phase14-settlement-001 revision differs: import=missing provider=rev-1',
      'settlement export tms-phase14-settlement-001 amount differs: import=missing provider=125000',
      'settlement export tms-phase14-settlement-001 load linkage differs',
      'settlement export tms-phase14-settlement-001 dispatch linkage differs',
      'settlement export tms-phase14-settlement-001 contractor linkage differs'
    ]);
  });

  it('rejects TMS settlement projections at the wrong dispatch or contractor grain', async () => {
    const result = await reconcileTmsProjection([matchedTmsSettlementProjection({
      dispatchExternalRecordId: 'tms-phase14-dispatch-other',
      contractorExternalRecordId: 'cardholder-phase14-001'
    })]);
    expect(result.matched).toBe(false);
    expect(result.differences).toEqual([
      'settlement export tms-phase14-settlement-001 dispatch linkage differs',
      'settlement export tms-phase14-settlement-001 contractor linkage differs'
    ]);
  });

  it('rejects duplicate TMS settlement-import projections instead of selecting one silently', async () => {
    const result = await reconcileTmsProjection([
      matchedTmsSettlementProjection(),
      matchedTmsSettlementProjection({ amountCents: 125001 })
    ]);
    expect(result.matched).toBe(false);
    expect(result.differences).toEqual(['settlement export tms-phase14-settlement-001 has duplicate settlement import projection rows']);
  });

  it('rejects duplicate provider settlement exports competing for the same settlement identity', async () => {
    const duplicateFixture = cloneFixture();
    const tmsRecords = duplicateFixture.providers.tms_provider?.records;
    const settlement = tmsRecords?.find((record) => record.externalRecordId === 'tms-phase14-settlement-001');
    if (!tmsRecords || !settlement) throw new Error('missing TMS settlement fixture');
    tmsRecords.push(structuredClone(settlement));
    const result = await reconcileTmsProjection([matchedTmsSettlementProjection()], duplicateFixture);
    expect(result.matched).toBe(false);
    expect(result.differences).toEqual(['settlement export tms-phase14-settlement-001 has duplicate provider settlement export states']);
  });

  it('rejects malformed rows inside a TMS settlement projection instead of silently dropping them', async () => {
    const result = await reconcileTmsProjection([matchedTmsSettlementProjection(), null, 'not-a-settlement-row']);
    expect(result.matched).toBe(false);
    expect(result.differences).toEqual(['settlement import projection contains malformed rows']);
  });

});
