import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { cancelSyntheticSignatureEnvelope, declineSyntheticEnvelopeRecipient, expireEmbeddedSigningSessions, recordManualExecution, verifyManualExecution } from '@/lib/legal-workflow/lifecycle-operations';
import { completeSyntheticEmbeddedSession, createEmbeddedSigningSession, createNonproductionSignatureEnvelope, reconcileSignatureEnvelope, recordAffirmativeElectronicConsent, recordPackageIntent } from '@/lib/legal-workflow/signature-service';
import { sha256Hex } from '@/lib/legal-workflow/signature-provider';
import { firstOrganization, firstUser } from './helpers';
import { createGeneratedSignatureFixtureInMigrationLane } from './legal-signature-fixture';

type Db = Parameters<Parameters<typeof systemDb>[0]>[0];

async function envelopeForFixture(db: Db, organizationId: string, fixture: Awaited<ReturnType<typeof createGeneratedSignatureFixtureInMigrationLane>>) {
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
  return createNonproductionSignatureEnvelope(db, {
    organizationId,
    workflowInstanceId: fixture.workflow_instance_id,
    requestType: 'synthetic_preview',
    provider: 'synthetic',
    signingMode: 'embedded',
    documentInstanceIds: [fixture.required_document_instance_id],
    recipients,
    fields: recipients.map((recipient) => ({ documentKey: fixture.required_document_instance_id, recipientKey: recipient.key, fieldType: 'signature' as const, pageNumber: 1, xPosition: 72, yPosition: 72, width: 180, height: 32, required: true }))
  });
}

async function recipient(db: Db, organizationId: string, envelopeId: string, role: string) {
  const result = await db.query<{ id: string; signatory_id: string }>(`select id,signatory_id from signature_envelope_recipients where organization_id=$1 and signature_envelope_id=$2 and recipient_role=$3`, [organizationId,envelopeId,role]);
  return result.rows[0]!;
}

describe('Phase 11 lifecycle exception operations', () => {
  it('records contractor decline as an explicit terminal lifecycle outcome', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
    await systemDb(async (db) => {
      const envelope = await envelopeForFixture(db, organizationId, fixture);
      const contractorRecipient = await recipient(db, organizationId, envelope.signatureEnvelopeId, 'contractor');
      await declineSyntheticEnvelopeRecipient(db, {
        organizationId,
        signatureEnvelopeId: envelope.signatureEnvelopeId,
        signatureEnvelopeRecipientId: contractorRecipient.id,
        reason: 'contractor declined synthetic package after review',
        actorType: 'contractor',
        contractorId: fixture.contractor_id
      });
      const state = await db.query<{ envelope_status: string; request_status: string; recipient_status: string; document_state: string; events: string }>(
        `select se.status envelope_status,sr.status request_status,ser.status recipient_status,rdi.state document_state,
          (select count(*)::text from legal_workflow_events e where e.organization_id=se.organization_id and e.workflow_instance_id=se.workflow_instance_id and e.event_type='signature_envelope_declined') events
           from signature_envelopes se join signature_requests sr on sr.id=se.signature_request_id and sr.organization_id=se.organization_id
           join signature_envelope_recipients ser on ser.signature_envelope_id=se.id and ser.organization_id=se.organization_id and ser.id=$3
           join signature_envelope_documents sed on sed.signature_envelope_id=se.id and sed.organization_id=se.organization_id
           join legal_required_document_instances rdi on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id
          where se.organization_id=$1 and se.id=$2 limit 1`,
        [organizationId,envelope.signatureEnvelopeId,contractorRecipient.id]
      );
      expect(state.rows[0]).toMatchObject({ envelope_status: 'declined', request_status: 'declined', recipient_status: 'declined', document_state: 'declined', events: '1' });
      await expect(createEmbeddedSigningSession(db, { organizationId, signatureEnvelopeId: envelope.signatureEnvelopeId, signatureEnvelopeRecipientId: contractorRecipient.id, contractorId: fixture.contractor_id })).rejects.toThrow(/terminal/);
      await expect(db.query(
        `insert into embedded_signing_sessions(organization_id,signature_envelope_id,signature_envelope_recipient_id,signatory_id,provider_session_identifier,status,expires_at,evidence)
         values($1,$2,$3,$4,$5,'created',now()+interval '10 minutes','{}'::jsonb)`,
        [organizationId,envelope.signatureEnvelopeId,contractorRecipient.id,contractorRecipient.signatory_id,`direct-terminal-${Date.now()}`]
      )).rejects.toThrow(/terminal/);
    });
  });

  it('locks envelope document membership and hashes after preparation and terminal outcomes', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
    const setup = await systemDb(async (db) => {
      const envelope = await envelopeForFixture(db, organizationId, fixture);
      const contractorRecipient = await recipient(db, organizationId, envelope.signatureEnvelopeId, 'contractor');
      await recordPackageIntent(db, {
        organizationId,
        signatureRequestId: envelope.signatureRequestId,
        signatoryId: contractorRecipient.signatory_id,
        documentInstanceIds: [fixture.required_document_instance_id],
        typedLegalName: 'Synthetic Contractor Signer',
        affirmativePackageIntent: true,
        identityAssertion: true,
        intentTextVersion: 'synthetic-package-intent-v1',
        authenticationMethod: 'contractor_portal_authenticated_session',
        actorType: 'contractor'
      });
      await createEmbeddedSigningSession(db, { organizationId, signatureEnvelopeId: envelope.signatureEnvelopeId, signatureEnvelopeRecipientId: contractorRecipient.id, contractorId: fixture.contractor_id });
      const evidence = await db.query<{ id: string; status: string; other_document_id: string }>(
        `select sed.id,se.status,other.id other_document_id
           from signature_envelope_documents sed
           join signature_envelopes se on se.id=sed.signature_envelope_id and se.organization_id=sed.organization_id
           join legal_required_document_instances other on other.organization_id=sed.organization_id and other.workflow_instance_id=se.workflow_instance_id and other.id<>sed.required_document_instance_id
          where sed.organization_id=$1 and sed.signature_envelope_id=$2 limit 1`,
        [organizationId,envelope.signatureEnvelopeId]
      );
      expect(evidence.rows[0]!.status).toBe('sent');
      return { envelopeId: envelope.signatureEnvelopeId, envelopeDocumentId: evidence.rows[0]!.id, otherDocumentId: evidence.rows[0]!.other_document_id };
    });

    const insertAttempt = () => systemDb(async (db) => db.query(
      `insert into signature_envelope_documents(organization_id,signature_envelope_id,required_document_instance_id,document_hash)
       values($1,$2,$3,repeat('e',64))`,
      [organizationId,setup.envelopeId,setup.otherDocumentId]
    ));
    await expect(insertAttempt()).rejects.toThrow(/immutable after envelope preparation/);
    await expect(systemDb(async (db) => db.query(
      `update signature_envelope_documents set document_hash=repeat('f',64) where organization_id=$1 and id=$2`,
      [organizationId,setup.envelopeDocumentId]
    ))).rejects.toThrow(/immutable after envelope preparation/);
    await expect(systemDb(async (db) => db.query(
      `delete from signature_envelope_documents where organization_id=$1 and id=$2`,
      [organizationId,setup.envelopeDocumentId]
    ))).rejects.toThrow(/immutable after envelope preparation/);

    await systemDb(async (db) => cancelSyntheticSignatureEnvelope(db, { organizationId, signatureEnvelopeId: setup.envelopeId, reason: 'terminal immutability regression' }));
    await expect(insertAttempt()).rejects.toThrow(/immutable after envelope preparation/);
    const preserved = await systemDb(async (db) => db.query<{ count: string; hashes: string }>(
      `select count(*)::text count,count(distinct document_hash)::text hashes from signature_envelope_documents where organization_id=$1 and signature_envelope_id=$2`,
      [organizationId,setup.envelopeId]
    ));
    expect(preserved.rows[0]).toMatchObject({ count: '1', hashes: '1' });
  });

  it('cancels an incomplete synthetic package without touching completed evidence', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
    await systemDb(async (db) => {
      const envelope = await envelopeForFixture(db, organizationId, fixture);
      await cancelSyntheticSignatureEnvelope(db, { organizationId, signatureEnvelopeId: envelope.signatureEnvelopeId, reason: 'synthetic correction required before completion' });
      const state = await db.query<{ envelope_status: string; request_status: string; document_state: string }>(
        `select se.status envelope_status,sr.status request_status,rdi.state document_state
           from signature_envelopes se join signature_requests sr on sr.id=se.signature_request_id and sr.organization_id=se.organization_id
           join signature_envelope_documents sed on sed.signature_envelope_id=se.id and sed.organization_id=se.organization_id
           join legal_required_document_instances rdi on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id
          where se.organization_id=$1 and se.id=$2 limit 1`,
        [organizationId,envelope.signatureEnvelopeId]
      );
      expect(state.rows[0]).toMatchObject({ envelope_status: 'cancelled', request_status: 'cancelled', document_state: 'voided' });
      const contractorRecipient = await recipient(db, organizationId, envelope.signatureEnvelopeId, 'contractor');
      await expect(createEmbeddedSigningSession(db, { organizationId, signatureEnvelopeId: envelope.signatureEnvelopeId, signatureEnvelopeRecipientId: contractorRecipient.id, contractorId: fixture.contractor_id })).rejects.toThrow(/terminal/);
    });
  });

  it('expires active embedded sessions and expires the envelope only when no active recipients remain', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
    await systemDb(async (db) => {
      const envelope = await envelopeForFixture(db, organizationId, fixture);
      const contractorRecipient = await recipient(db, organizationId, envelope.signatureEnvelopeId, 'contractor');
      await recordPackageIntent(db, {
        organizationId,
        signatureRequestId: envelope.signatureRequestId,
        signatoryId: contractorRecipient.signatory_id,
        documentInstanceIds: [fixture.required_document_instance_id],
        typedLegalName: 'Synthetic Contractor Signer',
        affirmativePackageIntent: true,
        identityAssertion: true,
        intentTextVersion: 'synthetic-package-intent-v1',
        authenticationMethod: 'contractor_portal_authenticated_session',
        actorType: 'contractor'
      });
      const session = await createEmbeddedSigningSession(db, { organizationId, signatureEnvelopeId: envelope.signatureEnvelopeId, signatureEnvelopeRecipientId: contractorRecipient.id, contractorId: fixture.contractor_id, expiresMinutes: 1 });
      await db.query(`update embedded_signing_sessions set generated_at=now() - interval '2 minutes',expires_at=now() - interval '1 minute' where organization_id=$1 and id=$2`, [organizationId,session.embeddedSigningSessionId]);
      await db.query(`update signature_envelope_recipients set status='expired' where organization_id=$1 and signature_envelope_id=$2 and recipient_role='carrier'`, [organizationId,envelope.signatureEnvelopeId]);
      const result = await expireEmbeddedSigningSessions(db, { organizationId, signatureEnvelopeId: envelope.signatureEnvelopeId });
      expect(result.expiredSessionCount).toBe(1);
      expect(result.expiredEnvelopeIds).toContain(envelope.signatureEnvelopeId);
      const state = await db.query<{ envelope_status: string; document_state: string }>(
        `select se.status envelope_status,rdi.state document_state
           from signature_envelopes se join signature_envelope_documents sed on sed.signature_envelope_id=se.id and sed.organization_id=se.organization_id
           join legal_required_document_instances rdi on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id
          where se.organization_id=$1 and se.id=$2 limit 1`,
        [organizationId,envelope.signatureEnvelopeId]
      );
      expect(state.rows[0]).toMatchObject({ envelope_status: 'expired', document_state: 'expired' });
      await expect(createEmbeddedSigningSession(db, { organizationId, signatureEnvelopeId: envelope.signatureEnvelopeId, signatureEnvelopeRecipientId: contractorRecipient.id, contractorId: fixture.contractor_id })).rejects.toThrow(/terminal/);
    });
  });

  it('verifies wet/manual execution separately from electronic completion and creates delivered nonbinding evidence', async () => {
    const organizationId = await firstOrganization();
    const reviewerId = await firstUser();
    const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
    const arrangement = await systemDb(async (db) => {
      const hash = sha256Hex(`manual-wet-${fixture.required_document_instance_id}`);
      const object = await db.query<{ id: string }>(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,malware_scan_status,malware_scan_completed_at)
         values($1,$2,'contractor',$2,$3,'wet-signed.pdf','application/pdf',128,$4,'restricted','clean',now()) returning id`,
        [organizationId,fixture.contractor_id,`manual-${hash}`,hash]
      );
      return { object, hash };
    });
    const submitter = await migrationFixtureDb(async (db) => {
      const submitter = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,'Synthetic Manual Submitter','active',true) returning id`, [`synthetic.manual.submitter.${arrangement.hash.slice(0,12)}@example.invalid`]);
      await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`, [organizationId, submitter.rows[0]!.id]);
      return submitter;
    });
    await systemDb(async (db) => {
      const { object } = arrangement;
      const manualId = await recordManualExecution(db, {
        organizationId,
        workflowInstanceId: fixture.workflow_instance_id,
        requiredDocumentInstanceId: fixture.required_document_instance_id,
        executionMethod: 'wet_signature',
        receivedDocumentObjectId: object.rows[0]!.id,
        actorUserId: submitter.rows[0]!.id,
        evidence: { testFixture: true }
      });
      const pending = await db.query<{ state: string }>(`select state from legal_required_document_instances where organization_id=$1 and id=$2`, [organizationId,fixture.required_document_instance_id]);
      expect(pending.rows[0]!.state).toBe('awaiting_wet_signature');
      await expect(verifyManualExecution(db, { organizationId, manualExecutionRecordId: manualId, reviewerUserId: submitter.rows[0]!.id, verificationNotes: 'self review attempt' })).rejects.toThrow('independent review');
      const verified = await verifyManualExecution(db, { organizationId, manualExecutionRecordId: manualId, reviewerUserId: reviewerId, verificationNotes: 'synthetic scan and hash verified' });
      const evidence = await db.query<{ state: string; execution_method: string; validated: string; delivered: string; immutable: boolean }>(
        `select rdi.state,eld.execution_method,eld.independent_validation_status validated,
          (select count(*)::text from legal_document_delivery_records d where d.organization_id=eld.organization_id and d.executed_legal_document_id=eld.id and d.status='delivered') delivered,
          (select immutable_executed from document_objects where organization_id=eld.organization_id and id=$3) immutable
           from legal_required_document_instances rdi join executed_legal_documents eld on eld.required_document_instance_id=rdi.id and eld.organization_id=rdi.organization_id
          where rdi.organization_id=$1 and rdi.id=$2 and eld.id=$4`,
        [organizationId,fixture.required_document_instance_id,object.rows[0]!.id,verified.executedLegalDocumentId]
      );
      expect(evidence.rows[0]).toMatchObject({ state: 'executed_copy_delivered', execution_method: 'wet_signature', validated: 'validated', delivered: '2', immutable: true });
    });
  });

  it('blocks completion when an envelope becomes terminal after a session was issued', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
    await systemDb(async (db) => {
      const envelope = await envelopeForFixture(db, organizationId, fixture);
      const contractorRecipient = await recipient(db, organizationId, envelope.signatureEnvelopeId, 'contractor');
      await recordPackageIntent(db, {
        organizationId,
        signatureRequestId: envelope.signatureRequestId,
        signatoryId: contractorRecipient.signatory_id,
        documentInstanceIds: [fixture.required_document_instance_id],
        typedLegalName: 'Synthetic Contractor Signer',
        affirmativePackageIntent: true,
        identityAssertion: true,
        intentTextVersion: 'synthetic-package-intent-v1',
        authenticationMethod: 'contractor_portal_authenticated_session',
        actorType: 'contractor'
      });
      const session = await createEmbeddedSigningSession(db, { organizationId, signatureEnvelopeId: envelope.signatureEnvelopeId, signatureEnvelopeRecipientId: contractorRecipient.id, contractorId: fixture.contractor_id });
      await db.query(`update signature_envelopes set status='declined',updated_at=now() where organization_id=$1 and id=$2`, [organizationId,envelope.signatureEnvelopeId]);
      await expect(completeSyntheticEmbeddedSession(db, {
        organizationId,
        embeddedSigningSessionId: session.embeddedSigningSessionId,
        typedLegalName: 'Synthetic Contractor Signer',
        affirmativeSignatureIntent: true,
        identityAssertion: true,
        contractorId: fixture.contractor_id,
        actorType: 'contractor'
      })).rejects.toThrow(/terminal envelope/);
      const recipientState = await db.query<{ status: string }>(`select status from signature_envelope_recipients where organization_id=$1 and id=$2`, [organizationId,contractorRecipient.id]);
      expect(recipientState.rows[0]!.status).not.toBe('signed');
    });
  });

  it('serializes concurrent decline and completion so terminal state cannot be resurrected', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
    const setup = await systemDb(async (db) => {
      await recordAffirmativeElectronicConsent(db, {
        organizationId,
        contractorId: fixture.contractor_id,
        consentDocumentVersion: 'synthetic-consent-v1',
        typedLegalName: 'Synthetic Contractor Signer',
        affirmativeConsent: true,
        affirmativeIntent: true,
        identityAssertion: true
      });
      const recipients = [{ key: 'contractor', role: 'contractor', fullName: 'Synthetic Contractor Signer', email: 'contractor-single@example.invalid', signingOrder: 1, authenticationLevel: 'standard' as const }];
      const envelope = await createNonproductionSignatureEnvelope(db, {
        organizationId,
        workflowInstanceId: fixture.workflow_instance_id,
        requestType: 'synthetic_preview',
        provider: 'synthetic',
        signingMode: 'embedded',
        documentInstanceIds: [fixture.required_document_instance_id],
        recipients,
        fields: [{ documentKey: fixture.required_document_instance_id, recipientKey: 'contractor', fieldType: 'signature' as const, pageNumber: 1, xPosition: 72, yPosition: 72, width: 180, height: 32, required: true }]
      });
      const contractorRecipient = await recipient(db, organizationId, envelope.signatureEnvelopeId, 'contractor');
      await recordPackageIntent(db, {
        organizationId,
        signatureRequestId: envelope.signatureRequestId,
        signatoryId: contractorRecipient.signatory_id,
        documentInstanceIds: [fixture.required_document_instance_id],
        typedLegalName: 'Synthetic Contractor Signer',
        affirmativePackageIntent: true,
        identityAssertion: true,
        intentTextVersion: 'synthetic-package-intent-v1',
        authenticationMethod: 'contractor_portal_authenticated_session',
        actorType: 'contractor'
      });
      const session = await createEmbeddedSigningSession(db, { organizationId, signatureEnvelopeId: envelope.signatureEnvelopeId, signatureEnvelopeRecipientId: contractorRecipient.id, contractorId: fixture.contractor_id });
      return { fixture, envelope, contractorRecipient, session };
    });

    const results = await Promise.allSettled([
      systemDb(async (db) => declineSyntheticEnvelopeRecipient(db, {
        organizationId,
        signatureEnvelopeId: setup.envelope.signatureEnvelopeId,
        signatureEnvelopeRecipientId: setup.contractorRecipient.id,
        reason: 'concurrent contractor decline',
        actorType: 'contractor',
        contractorId: setup.fixture.contractor_id
      })),
      systemDb(async (db) => completeSyntheticEmbeddedSession(db, {
        organizationId,
        embeddedSigningSessionId: setup.session.embeddedSigningSessionId,
        typedLegalName: 'Synthetic Contractor Signer',
        affirmativeSignatureIntent: true,
        identityAssertion: true,
        contractorId: setup.fixture.contractor_id,
        actorType: 'contractor'
      }))
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);

    const finalState = await systemDb(async (db) => db.query<{ envelope_status: string; recipient_status: string }>(
      `select se.status envelope_status,ser.status recipient_status
         from signature_envelopes se join signature_envelope_recipients ser on ser.signature_envelope_id=se.id and ser.organization_id=se.organization_id
        where se.organization_id=$1 and se.id=$2 and ser.id=$3`,
      [organizationId,setup.envelope.signatureEnvelopeId,setup.contractorRecipient.id]
    ));
    if (results[0]!.status === 'fulfilled') {
      expect(finalState.rows[0]).toMatchObject({ envelope_status: 'declined', recipient_status: 'declined' });
    } else {
      expect(finalState.rows[0]).toMatchObject({ envelope_status: 'completed', recipient_status: 'signed' });
    }
  });

  it('does not allow direct provider reconciliation to regress a terminal envelope and completes reconciliation evidence', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
    await systemDb(async (db) => {
      const envelope = await envelopeForFixture(db, organizationId, fixture);
      const contractorRecipient = await recipient(db, organizationId, envelope.signatureEnvelopeId, 'contractor');
      await declineSyntheticEnvelopeRecipient(db, {
        organizationId,
        signatureEnvelopeId: envelope.signatureEnvelopeId,
        signatureEnvelopeRecipientId: contractorRecipient.id,
        reason: 'terminal reconciliation protection test',
        actorType: 'contractor',
        contractorId: fixture.contractor_id
      });
      const providerState = await reconcileSignatureEnvelope(db, { organizationId, signatureEnvelopeId: envelope.signatureEnvelopeId });
      expect(providerState.providerEnvelope?.status).toBe('created');
      const evidence = await db.query<{ envelope_status: string; run_status: string; mismatch_type: string; completed: boolean }>(
        `select se.status envelope_status,rr.status run_status,rr.mismatch_type,(rr.completed_at is not null) completed
           from signature_envelopes se join signature_reconciliation_runs rr on rr.signature_envelope_id=se.id and rr.organization_id=se.organization_id
          where se.organization_id=$1 and se.id=$2 order by rr.started_at desc limit 1`,
        [organizationId,envelope.signatureEnvelopeId]
      );
      expect(evidence.rows[0]).toMatchObject({ envelope_status: 'declined', run_status: 'mismatch', mismatch_type: 'provider_conflicts_with_terminal_state', completed: true });

      await db.query(`update signature_envelopes set provider_envelope_id=$3 where organization_id=$1 and id=$2`, [organizationId,envelope.signatureEnvelopeId,`synthetic-missing-${envelope.signatureEnvelopeId}`]);
      const providerError = await reconcileSignatureEnvelope(db, { organizationId, signatureEnvelopeId: envelope.signatureEnvelopeId });
      expect(providerError.reconciliationStatus).toBe('provider_error');
      const errorEvidence = await db.query<{ run_status: string; mismatch_type: string; completed: boolean }>(
        `select status run_status,mismatch_type,(completed_at is not null) completed from signature_reconciliation_runs where organization_id=$1 and signature_envelope_id=$2 order by started_at desc limit 1`,
        [organizationId,envelope.signatureEnvelopeId]
      );
      expect(errorEvidence.rows[0]).toMatchObject({ run_status: 'provider_error', mismatch_type: 'provider_reconciliation_error', completed: true });
    });
  }, 120_000);

});
