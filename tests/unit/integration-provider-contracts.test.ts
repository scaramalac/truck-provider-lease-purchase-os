import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { integrationControlTotals, type IntegrationProviderKey } from '@/lib/integrations/contracts';
import { tmsGenericEntityReferenceMapping, tmsReferenceRealizationsFor, validateTmsReferenceConformance } from '@/lib/integrations/tms-reference-mapping';
import { executeIdempotentIntegrationOperation, InMemoryIntegrationIdempotencyStore } from '@/lib/integrations/idempotency';
import { createMockIntegrationProviderAdapter, validateSyntheticIntegrationWebhookFixture, type MockProviderFixture } from '@/lib/integrations/mock-providers';
import { integrationRetryDelayMs, shouldRetryIntegrationResult, syntheticIntegrationRetryPolicy } from '@/lib/integrations/retry';

const fixture = JSON.parse(readFileSync('scripts/fixtures/phase14-integration-providers.json', 'utf8')) as MockProviderFixture;

function request(provider: IntegrationProviderKey, operation: 'pull' | 'push' | 'reconcile') {
  return { provider, operation, environment: 'development' as const, idempotencyKey: `phase14-${provider}-${operation}` };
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

function secondaryFuelLinkage(overrides: Record<string, unknown> = {}) {
  return validFuelLinkage({
    fuelTransactionExternalRecordId: 'fuel-phase14-transaction-unlinked-001',
    electionExternalRecordId: 'synthetic-election-affirmative-002',
    amountCents: 8425,
    ...overrides
  });
}

function fuelReconcileRequest(settlementDeductionLinkages: unknown[]) {
  return {
    ...request('fuel_card', 'reconcile'),
    payload: { settlementDeductionLinkages }
  };
}

describe('Phase 14 synthetic integration provider contracts', () => {
  it('declares mock-only capabilities without production activation or writeback', () => {
    for (const provider of ['datatruck','eld_provider','gps_provider','accounting_system','electronic_signature','fuel_card','tms_provider'] as const) {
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

  it('declares the exact fuel-card provider capability contract', () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    expect(adapter.capabilities).toEqual({
      provider: 'fuel_card',
      direction: 'inbound',
      supportedOperations: ['pull', 'reconcile', 'health'],
      supportedEntityTypes: ['fuel_card_account', 'fuel_transaction', 'fuel_card_status', 'settlement_deduction_linkage'],
      mockOnly: true,
      productionActivated: false,
      productionWritebackEnabled: false,
      idempotencyRequired: true,
      retryOwnership: 'application',
      webhookAuthentication: 'not_applicable'
    });
  });

  it('simulates electronic-signature send-envelope pushes and pulls envelope status records', async () => {
    const emptySignatureFixture: MockProviderFixture = { syntheticOnly: true, providers: { electronic_signature: { records: [] } } };
    const adapter = createMockIntegrationProviderAdapter('electronic_signature', emptySignatureFixture);
    const documentSha256 = 'a'.repeat(64);
    const push = await adapter.push({
      ...request('electronic_signature', 'push'),
      payload: {
        synthetic: true,
        requiredDocumentInstanceId: 'synthetic-required-document-push-001',
        documentHash: documentSha256,
        signatureEnvelopeId: 'synthetic-signature-envelope-row-001',
        envelopeStatus: 'sent',
        occurredAt: '2026-01-05T15:05:00.000Z',
        realProviderField: 'synthetic-provider-field-only'
      }
    });
    if (push.outcome !== 'success') throw new Error('expected success');
    const pull = await adapter.pull({ ...request('electronic_signature', 'pull'), entityType: 'contract_envelope' });
    if (pull.outcome !== 'success') throw new Error('expected success');
    expect(pull.value.records).toHaveLength(1);
    expect(pull.value.records[0]?.externalRecordId).toBe(push.value.providerReference);
    expect(pull.value.records[0]?.payload.envelopeStatus).toBe('sent');

    const reconcile = await adapter.reconcile({
      ...request('electronic_signature', 'reconcile'),
      payload: {
        localEnvelopeStates: [{
          providerEnvelopeId: push.value.providerReference,
          requiredDocumentInstanceId: 'synthetic-required-document-push-001',
          signatureEnvelopeId: 'synthetic-signature-envelope-row-001',
          status: 'sent',
          documentHash: documentSha256
        }]
      }
    });
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(true);
    expect(reconcile.value.differences).toEqual([]);
  });

  it('detects electronic-signature legal-state reconciliation diffs without mutating either side', async () => {
    const emptySignatureFixture: MockProviderFixture = { syntheticOnly: true, providers: { electronic_signature: { records: [] } } };
    const adapter = createMockIntegrationProviderAdapter('electronic_signature', emptySignatureFixture);
    const push = await adapter.push({
      ...request('electronic_signature', 'push'),
      payload: { synthetic: true, requiredDocumentInstanceId: 'synthetic-required-document-diff-001', envelopeStatus: 'sent' }
    });
    if (push.outcome !== 'success') throw new Error('expected success');
    const reconcile = await adapter.reconcile({
      ...request('electronic_signature', 'reconcile'),
      payload: {
        localEnvelopeStates: [{
          providerEnvelopeId: push.value.providerReference,
          requiredDocumentInstanceId: 'synthetic-required-document-diff-001',
          status: 'completed',
          consentAction: 'granted',
          consentIntentConfirmed: true
        }]
      }
    });
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences.join(' ')).toMatch(/status differs/);
  });

  it('validates synthetic HMAC webhook fixtures and rejects tampered bodies', () => {
    const webhookFixture = fixture.providers.electronic_signature?.webhookFixtures?.[0];
    if (!webhookFixture) throw new Error('missing synthetic webhook fixture');
    const event = {
      ...webhookFixture.event,
      occurredAt: new Date(Date.now() + (webhookFixture.occurredAtOffsetSeconds ?? 0) * 1000).toISOString()
    };
    const rawBody = JSON.stringify(event);
    const secret = webhookFixture.secret;
    const signature = createHmac('sha256', secret).update(rawBody).digest('hex');
    const validated = validateSyntheticIntegrationWebhookFixture({ rawBody, secret, signature });
    expect(validated.providerEventIdentifier).toBe(String(webhookFixture.event.eventId));
    expect(validated.providerEnvelopeId).toBe(String(webhookFixture.event.envelopeId));
    const tamperedBody = rawBody.replace('"completed"', '"sent"');
    expect(() => validateSyntheticIntegrationWebhookFixture({ rawBody: tamperedBody, secret, signature })).toThrow(/signature validation failed/);
  });

  it('B-1 positive control: signed-then-withdrawn consent produces exactly the governed diff, never auto-applied', async () => {
    const emptyFixture: MockProviderFixture = { syntheticOnly: true, providers: { electronic_signature: { records: [] } } };
    const adapter = createMockIntegrationProviderAdapter('electronic_signature', emptyFixture);
    const push = await adapter.push({
      ...request('electronic_signature', 'push'),
      payload: { synthetic: true, requiredDocumentInstanceId: 'synthetic-required-document-consent-001', envelopeStatus: 'completed' }
    });
    if (push.outcome !== 'success') throw new Error('expected success');
    const reconcile = await adapter.reconcile({
      ...request('electronic_signature', 'reconcile'),
      payload: {
        localEnvelopeStates: [{
          providerEnvelopeId: push.value.providerReference,
          requiredDocumentInstanceId: 'synthetic-required-document-consent-001',
          status: 'completed',
          consentAction: 'withdrawn',
          consentIntentConfirmed: true
        }]
      }
    });
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual([`envelope ${push.value.providerReference} signature evidence rests on withdrawn electronic consent`]);
  });

  it('B-1 positive control: signed with current affirmative consent reconciles clean', async () => {
    const emptyFixture: MockProviderFixture = { syntheticOnly: true, providers: { electronic_signature: { records: [] } } };
    const adapter = createMockIntegrationProviderAdapter('electronic_signature', emptyFixture);
    const push = await adapter.push({
      ...request('electronic_signature', 'push'),
      payload: { synthetic: true, requiredDocumentInstanceId: 'synthetic-required-document-consent-002', envelopeStatus: 'completed' }
    });
    if (push.outcome !== 'success') throw new Error('expected success');
    const reconcile = await adapter.reconcile({
      ...request('electronic_signature', 'reconcile'),
      payload: {
        localEnvelopeStates: [{
          providerEnvelopeId: push.value.providerReference,
          requiredDocumentInstanceId: 'synthetic-required-document-consent-002',
          status: 'completed',
          consentAction: 'granted',
          consentIntentConfirmed: true
        }]
      }
    });
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(true);
    expect(reconcile.value.differences).toEqual([]);
  });

  it('B-1 fail-closed classes: expired, unprojected, and unconfirmed consent each surface governed diffs on signed evidence', async () => {
    const emptyFixture: MockProviderFixture = { syntheticOnly: true, providers: { electronic_signature: { records: [] } } };
    const adapter = createMockIntegrationProviderAdapter('electronic_signature', emptyFixture);
    const push = await adapter.push({
      ...request('electronic_signature', 'push'),
      payload: { synthetic: true, requiredDocumentInstanceId: 'synthetic-required-document-consent-003', envelopeStatus: 'completed' }
    });
    if (push.outcome !== 'success') throw new Error('expected success');
    const run = async (row: Record<string, unknown>) => {
      const reconcile = await adapter.reconcile({
        ...request('electronic_signature', 'reconcile'),
        payload: { localEnvelopeStates: [{ providerEnvelopeId: push.value.providerReference, requiredDocumentInstanceId: 'synthetic-required-document-consent-003', status: 'completed', ...row }] }
      });
      if (reconcile.outcome !== 'success') throw new Error('expected success');
      return reconcile.value;
    };
    const expired = await run({ consentAction: 'expired' });
    expect(expired.differences).toEqual([`envelope ${push.value.providerReference} signature evidence rests on expired electronic consent`]);
    const unprojected = await run({});
    expect(unprojected.differences).toEqual([`envelope ${push.value.providerReference} signature evidence has no projected affirmative consent state`]);
    const unconfirmed = await run({ consentAction: 'granted', consentIntentConfirmed: false });
    expect(unconfirmed.differences).toEqual([`envelope ${push.value.providerReference} signature evidence consent lacks confirmed affirmative intent`]);
  });

  it('B-1 hardening: granted consent with unprojected or false intent fails closed, and unrecognized consent actions never reconcile clean', async () => {
    const emptyFixture: MockProviderFixture = { syntheticOnly: true, providers: { electronic_signature: { records: [] } } };
    const adapter = createMockIntegrationProviderAdapter('electronic_signature', emptyFixture);
    const push = await adapter.push({
      ...request('electronic_signature', 'push'),
      payload: { synthetic: true, requiredDocumentInstanceId: 'synthetic-required-document-consent-006', envelopeStatus: 'completed' }
    });
    if (push.outcome !== 'success') throw new Error('expected success');
    const run = async (row: Record<string, unknown>) => {
      const reconcile = await adapter.reconcile({
        ...request('electronic_signature', 'reconcile'),
        payload: { localEnvelopeStates: [{ providerEnvelopeId: push.value.providerReference, requiredDocumentInstanceId: 'synthetic-required-document-consent-006', status: 'completed', ...row }] }
      });
      if (reconcile.outcome !== 'success') throw new Error('expected success');
      return reconcile.value;
    };
    // granted + intent unprojected (null) — unverifiable affirmative intent fails closed
    const nullIntent = await run({ consentAction: 'granted' });
    expect(nullIntent.matched).toBe(false);
    expect(nullIntent.differences).toEqual([`envelope ${push.value.providerReference} signature evidence consent lacks confirmed affirmative intent`]);
    // unrecognized consent actions fail closed — including the pointed 'revoked' case
    for (const action of ['Granted', 'pending', 'revoked', 'not-a-real-state']) {
      const result = await run({ consentAction: action, consentIntentConfirmed: true });
      expect(result.matched).toBe(false);
      expect(result.differences).toEqual([`envelope ${push.value.providerReference} signature evidence consent action '${action}' is not a recognized consent state`]);
    }
    // granted + explicitly confirmed intent remains the only clean configuration
    const clean = await run({ consentAction: 'granted', consentIntentConfirmed: true });
    expect(clean.matched).toBe(true);
    expect(clean.differences).toEqual([]);
  });

  it('B-1 evidence classification: unsigned envelopes on withdrawn consent reconcile clean; provider-side evidence triggers consent verification', async () => {
    const emptyFixture: MockProviderFixture = { syntheticOnly: true, providers: { electronic_signature: { records: [] } } };
    const adapter = createMockIntegrationProviderAdapter('electronic_signature', emptyFixture);
    const push = await adapter.push({
      ...request('electronic_signature', 'push'),
      payload: { synthetic: true, requiredDocumentInstanceId: 'synthetic-required-document-consent-004', envelopeStatus: 'sent' }
    });
    if (push.outcome !== 'success') throw new Error('expected success');
    const unsigned = await adapter.reconcile({
      ...request('electronic_signature', 'reconcile'),
      payload: {
        localEnvelopeStates: [{
          providerEnvelopeId: push.value.providerReference,
          requiredDocumentInstanceId: 'synthetic-required-document-consent-004',
          status: 'sent',
          consentAction: 'withdrawn'
        }]
      }
    });
    if (unsigned.outcome !== 'success') throw new Error('expected success');
    expect(unsigned.value.matched).toBe(true);
    expect(unsigned.value.differences).toEqual([]);

    const completed = await adapter.push({
      ...request('electronic_signature', 'push'),
      payload: { synthetic: true, requiredDocumentInstanceId: 'synthetic-required-document-consent-005', envelopeStatus: 'completed' }
    });
    if (completed.outcome !== 'success') throw new Error('expected success');
    const unionCheck = await adapter.reconcile({
      ...request('electronic_signature', 'reconcile'),
      payload: {
        localEnvelopeStates: [{
          providerEnvelopeId: completed.value.providerReference,
          requiredDocumentInstanceId: 'synthetic-required-document-consent-005',
          status: 'sent',
          consentAction: 'withdrawn'
        }]
      }
    });
    if (unionCheck.outcome !== 'success') throw new Error('expected success');
    const unionDiffs = unionCheck.value.differences.join(' ');
    expect(unionDiffs).toMatch(/rests on withdrawn electronic consent/);
    expect(unionDiffs).toMatch(/status differs/);
  });

  it('fuel-card positive control: one election-linked and one unlinked deduction produces exactly one diff without opt-in', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const reconcile = await adapter.reconcile(request('fuel_card', 'reconcile'));
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.differences).toEqual(['fuel transaction fuel-phase14-transaction-unlinked-001 missing signed affirmative election linkage']);
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.expected.recordCount).toBe(2);
    expect(reconcile.value.actual.recordCount).toBe(1);
  });

  it('does not allow a request payload flag to disable fuel election reconciliation', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const reconcile = await adapter.reconcile({
      ...request('fuel_card', 'reconcile'),
      payload: { enforceElectionLinkage: false }
    });
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual(['fuel transaction fuel-phase14-transaction-unlinked-001 missing signed affirmative election linkage']);
  });

  it('rejects fuel-card election linkage at the wrong contractor or service grain', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const linkageBase = {
      contractorExternalRecordId: 'cardholder-phase14-001',
      serviceExternalRecordId: 'fuel_card',
      electionSignedAffirmatively: true
    };
    const reconcile = await adapter.reconcile({
      ...request('fuel_card', 'reconcile'),
      payload: {
        settlementDeductionLinkages: [
          { ...linkageBase, fuelTransactionExternalRecordId: 'fuel-phase14-transaction-linked-001', electionExternalRecordId: 'synthetic-election-affirmative-001', amountCents: 12550 },
          { ...linkageBase, fuelTransactionExternalRecordId: 'fuel-phase14-transaction-unlinked-001', contractorExternalRecordId: 'different-cardholder', electionExternalRecordId: 'synthetic-election-affirmative-002', amountCents: 8425 }
        ]
      }
    });
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.differences).toEqual(['fuel transaction fuel-phase14-transaction-unlinked-001 election linkage grain mismatch']);
    expect(reconcile.value.matched).toBe(false);
  });

  it('accepts a complete exact fuel election-linkage projection as reconciled evidence only', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const reconcile = await adapter.reconcile(fuelReconcileRequest([validFuelLinkage(), secondaryFuelLinkage()]));
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(true);
    expect(reconcile.value.differences).toEqual([]);
    expect(reconcile.value.expected.recordCount).toBe(2);
    expect(reconcile.value.actual.recordCount).toBe(2);
  });

  it('rejects fuel deduction linkage without signed affirmative election evidence', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const reconcile = await adapter.reconcile(fuelReconcileRequest([
      validFuelLinkage(),
      secondaryFuelLinkage({ electionSignedAffirmatively: false })
    ]));
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual(['fuel transaction fuel-phase14-transaction-unlinked-001 deduction lacks signed affirmative election linkage']);
  });

  it('rejects fuel deduction linkage when settlement and provider amounts differ', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const reconcile = await adapter.reconcile(fuelReconcileRequest([
      validFuelLinkage(),
      secondaryFuelLinkage({ amountCents: 8424 })
    ]));
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual(['fuel transaction fuel-phase14-transaction-unlinked-001 deduction amount differs from settlement linkage']);
  });

  it('rejects fuel deduction linkage when the settlement amount is absent', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const reconcile = await adapter.reconcile(fuelReconcileRequest([
      validFuelLinkage(),
      secondaryFuelLinkage({ amountCents: null })
    ]));
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual(['fuel transaction fuel-phase14-transaction-unlinked-001 deduction amount differs from settlement linkage']);
  });

  it('rejects malformed rows inside a fuel linkage projection instead of silently dropping them', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const reconcile = await adapter.reconcile(fuelReconcileRequest([
      validFuelLinkage(),
      secondaryFuelLinkage(),
      null,
      'not-a-linkage-row'
    ]));
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual(['settlement deduction linkage projection contains malformed rows']);
  });

  it('rejects orphan fuel settlement linkage rows that have no derived provider transaction', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const reconcile = await adapter.reconcile(fuelReconcileRequest([
      validFuelLinkage(),
      secondaryFuelLinkage(),
      validFuelLinkage({ fuelTransactionExternalRecordId: 'fuel-phase14-transaction-orphan-001' })
    ]));
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual(['settlement deduction linkage fuel-phase14-transaction-orphan-001 has no derived fuel transaction']);
  });

  it('rejects fuel settlement linkage rows missing their provider transaction identity', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const reconcile = await adapter.reconcile(fuelReconcileRequest([
      validFuelLinkage(),
      secondaryFuelLinkage(),
      validFuelLinkage({ fuelTransactionExternalRecordId: null })
    ]));
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual(['settlement deduction linkage row missing fuel transaction external record id']);
  });

  it('rejects duplicate fuel election-linkage projections as ambiguous instead of selecting one silently', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const reconcile = await adapter.reconcile(fuelReconcileRequest([
      validFuelLinkage(),
      secondaryFuelLinkage(),
      secondaryFuelLinkage({ electionExternalRecordId: 'synthetic-election-duplicate-002' })
    ]));
    if (reconcile.outcome !== 'success') throw new Error('expected success');
    expect(reconcile.value.matched).toBe(false);
    expect(reconcile.value.differences).toEqual(['fuel transaction fuel-phase14-transaction-unlinked-001 has duplicate election linkage projections']);
  });

  it('freezes Datatruck fixture records so pull consumers cannot tamper reconciliation evidence', async () => {
    const adapter = createMockIntegrationProviderAdapter('datatruck', fixture);
    const pull = await adapter.pull({ ...request('datatruck', 'pull'), entityType: 'freight_transaction' });
    if (pull.outcome !== 'success') throw new Error('expected success');
    const record = pull.value.records[0];
    expect(record).toBeDefined();
    expect(Object.isFrozen(record)).toBe(true);
    expect(Object.isFrozen(record?.payload)).toBe(true);
  });

  it('detaches Datatruck reconciliation evidence from later fixture object mutation', async () => {
    const mutableFixture = structuredClone(fixture) as MockProviderFixture;
    const adapter = createMockIntegrationProviderAdapter('datatruck', mutableFixture);
    const fixtureRecord = mutableFixture.providers.datatruck?.records[0];
    if (!fixtureRecord) throw new Error('missing datatruck fixture record');
    fixtureRecord.payload.amountCents = 1;
    const pull = await adapter.pull({ ...request('datatruck', 'pull'), entityType: 'freight_transaction' });
    if (pull.outcome !== 'success') throw new Error('expected success');
    expect(pull.value.records[0]?.payload.amountCents).toBe(125000);
  });

  it('fails Datatruck reconciliation closed on malformed cursors instead of throwing outside the adapter result', async () => {
    const adapter = createMockIntegrationProviderAdapter('datatruck', fixture);
    const reconcile = await adapter.reconcile({
      ...request('datatruck', 'reconcile'),
      entityType: 'freight_transaction',
      cursor: 'not-a synthetic cursor',
      expectedControlTotals: { recordCount: 0, payloadSha256: '0'.repeat(64) }
    });
    expect(reconcile.outcome).toBe('permanent_failure');
    if (reconcile.outcome !== 'success') expect(reconcile.failure.code).toBe('invalid_cursor');
  });

  it('keeps Datatruck control totals scoped to the exact selected entity window', async () => {
    const adapter = createMockIntegrationProviderAdapter('datatruck', fixture);
    const allPull = await adapter.pull(request('datatruck', 'pull'));
    const freightPull = await adapter.pull({ ...request('datatruck', 'pull'), entityType: 'freight_transaction' });
    if (allPull.outcome !== 'success' || freightPull.outcome !== 'success') throw new Error('expected success');
    expect(allPull.value.controlTotals.recordCount).toBe(2);
    expect(freightPull.value.controlTotals.recordCount).toBe(1);
    expect(freightPull.value.controlTotals.payloadSha256).not.toBe(allPull.value.controlTotals.payloadSha256);
    const wrongWindow = await adapter.reconcile({
      ...request('datatruck', 'reconcile'),
      entityType: 'freight_transaction',
      expectedControlTotals: allPull.value.controlTotals
    });
    if (wrongWindow.outcome !== 'success') throw new Error('expected success');
    expect(wrongWindow.value.matched).toBe(false);
    expect(wrongWindow.value.differences.join(' ')).toMatch(/recordCount/);
    expect(wrongWindow.value.differences).toContain('payload hash mismatch');
  });

  it('detects control-total tampering during reconciliation', async () => {
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const pull = await adapter.pull({ ...request('fuel_card', 'pull'), entityType: 'fuel_transaction' });
    if (pull.outcome !== 'success') throw new Error('expected success');
    const tampered = await adapter.reconcile({
      ...request('fuel_card', 'reconcile'),
      entityType: 'fuel_transaction',
      expectedControlTotals: { ...pull.value.controlTotals, payloadSha256: '0'.repeat(64) }
    });
    if (tampered.outcome !== 'success') throw new Error('expected success');
    expect(tampered.value.matched).toBe(false);
    expect(tampered.value.differences).toContain('payload hash mismatch');
  });

  it('replays adapter pull and reconciliation operations idempotently', async () => {
    const store = new InMemoryIntegrationIdempotencyStore();
    const adapter = createMockIntegrationProviderAdapter('fuel_card', fixture);
    const pullRequest = { ...request('fuel_card', 'pull'), entityType: 'fuel_transaction' };
    let pullCalls = 0;
    const pullInput = {
      store,
      scope: 'phase14-fuel-card-test',
      idempotencyKey: 'phase14-fuel-card-pull-replay-001',
      request: pullRequest,
      operation: async () => {
        pullCalls += 1;
        return adapter.pull(pullRequest);
      }
    };
    const firstPull = await executeIdempotentIntegrationOperation(pullInput);
    const secondPull = await executeIdempotentIntegrationOperation(pullInput);
    expect(firstPull.replayed).toBe(false);
    expect(secondPull.replayed).toBe(true);
    expect(pullCalls).toBe(1);
    if (firstPull.result.outcome !== 'success' || secondPull.result.outcome !== 'success') throw new Error('expected success');
    expect(secondPull.result.value.controlTotals).toEqual(firstPull.result.value.controlTotals);

    const reconcileRequest = request('fuel_card', 'reconcile');
    let reconcileCalls = 0;
    const reconcileInput = {
      store,
      scope: 'phase14-fuel-card-test',
      idempotencyKey: 'phase14-fuel-card-reconcile-replay-001',
      request: reconcileRequest,
      operation: async () => {
        reconcileCalls += 1;
        return adapter.reconcile(reconcileRequest);
      }
    };
    const firstReconcile = await executeIdempotentIntegrationOperation(reconcileInput);
    const secondReconcile = await executeIdempotentIntegrationOperation(reconcileInput);
    expect(firstReconcile.replayed).toBe(false);
    expect(secondReconcile.replayed).toBe(true);
    expect(reconcileCalls).toBe(1);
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
  it('declares the exact provider-neutral TMS capability contract', () => {
    const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
    expect(adapter.capabilities).toEqual({
      provider: 'tms_provider',
      direction: 'inbound',
      supportedOperations: ['pull', 'reconcile', 'health'],
      supportedEntityTypes: ['dispatch_order', 'load_tender', 'settlement_export'],
      mockOnly: true,
      productionActivated: false,
      productionWritebackEnabled: false,
      idempotencyRequired: true,
      retryOwnership: 'application',
      webhookAuthentication: 'not_applicable'
    });
  });

  it('pulls generic TMS dispatch, load, and settlement fixture records with control totals', async () => {
    const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
    for (const entityType of ['dispatch_order', 'load_tender', 'settlement_export'] as const) {
      const result = await adapter.pull({ ...request('tms_provider', 'pull'), entityType });
      if (result.outcome !== 'success') throw new Error('expected success');
      expect(result.value.records).toHaveLength(1);
      expect(result.value.records[0]?.entityType).toBe(entityType);
      expect(result.value.controlTotals.recordCount).toBe(1);
    }
  });

  it('reconciles TMS settlement-import projections as read-only diffs that are never auto-applied', async () => {
    const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
    const matchedProjection = [{
      settlementExportExternalRecordId: 'tms-phase14-settlement-001',
      loadExternalRecordId: 'tms-phase14-load-001',
      dispatchExternalRecordId: 'tms-phase14-dispatch-001',
      contractorExternalRecordId: 'dt-phase14-contractor-001',
      amountCents: 125000,
      revisionIdentifier: 'rev-1'
    }];
    const matched = await adapter.reconcile({ ...request('tms_provider', 'reconcile'), payload: { settlementImportProjection: matchedProjection } });
    if (matched.outcome !== 'success') throw new Error('expected success');
    expect(matched.value.matched).toBe(true);
    expect(matched.value.differences).toHaveLength(0);

    const amountMismatch = await adapter.reconcile({ ...request('tms_provider', 'reconcile'), payload: { settlementImportProjection: [{ ...matchedProjection[0]!, amountCents: 125001 }] } });
    if (amountMismatch.outcome !== 'success') throw new Error('expected success');
    expect(amountMismatch.value.matched).toBe(false);
    expect(amountMismatch.value.differences.join(' ')).toMatch(/amount differs/);

    const missingRow = await adapter.reconcile({ ...request('tms_provider', 'reconcile'), payload: { settlementImportProjection: [{ ...matchedProjection[0]!, settlementExportExternalRecordId: 'tms-phase14-settlement-absent' }] } });
    if (missingRow.outcome !== 'success') throw new Error('expected success');
    expect(missingRow.value.matched).toBe(false);
    expect(missingRow.value.differences.join(' ')).toMatch(/has no provider settlement export/);
    expect(missingRow.value.differences.join(' ')).toMatch(/has no settlement import row/);

    const emptyProjection = await adapter.reconcile({ ...request('tms_provider', 'reconcile'), payload: { settlementImportProjection: [] } });
    if (emptyProjection.outcome !== 'success') throw new Error('expected success');
    expect(emptyProjection.value.matched).toBe(false);
    expect(emptyProjection.value.differences.join(' ')).toMatch(/has no settlement import row/);
  });

  it('surfaces settlement control-totals mismatch as a diff and never auto-applies it', async () => {
    const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
    const pull = await adapter.pull({ ...request('tms_provider', 'pull'), entityType: 'settlement_export' });
    if (pull.outcome !== 'success') throw new Error('expected success');
    const mismatched = await adapter.reconcile({ ...request('tms_provider', 'reconcile'), entityType: 'settlement_export', expectedControlTotals: { recordCount: pull.value.controlTotals.recordCount + 1, payloadSha256: pull.value.controlTotals.payloadSha256 } });
    if (mismatched.outcome !== 'success') throw new Error('expected success');
    expect(mismatched.value.matched).toBe(false);
    expect(mismatched.value.differences.join(' ')).toMatch(/recordCount/);
  });

  it('reference implementation mapping covers every generic TMS entity type and conforms to declared vendor capabilities', () => {
    for (const genericEntityType of ['dispatch_order', 'load_tender', 'settlement_export'] as const) {
      expect(tmsReferenceRealizationsFor(genericEntityType).length).toBeGreaterThan(0);
    }
    const providerCapabilities = {
      datatruck: createMockIntegrationProviderAdapter('datatruck', fixture).capabilities.supportedEntityTypes
    };
    expect(validateTmsReferenceConformance({ providerCapabilities })).toEqual([]);
    expect(Object.keys(tmsGenericEntityReferenceMapping).sort()).toEqual(['dispatch_order', 'load_tender', 'settlement_export']);
  });

  it('reference implementation conformance fails closed when a vendor capability is missing', () => {
    const violations = validateTmsReferenceConformance({ providerCapabilities: { datatruck: ['freight_transaction'] } });
    expect(violations.length).toBeGreaterThan(0);
    expect(violations.join(' ')).toMatch(/equipment_assignment/);
  });

  it('replays TMS pulls idempotently without duplicating settlement evidence', async () => {
    const adapter = createMockIntegrationProviderAdapter('tms_provider', fixture);
    const store = new InMemoryIntegrationIdempotencyStore();
    const first = await executeIdempotentIntegrationOperation({
      store,
      scope: 'tms-test',
      idempotencyKey: 'tms-phase14-idempotency-probe-001',
      request: request('tms_provider', 'pull'),
      operation: () => adapter.pull(request('tms_provider', 'pull'))
    });
    const second = await executeIdempotentIntegrationOperation({
      store,
      scope: 'tms-test',
      idempotencyKey: 'tms-phase14-idempotency-probe-001',
      request: request('tms_provider', 'pull'),
      operation: () => adapter.pull(request('tms_provider', 'pull'))
    });
    expect(first.replayed).toBe(false);
    expect(second.replayed).toBe(true);
    expect(second.result).toEqual(first.result);
  });

});
