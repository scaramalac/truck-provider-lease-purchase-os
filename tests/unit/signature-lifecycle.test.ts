import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { createNonproductionSignatureEnvelope, recordAffirmativeElectronicConsent, recordPackageIntent, createEmbeddedSigningSession, completeSyntheticEmbeddedSession, reconcileSignatureEnvelope } from '@/lib/legal-workflow/signature-service';
import { createSignatureProviderAdapter, sha256Hex } from '@/lib/legal-workflow/signature-provider';
import { firstOrganization } from './helpers';
import { createGeneratedSignatureFixtureInMigrationLane } from './legal-signature-fixture';

async function recipientSigner(db: Parameters<Parameters<typeof systemDb>[0]>[0], organizationId: string, envelopeId: string, role: string) {
  const result = await db.query<{ id: string; signatory_id: string }>(
    `select id,signatory_id from signature_envelope_recipients where organization_id=$1 and signature_envelope_id=$2 and recipient_role=$3`,
    [organizationId,envelopeId,role]
  );
  return result.rows[0]!;
}

describe('Phase 11 synthetic signing lifecycle', () => {
  it('requires package intent before embedded access and creates validated nonbinding execution/delivery evidence only after all recipients sign', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
    await systemDb(async (db) => {
      await recordAffirmativeElectronicConsent(db, {
        organizationId,
        contractorId: fixture.contractor_id,
        consentDocumentVersion: 'synthetic-consent-v1',
        typedLegalName: 'Synthetic Contractor Signer',
        affirmativeConsent: true,
        affirmativeIntent: true,
        identityAssertion: true
      });
      const recipients = [
        { key: 'contractor', role: 'contractor', fullName: 'Synthetic Contractor Signer', email: 'contractor-signer@example.invalid', signingOrder: 1, authenticationLevel: 'standard' as const },
        { key: 'carrier', role: 'carrier', fullName: 'Synthetic Carrier Countersigner', email: 'carrier-signer@example.invalid', signingOrder: 1, authenticationLevel: 'standard' as const }
      ];
      const envelope = await createNonproductionSignatureEnvelope(db, {
        organizationId,
        workflowInstanceId: fixture.workflow_instance_id,
        requestType: 'synthetic_preview',
        provider: 'synthetic',
        signingMode: 'embedded',
        documentInstanceIds: [fixture.required_document_instance_id],
        recipients,
        fields: recipients.map((recipient) => ({ documentKey: fixture.required_document_instance_id, recipientKey: recipient.key, fieldType: 'signature' as const, pageNumber: 1, xPosition: 72, yPosition: 72, width: 180, height: 32, required: true }))
      });

      for (const [role, name, actorType] of [['contractor','Synthetic Contractor Signer','contractor'],['carrier','Synthetic Carrier Countersigner','management']] as const) {
        const recipient = await recipientSigner(db, organizationId, envelope.signatureEnvelopeId, role);
        await expect(createEmbeddedSigningSession(db, {
          organizationId,
          signatureEnvelopeId: envelope.signatureEnvelopeId,
          signatureEnvelopeRecipientId: recipient.id,
          contractorId: role === 'contractor' ? fixture.contractor_id : null
        })).rejects.toThrow(/package-specific affirmative intent/);

        await recordPackageIntent(db, {
          organizationId,
          signatureRequestId: envelope.signatureRequestId,
          signatoryId: recipient.signatory_id,
          documentInstanceIds: [fixture.required_document_instance_id],
          typedLegalName: name,
          affirmativePackageIntent: true,
          identityAssertion: true,
          intentTextVersion: 'synthetic-package-intent-v1',
          authenticationMethod: actorType === 'contractor' ? 'contractor_portal_authenticated_session' : 'management_authenticated_session',
          actorType,
          ipAddress: '203.0.113.10',
          userAgent: `vitest-${role}-signing-agent`
        });
        const session = await createEmbeddedSigningSession(db, {
          organizationId,
          signatureEnvelopeId: envelope.signatureEnvelopeId,
          signatureEnvelopeRecipientId: recipient.id,
          contractorId: role === 'contractor' ? fixture.contractor_id : null
        });
        await expect(completeSyntheticEmbeddedSession(db, {
          organizationId,
          embeddedSigningSessionId: session.embeddedSigningSessionId,
          typedLegalName: `${name} Wrong`,
          affirmativeSignatureIntent: true,
          identityAssertion: true,
          contractorId: role === 'contractor' ? fixture.contractor_id : null,
          actorType
        })).rejects.toThrow(/does not match/);

        const completion = await completeSyntheticEmbeddedSession(db, {
          organizationId,
          embeddedSigningSessionId: session.embeddedSigningSessionId,
          typedLegalName: name,
          affirmativeSignatureIntent: true,
          identityAssertion: true,
          contractorId: role === 'contractor' ? fixture.contractor_id : null,
          actorType,
          ipAddress: '203.0.113.10',
          userAgent: `vitest-${role}-signing-agent`
        });
        expect(completion.completed).toBe(role === 'carrier');
      }

      const evidence = await db.query<{ envelope_status: string; executed: string; validated: string; delivered: string; document_state: string; sessions: string }>(
        `select
          (select status from signature_envelopes where organization_id=$1 and id=$2) envelope_status,
          count(eld.id)::text executed,
          count(eld.id) filter(where eld.independent_validation_status='validated')::text validated,
          (select count(*)::text from legal_document_delivery_records d join executed_legal_documents e2 on e2.id=d.executed_legal_document_id and e2.organization_id=d.organization_id where d.organization_id=$1 and e2.required_document_instance_id=$3 and d.status='delivered') delivered,
          (select state from legal_required_document_instances where organization_id=$1 and id=$3) document_state,
          (select count(*)::text from embedded_signing_sessions where organization_id=$1 and signature_envelope_id=$2 and status='completed') sessions
         from executed_legal_documents eld
         where eld.organization_id=$1 and eld.required_document_instance_id=$3
         group by eld.organization_id`,
        [organizationId,envelope.signatureEnvelopeId,fixture.required_document_instance_id]
      );
      expect(evidence.rows[0]).toMatchObject({ envelope_status: 'completed', executed: '1', validated: '1', delivered: '2', document_state: 'executed_copy_delivered', sessions: '2' });
      const captureEvidence = await db.query<{ intent_ip_present: boolean; intent_agent_hash: string | null; session_ip_present: boolean; session_agent_hash: string | null }>(
        `select
          (select (evidence->'capture'->>'ipAddressPresent')::boolean from signature_package_intent_records where organization_id=$1 and signature_request_id=$3 and evidence->'capture'->>'userAgentHash'=$4 limit 1) intent_ip_present,
          (select evidence->'capture'->>'userAgentHash' from signature_package_intent_records where organization_id=$1 and signature_request_id=$3 and evidence->'capture'->>'userAgentHash'=$4 limit 1) intent_agent_hash,
          (select (evidence->'capture'->>'ipAddressPresent')::boolean from embedded_signing_sessions where organization_id=$1 and signature_envelope_id=$2 and evidence->'capture'->>'userAgentHash'=$4 limit 1) session_ip_present,
          (select evidence->'capture'->>'userAgentHash' from embedded_signing_sessions where organization_id=$1 and signature_envelope_id=$2 and evidence->'capture'->>'userAgentHash'=$4 limit 1) session_agent_hash`,
        [organizationId,envelope.signatureEnvelopeId,envelope.signatureRequestId,sha256Hex('vitest-contractor-signing-agent')]
      );
      expect(captureEvidence.rows[0]).toEqual({ intent_ip_present: true, intent_agent_hash: sha256Hex('vitest-contractor-signing-agent'), session_ip_present: true, session_agent_hash: sha256Hex('vitest-contractor-signing-agent') });
      const providerArtifacts = await createSignatureProviderAdapter('synthetic').retrieveSignedDocuments(envelope.providerEnvelope.providerEnvelopeId);
      expect(providerArtifacts).toHaveLength(1);
      expect(providerArtifacts[0]!.sha256).toMatch(/^[0-9a-f]{64}$/);
      const reconciled = await reconcileSignatureEnvelope(db, { organizationId, signatureEnvelopeId: envelope.signatureEnvelopeId });
      expect(reconciled.providerEnvelope?.status).toBe('completed');
      expect(reconciled.reconciliationStatus).toBe('matched');
    });
  });
});
