import '../load-env-helper';
import { createHmac } from 'node:crypto';
import { sha256Hex } from '@/lib/legal-workflow/signature-provider';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { createNonproductionSignatureEnvelope, ingestSignatureWebhook, recordAffirmativeElectronicConsent } from '@/lib/legal-workflow/signature-service';
import { firstOrganization } from './helpers';
import { createGeneratedSignatureFixtureInMigrationLane } from './legal-signature-fixture';

async function signatureReadyDocument(organizationId: string) {
  return createGeneratedSignatureFixtureInMigrationLane(organizationId);
}

describe('Phase 11 nonproduction signature service', () => {
  it('requires affirmative consent/intent/identity before creating an envelope, then creates only a blocked draft', async () => {
    const organizationId = await firstOrganization();
    const fixture = await signatureReadyDocument(organizationId);
    const recipients = [{ key: 'contractor', role: 'contractor', fullName: 'Synthetic Contractor Signer', email: 'signer@example.invalid', signingOrder: 1, authenticationLevel: 'enhanced' as const }];
    const fields = [{ documentKey: fixture.required_document_instance_id, recipientKey: 'contractor', fieldType: 'signature' as const, pageNumber: 1, xPosition: 72, yPosition: 72, width: 144, height: 36, required: true }];

    await systemDb(async (db) => db.query(`insert into electronic_consent_records(organization_id,contractor_id,consent_type,consent_document_version,action,consent_method,intent_confirmed,evidence) values($1,$2,'electronic_signatures','synthetic-consent-v1','withdrawn','test_setup_withdrawal',false,'{}'::jsonb)`, [organizationId, fixture.contractor_id]));
    await expect(systemDb(async (db) => createNonproductionSignatureEnvelope(db, {
      organizationId,
      workflowInstanceId: fixture.workflow_instance_id,
      requestType: 'synthetic_preview',
      provider: 'synthetic',
      signingMode: 'embedded',
      documentInstanceIds: [fixture.required_document_instance_id],
      recipients,
      fields
    }))).rejects.toThrow(/consent and intent/);

    await expect(systemDb(async (db) => recordAffirmativeElectronicConsent(db, {
      organizationId,
      contractorId: fixture.contractor_id,
      consentDocumentVersion: 'synthetic-consent-v1',
      typedLegalName: 'Synthetic Contractor Signer',
      affirmativeConsent: true,
      affirmativeIntent: false,
      identityAssertion: true
    }))).rejects.toThrow(/separate affirmative acts/);

    const consentId = await systemDb(async (db) => recordAffirmativeElectronicConsent(db, {
      organizationId,
      contractorId: fixture.contractor_id,
      consentDocumentVersion: 'synthetic-consent-v1',
      typedLegalName: 'Synthetic Contractor Signer',
      affirmativeConsent: true,
      affirmativeIntent: true,
      identityAssertion: true,
      userAgent: 'vitest-synthetic-agent'
    }));
    expect(consentId).toBeTruthy();

    const created = await systemDb(async (db) => createNonproductionSignatureEnvelope(db, {
      organizationId,
      workflowInstanceId: fixture.workflow_instance_id,
      requestType: 'synthetic_preview',
      provider: 'synthetic',
      signingMode: 'embedded',
      documentInstanceIds: [fixture.required_document_instance_id],
      recipients,
      fields
    }));
    expect(created.providerEnvelope.status).toBe('created');

    const persisted = await systemDb(async (db) => db.query<{ request_status: string; nonbinding: boolean; envelope_status: string; workflow_instance_id: string; document_count: string; recipient_count: string; field_count: string }>(
      `select sr.status request_status,sr.nonbinding_synthetic::text nonbinding,se.status envelope_status,se.workflow_instance_id::text,
        (select count(*)::text from signature_envelope_documents where signature_envelope_id=se.id) document_count,
        (select count(*)::text from signature_envelope_recipients where signature_envelope_id=se.id) recipient_count,
        (select count(*)::text from signature_fields sf join signature_envelope_documents sed on sed.id=sf.signature_envelope_document_id where sed.signature_envelope_id=se.id) field_count
       from signature_requests sr join signature_envelopes se on se.signature_request_id=sr.id and se.organization_id=sr.organization_id
       where sr.organization_id=$1 and sr.id=$2`,
      [organizationId, created.signatureRequestId]
    ));
    expect(persisted.rows[0]).toMatchObject({ request_status: 'draft', envelope_status: 'created', workflow_instance_id: fixture.workflow_instance_id, document_count: '1', recipient_count: '1', field_count: '1' });
    expect(persisted.rows[0]!.nonbinding).toBe('true');

    const repeated = await systemDb(async (db) => createNonproductionSignatureEnvelope(db, {
      organizationId,
      workflowInstanceId: fixture.workflow_instance_id,
      requestType: 'synthetic_preview',
      provider: 'synthetic',
      signingMode: 'embedded',
      documentInstanceIds: [fixture.required_document_instance_id],
      recipients,
      fields
    }));
    expect(repeated.signatureEnvelopeId).toBe(created.signatureEnvelopeId);
    await expect(systemDb(async (db) => createNonproductionSignatureEnvelope(db, {
      organizationId,
      workflowInstanceId: fixture.workflow_instance_id,
      requestType: 'synthetic_preview',
      provider: 'synthetic',
      signingMode: 'embedded',
      documentInstanceIds: [fixture.required_document_instance_id],
      recipients: [{ ...recipients[0]!, email: 'changed-signer@example.invalid' }],
      fields
    }))).rejects.toThrow(/active authoritative signature envelope/);
  });

  it('accepts verified webhooks without treating completion as execution, quarantines tampering, and deduplicates events', async () => {
    const organizationId = await firstOrganization();
    const envelope = await systemDb(async (db) => db.query<{ id: string; provider_envelope_id: string }>(
      `select id,provider_envelope_id from signature_envelopes where organization_id=$1 and provider='synthetic' order by created_at desc limit 1`,
      [organizationId]
    ));
    const row = envelope.rows[0];
    if (!row?.provider_envelope_id) throw new Error('synthetic envelope fixture missing');
    const secret = 'synthetic-webhook-secret';
    const body = JSON.stringify({ eventId: `evt-${row.id}-completed`, envelopeId: row.provider_envelope_id, eventType: 'completed', occurredAt: new Date().toISOString() });
    const signature = createHmac('sha256', secret).update(body).digest('hex');

    const accepted = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider: 'synthetic', headers: { 'x-synthetic-signature': signature }, rawBody: body, secret }));
    expect(accepted.accepted).toBe(true);
    expect(accepted.requiresDirectProviderReconciliation).toBe(true);
    const duplicate = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider: 'synthetic', headers: { 'x-synthetic-signature': signature }, rawBody: body, secret }));
    expect(duplicate.duplicate).toBe(true);

    const tampered = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider: 'synthetic', headers: { 'x-synthetic-signature': signature }, rawBody: body.replace('completed', 'declined'), secret }));
    expect(tampered.accepted).toBe(false);

    const evidence = await systemDb(async (db) => db.query<{ envelope_status: string; executed_count: string; reconciliation_count: string; quarantined_count: string }>(
      `select se.status envelope_status,
        (select count(*)::text from executed_legal_documents eld join signature_envelope_documents sed on sed.id=eld.signature_envelope_document_id where sed.signature_envelope_id=se.id) executed_count,
        (select count(*)::text from signature_reconciliation_runs where signature_envelope_id=se.id) reconciliation_count,
        (select count(*)::text from signature_webhook_intake where claimed_provider_envelope_id=$3 and processing_status='quarantined') quarantined_count
       from signature_envelopes se where se.organization_id=$1 and se.id=$2`,
      [organizationId,row.id,`sha256:${sha256Hex(row.provider_envelope_id)}`]
    ));
    expect(evidence.rows[0]!.envelope_status).toBe('completed');
    expect(evidence.rows[0]!.executed_count).toBe('0');
    expect(Number(evidence.rows[0]!.reconciliation_count)).toBeGreaterThan(0);
    expect(Number(evidence.rows[0]!.quarantined_count)).toBeGreaterThan(0);

    const regressionBody = JSON.stringify({ eventId: `evt-${row.id}-regression`, envelopeId: row.provider_envelope_id, eventType: 'sent', occurredAt: new Date().toISOString() });
    const regressionSignature = createHmac('sha256', secret).update(regressionBody).digest('hex');
    const regression = await systemDb(async (db) => ingestSignatureWebhook(db, { organizationId, provider: 'synthetic', headers: { 'x-synthetic-signature': regressionSignature }, rawBody: regressionBody, secret }));
    expect(regression.accepted).toBe(true);
    const regressionEvidence = await systemDb(async (db) => db.query<{ envelope_status: string; run_status: string; status_application: string; completed: boolean }>(
      `select se.status envelope_status,rr.status run_status,rr.provider_payload->>'statusApplication' status_application,(rr.completed_at is not null) completed
         from signature_envelopes se join signature_reconciliation_runs rr on rr.signature_envelope_id=se.id and rr.organization_id=se.organization_id
        where se.organization_id=$1 and se.id=$2 and rr.provider_payload->>'providerEventIdentifier'=$3
        order by rr.started_at desc limit 1`,
      [organizationId,row.id,`evt-${row.id}-regression`]
    ));
    expect(regressionEvidence.rows[0]).toMatchObject({ envelope_status: 'completed', run_status: 'completed', status_application: 'ignored_existing_terminal', completed: true });
  });
  it('serializes concurrent exact envelope creation into one authoritative idempotent envelope', async () => {
    const organizationId = await firstOrganization();
    const fixture = await signatureReadyDocument(organizationId);
    await systemDb(async (db) => recordAffirmativeElectronicConsent(db, {
      organizationId,
      contractorId: fixture.contractor_id,
      consentDocumentVersion: 'synthetic-consent-v1',
      typedLegalName: 'Synthetic Contractor Signer',
      affirmativeConsent: true,
      affirmativeIntent: true,
      identityAssertion: true
    }));
    const input = {
      organizationId,
      workflowInstanceId: fixture.workflow_instance_id,
      requestType: 'synthetic_preview' as const,
      provider: 'synthetic' as const,
      signingMode: 'embedded' as const,
      documentInstanceIds: [fixture.required_document_instance_id],
      recipients: [
        { key: 'contractor', role: 'contractor', fullName: 'Synthetic Contractor Signer', email: 'concurrent-signer@example.invalid', signingOrder: 1, authenticationLevel: 'standard' as const },
        { key: 'carrier', role: 'carrier', fullName: 'Synthetic Carrier Signer', email: 'concurrent-carrier@example.invalid', signingOrder: 2, authenticationLevel: 'enhanced' as const }
      ],
      fields: [
        { documentKey: fixture.required_document_instance_id, recipientKey: 'contractor', fieldType: 'signature' as const, pageNumber: 1, xPosition: 72, yPosition: 72, width: 144, height: 36, required: true },
        { documentKey: fixture.required_document_instance_id, recipientKey: 'carrier', fieldType: 'date' as const, pageNumber: 1, xPosition: 220, yPosition: 72, width: 100, height: 24, required: false }
      ]
    };
    const results = await Promise.all([
      systemDb(async (db) => createNonproductionSignatureEnvelope(db, input)),
      systemDb(async (db) => createNonproductionSignatureEnvelope(db, input))
    ]);
    expect(results[0].signatureEnvelopeId).toBe(results[1].signatureEnvelopeId);
    const reordered = await systemDb(async (db) => createNonproductionSignatureEnvelope(db, {
      ...input,
      recipients: [...input.recipients].reverse(),
      fields: [...input.fields].reverse()
    }));
    expect(reordered.signatureEnvelopeId).toBe(results[0].signatureEnvelopeId);
    const counts = await systemDb(async (db) => db.query<{ envelopes: string; requests: string }>(
      `select count(distinct se.id)::text envelopes,count(distinct sr.id)::text requests
         from signature_envelopes se join signature_requests sr on sr.id=se.signature_request_id and sr.organization_id=se.organization_id
        where se.organization_id=$1 and se.workflow_instance_id=$2`,
      [organizationId,fixture.workflow_instance_id]
    ));
    expect(counts.rows[0]).toMatchObject({ envelopes: '1', requests: '1' });
  });
});
