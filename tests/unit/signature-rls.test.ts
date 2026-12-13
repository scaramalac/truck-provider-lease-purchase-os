import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import {
  completeSyntheticEmbeddedSession,
  createEmbeddedSigningSession,
  createNonproductionSignatureEnvelope,
  recordAffirmativeElectronicConsent,
  recordPackageIntent
} from '@/lib/legal-workflow/signature-service';
import { firstOrganization } from './helpers';
import { createGeneratedSignatureFixtureInMigrationLane } from './legal-signature-fixture';

async function createCompletedSignatureEvidence(organizationId: string) {
  const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
  return systemDb(async (db) => {
    await recordAffirmativeElectronicConsent(db, {
      organizationId,
      contractorId: fixture.contractor_id,
      consentDocumentVersion: 'synthetic-consent-v1',
      typedLegalName: 'Synthetic Contractor Signer',
      affirmativeConsent: true,
      affirmativeIntent: true,
      identityAssertion: true
    });
    const envelope = await createNonproductionSignatureEnvelope(db, {
      organizationId,
      workflowInstanceId: fixture.workflow_instance_id,
      requestType: 'synthetic_preview',
      provider: 'synthetic',
      signingMode: 'embedded',
      documentInstanceIds: [fixture.required_document_instance_id],
      recipients: [{ key: 'contractor', role: 'contractor', fullName: 'Synthetic Contractor Signer', email: 'signer@example.invalid', signingOrder: 1, authenticationLevel: 'enhanced' }],
      fields: [{ documentKey: fixture.required_document_instance_id, recipientKey: 'contractor', fieldType: 'signature', pageNumber: 1, xPosition: 72, yPosition: 72, width: 144, height: 36, required: true }]
    });
    const recipient = await db.query<{ id: string; signatory_id: string }>(
      `select id,signatory_id from signature_envelope_recipients where organization_id=$1 and signature_envelope_id=$2 and recipient_role='contractor'`,
      [organizationId, envelope.signatureEnvelopeId]
    );
    const intentId = await recordPackageIntent(db, {
      organizationId,
      signatureRequestId: envelope.signatureRequestId,
      signatoryId: recipient.rows[0]!.signatory_id,
      documentInstanceIds: [fixture.required_document_instance_id],
      typedLegalName: 'Synthetic Contractor Signer',
      affirmativePackageIntent: true,
      identityAssertion: true,
      intentTextVersion: 'synthetic-package-intent-v1',
      authenticationMethod: 'test_authenticated_session',
      actorType: 'contractor'
    });
    const session = await createEmbeddedSigningSession(db, {
      organizationId,
      signatureEnvelopeId: envelope.signatureEnvelopeId,
      signatureEnvelopeRecipientId: recipient.rows[0]!.id,
      contractorId: fixture.contractor_id
    });
    await completeSyntheticEmbeddedSession(db, {
      organizationId,
      embeddedSigningSessionId: session.embeddedSigningSessionId,
      typedLegalName: 'Synthetic Contractor Signer',
      affirmativeSignatureIntent: true,
      identityAssertion: true,
      contractorId: fixture.contractor_id,
      actorType: 'contractor'
    });
    return {
      contractorId: fixture.contractor_id,
      signatureEnvelopeId: envelope.signatureEnvelopeId,
      recipientId: recipient.rows[0]!.id,
      intentId,
      embeddedSigningSessionId: session.embeddedSigningSessionId
    };
  });
}

describe('Phase 11 signature lifecycle RLS isolation', () => {
  it('allows only the owning contractor to read package recipients, documents, intent, sessions, and delivery evidence', async () => {
    const organizationId = await firstOrganization();
    const evidence = await createCompletedSignatureEvidence(organizationId);
    const otherContractor = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from contractors where organization_id=$1 and id<>$2 order by created_at limit 1`,
      [organizationId, evidence.contractorId]
    ));
    expect(otherContractor.rows[0]).toBeTruthy();

    const own = await withDbContext({ actorType: 'contractor', organizationId, contractorId: evidence.contractorId }, async (db) => {
      const result = await db.query<{ recipients: string; documents: string; intents: string; sessions: string; deliveries: string }>(
        `select
          (select count(*)::text from signature_envelope_recipients where signature_envelope_id=$1) recipients,
          (select count(*)::text from signature_envelope_documents where signature_envelope_id=$1) documents,
          (select count(*)::text from signature_package_intent_records where id=$2) intents,
          (select count(*)::text from embedded_signing_sessions where id=$3) sessions,
          (select count(*)::text from legal_document_delivery_records d join executed_legal_documents e on e.id=d.executed_legal_document_id and e.organization_id=d.organization_id join signature_envelope_documents sed on sed.id=e.signature_envelope_document_id where sed.signature_envelope_id=$1) deliveries`,
        [evidence.signatureEnvelopeId, evidence.intentId, evidence.embeddedSigningSessionId]
      );
      return result.rows[0]!;
    });
    expect(own).toMatchObject({ recipients: '1', documents: '1', intents: '1', sessions: '1' });
    expect(Number(own.deliveries)).toBeGreaterThan(0);

    for (const contractorId of [otherContractor.rows[0]!.id, null]) {
      const hidden = await withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) => {
        const result = await db.query<{ recipients: string; documents: string; intents: string; sessions: string; deliveries: string }>(
          `select
            (select count(*)::text from signature_envelope_recipients where signature_envelope_id=$1) recipients,
            (select count(*)::text from signature_envelope_documents where signature_envelope_id=$1) documents,
            (select count(*)::text from signature_package_intent_records where id=$2) intents,
            (select count(*)::text from embedded_signing_sessions where id=$3) sessions,
            (select count(*)::text from legal_document_delivery_records d join executed_legal_documents e on e.id=d.executed_legal_document_id and e.organization_id=d.organization_id join signature_envelope_documents sed on sed.id=e.signature_envelope_document_id where sed.signature_envelope_id=$1) deliveries`,
          [evidence.signatureEnvelopeId, evidence.intentId, evidence.embeddedSigningSessionId]
        );
        return result.rows[0]!;
      });
      expect(hidden).toMatchObject({ recipients: '0', documents: '0', intents: '0', sessions: '0', deliveries: '0' });
    }

    const secondOrganizationId = await systemDb(async (db) => {
      const inserted = await db.query<{ id: string }>(`insert into organizations(legal_name,organization_type) values('Synthetic RLS Cross Tenant Organization','equipment_lessor') on conflict do nothing returning id`);
      return inserted.rows[0]?.id ?? (await db.query<{ id: string }>(`select id from organizations where legal_name='Synthetic RLS Cross Tenant Organization'`)).rows[0]!.id;
    });
    const crossTenant = await withDbContext({ actorType: 'contractor', organizationId: secondOrganizationId, contractorId: evidence.contractorId }, async (db) => {
      const result = await db.query<{ recipients: string; documents: string; intents: string; sessions: string }>(
        `select
          (select count(*)::text from signature_envelope_recipients where signature_envelope_id=$1) recipients,
          (select count(*)::text from signature_envelope_documents where signature_envelope_id=$1) documents,
          (select count(*)::text from signature_package_intent_records where id=$2) intents,
          (select count(*)::text from embedded_signing_sessions where id=$3) sessions`,
        [evidence.signatureEnvelopeId, evidence.intentId, evidence.embeddedSigningSessionId]
      );
      return result.rows[0]!;
    });
    expect(crossTenant).toMatchObject({ recipients: '0', documents: '0', intents: '0', sessions: '0' });
  });
});
