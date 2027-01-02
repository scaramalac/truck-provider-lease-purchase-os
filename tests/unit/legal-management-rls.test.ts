import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { completeSyntheticEmbeddedSession, createEmbeddedSigningSession, createNonproductionSignatureEnvelope, recordAffirmativeElectronicConsent, recordPackageIntent } from '@/lib/legal-workflow/signature-service';
import { cancelSyntheticSignatureEnvelope, recordManualExecution, verifyManualExecution } from '@/lib/legal-workflow/lifecycle-operations';
import { arrangeSessionBindingForLiteralHash, firstOrganization, firstUser, hash64, suffix } from './helpers';
import { createGeneratedSignatureFixtureInMigrationLane } from './legal-signature-fixture';

// 0321-genus arrangement completion: this suite is the direct RLS-boundary oracle for the
// legal workflow lineage family 0321 rebound to the server-side session binding. Production
// management request lanes always carry a real auth_sessions row whose hash lands in the
// app.session_token_hash transaction GUC; the pre-repair arrangement asserted only the mutable
// organization/user GUCs, so the positive management-write atoms correctly refused under the
// rebound policies. Arrangement now provides exactly what production provides — a real
// auth_sessions row per actor (migration-owner fixture lane holds the insert authority) whose
// literal hash is carried explicitly in the actor context. No assertion, policy, or negative
// atom is altered.
async function managementContext(organizationId: string, userId: string) {
  const sessionTokenHash = `mgmt-rls-${suffix()}${suffix()}`.padEnd(64, '0').slice(0, 64);
  await arrangeSessionBindingForLiteralHash(organizationId, userId, sessionTokenHash);
  return { actorType: 'management' as const, organizationId, userId, sessionTokenHash };
}

async function createFixtureWithConsent(organizationId: string) {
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
    return fixture;
  });
}

describe('Phase 11 management legal operations under tenant-scoped RLS', () => {
  it('creates, countersigns, and cancels a synthetic package without system database privilege', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const fixture = await createFixtureWithConsent(organizationId);

    const result = await withDbContext(await managementContext(organizationId, userId), async (db) => {
      const recipients = [
        { key: 'contractor', role: 'contractor', fullName: 'Synthetic Contractor Signer', email: `contractor-${suffix()}@example.invalid`, signingOrder: 1, authenticationLevel: 'standard' as const },
        { key: 'carrier', role: 'carrier', fullName: 'Synthetic Carrier Countersigner', email: `carrier-${suffix()}@example.invalid`, signingOrder: 1, authenticationLevel: 'standard' as const }
      ];
      const envelope = await createNonproductionSignatureEnvelope(db, {
        organizationId,
        workflowInstanceId: fixture.workflow_instance_id,
        requestType: 'synthetic_preview',
        provider: 'synthetic',
        signingMode: 'embedded',
        documentInstanceIds: [fixture.required_document_instance_id],
        recipients,
        fields: recipients.map((recipient) => ({ documentKey: fixture.required_document_instance_id, recipientKey: recipient.key, fieldType: 'signature' as const, pageNumber: 1, xPosition: 72, yPosition: 72, width: 180, height: 32, required: true })),
        createdBy: userId
      });
      const carrier = await db.query<{ id: string; signatory_id: string }>(
        `select id,signatory_id from signature_envelope_recipients where organization_id=$1 and signature_envelope_id=$2 and recipient_role='carrier'`,
        [organizationId, envelope.signatureEnvelopeId]
      );
      await recordPackageIntent(db, {
        organizationId,
        signatureRequestId: envelope.signatureRequestId,
        signatoryId: carrier.rows[0]!.signatory_id,
        documentInstanceIds: [fixture.required_document_instance_id],
        typedLegalName: 'Synthetic Carrier Countersigner',
        affirmativePackageIntent: true,
        identityAssertion: true,
        intentTextVersion: 'synthetic-package-intent-v1',
        authenticationMethod: 'management_authenticated_session',
        actorType: 'management',
        actorUserId: userId
      });
      const session = await createEmbeddedSigningSession(db, {
        organizationId,
        signatureEnvelopeId: envelope.signatureEnvelopeId,
        signatureEnvelopeRecipientId: carrier.rows[0]!.id,
        authenticatedUserId: userId
      });
      const completion = await completeSyntheticEmbeddedSession(db, {
        organizationId,
        embeddedSigningSessionId: session.embeddedSigningSessionId,
        typedLegalName: 'Synthetic Carrier Countersigner',
        affirmativeSignatureIntent: true,
        identityAssertion: true,
        authenticatedUserId: userId,
        actorType: 'management'
      });
      const cancelled = await cancelSyntheticSignatureEnvelope(db, {
        organizationId,
        signatureEnvelopeId: envelope.signatureEnvelopeId,
        reason: 'synthetic management RLS validation cancellation',
        actorUserId: userId
      });
      return { completion, cancelled, envelopeId: envelope.signatureEnvelopeId };
    });

    expect(result.completion.completed).toBe(false);
    expect(result.cancelled.cancelled).toBe(true);

    const state = await systemDb(async (db) => db.query<{ envelope_status: string; recipient_signed: string }>(
      `select se.status envelope_status,count(*) filter(where ser.status='signed')::text recipient_signed
         from signature_envelopes se join signature_envelope_recipients ser on ser.signature_envelope_id=se.id and ser.organization_id=se.organization_id
        where se.organization_id=$1 and se.id=$2 group by se.status`,
      [organizationId, result.envelopeId]
    ));
    expect(state.rows[0]).toMatchObject({ envelope_status: 'cancelled', recipient_signed: '1' });
  });

  it('rejects a management-scoped operation when the envelope belongs to another tenant', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const fixture = await createFixtureWithConsent(organizationId);
    const envelope = await withDbContext(await managementContext(organizationId, userId), async (db) => createNonproductionSignatureEnvelope(db, {
      organizationId,
      workflowInstanceId: fixture.workflow_instance_id,
      requestType: 'synthetic_preview',
      provider: 'synthetic',
      signingMode: 'embedded',
      documentInstanceIds: [fixture.required_document_instance_id],
      recipients: [{ key: 'contractor', role: 'contractor', fullName: 'Synthetic Contractor Signer', email: `cross-${suffix()}@example.invalid`, signingOrder: 1, authenticationLevel: 'standard' as const }],
      fields: [{ documentKey: fixture.required_document_instance_id, recipientKey: 'contractor', fieldType: 'signature' as const, pageNumber: 1, xPosition: 72, yPosition: 72, width: 180, height: 32, required: true }],
      createdBy: userId
    }));
    const otherOrganizationId = await systemDb(async (db) => {
      const row = await db.query<{ id: string }>(`insert into organizations(legal_name,organization_type) values($1,'equipment_lessor') returning id`, [`Synthetic Management RLS Other Org ${suffix()}`]);
      return row.rows[0]!.id;
    });

    // Strongest production-legitimate cross-tenant probe shape: a real management actor who
    // is a genuine member of the OTHER tenant, carrying a real session bound to that tenant,
    // still cannot reach the first tenant's envelope — the session-bound organization is the
    // boundary, not the caller-asserted organization GUC.
    const otherUserId = await migrationFixtureDb(async (db) => {
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,'Synthetic Cross Tenant Manager','active',false) returning id`, [`cross-tenant-${suffix()}@example.invalid`]);
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`, [otherOrganizationId, user.rows[0]!.id]);
      return user.rows[0]!.id;
    });

    await expect(withDbContext(await managementContext(otherOrganizationId, otherUserId), async (db) => cancelSyntheticSignatureEnvelope(db, {
      organizationId: otherOrganizationId,
      signatureEnvelopeId: envelope.signatureEnvelopeId,
      reason: 'cross tenant cancellation attempt',
      actorUserId: otherUserId
    }))).rejects.toThrow(/signature envelope not found/);
  });

  it('submits and independently verifies manual execution evidence without system database privilege', async () => {
    const organizationId = await firstOrganization();
    const reviewerId = await firstUser();
    const fixture = await createFixtureWithConsent(organizationId);
    const tag = suffix();
    const submitterId = await migrationFixtureDb(async (db) => {
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,'Synthetic Manual RLS Submitter','active',false) returning id`, [`manual-rls-${tag}@example.invalid`]);
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`, [organizationId, user.rows[0]!.id]);
      return user.rows[0]!.id;
    });

    const manual = await withDbContext(await managementContext(organizationId, submitterId), async (db) => {
      const object = await db.query<{ id: string }>(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,malware_scan_status,malware_scan_completed_at)
         values($1,$2,'contractor',$2,$3,'manual-rls.pdf','application/pdf',128,$4,'restricted','clean',now()) returning id`,
        [organizationId, fixture.contractor_id, `manual-rls/${tag}.pdf`, hash64(tag)]
      );
      const manualExecutionRecordId = await recordManualExecution(db, {
        organizationId,
        workflowInstanceId: fixture.workflow_instance_id,
        requiredDocumentInstanceId: fixture.required_document_instance_id,
        executionMethod: 'wet_signature',
        receivedDocumentObjectId: object.rows[0]!.id,
        actorUserId: submitterId,
        evidence: { syntheticManagementRls: true }
      });
      return { manualExecutionRecordId, documentObjectId: object.rows[0]!.id };
    });

    await expect(withDbContext(await managementContext(organizationId, submitterId), async (db) => verifyManualExecution(db, {
      organizationId,
      manualExecutionRecordId: manual.manualExecutionRecordId,
      reviewerUserId: submitterId,
      verificationNotes: 'self review negative'
    }))).rejects.toThrow(/independent review/);

    const verified = await withDbContext(await managementContext(organizationId, reviewerId), async (db) => verifyManualExecution(db, {
      organizationId,
      manualExecutionRecordId: manual.manualExecutionRecordId,
      reviewerUserId: reviewerId,
      verificationNotes: 'synthetic management RLS verification'
    }));
    expect(verified.verified).toBe(true);

    const state = await systemDb(async (db) => db.query<{ immutable: boolean; verification_status: string }>(
      `select d.immutable_executed immutable,m.verification_status
         from manual_execution_records m join document_objects d on d.id=m.received_document_object_id and d.organization_id=m.organization_id
        where m.organization_id=$1 and m.id=$2`,
      [organizationId, manual.manualExecutionRecordId]
    ));
    expect(state.rows[0]).toMatchObject({ immutable: true, verification_status: 'verified' });
  });
});
