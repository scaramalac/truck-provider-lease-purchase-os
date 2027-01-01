import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { createNonproductionSignatureEnvelope } from '@/lib/legal-workflow/signature-service';
import { recordContractorElectronicConsent, withdrawContractorElectronicConsent } from '@/lib/legal-workflow/contractor-signing';
import { firstOrganization } from './helpers';
import { createGeneratedSignatureFixtureInMigrationLane } from './legal-signature-fixture';

type ContractorContext = { organizationId: string; contractorId: string; userId: string; sessionTokenHash?: string };
type Db = Pick<PoolClient, 'query'>;

function contractorDb<T>(context: ContractorContext, fn: (db: Db) => Promise<T>) {
  return withDbContext({
    actorType: 'contractor',
    organizationId: context.organizationId,
    contractorId: context.contractorId,
    userId: context.userId,
    ...(context.sessionTokenHash !== undefined ? { sessionTokenHash: context.sessionTokenHash } : {})
  }, fn);
}

async function createContractorPortalUser(organizationId: string, contractorId: string) {
  return migrationFixtureDb(async (db) => {
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,status) values($1,'Synthetic Contractor Portal User','active') returning id`,
      [`esign-withdrawal-${randomUUID()}@example.invalid`]
    );
    const id = user.rows[0]!.id;
    await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`, [organizationId, id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'contractor','organization',$1)`, [organizationId, id]);
    await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`, [organizationId, contractorId, id]);
    // wave-2B tranche-1e (0302): ceremonies bind organization and actor to the server-side
    // session, so genuine-path arrangement mints exactly what production always provides.
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [id, `signing-session-${id}`, organizationId]
    );
    return id;
  });
}

async function createDedicatedContractor(organizationId: string, email: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into contractors(organization_id,legal_name,email,status) values($1,$2,$3,'active')`,
      [organizationId, `ESIGN Withdrawal Fixture ${email}`, email]
    );
  });
}

async function arrangeConsentingContractor(organizationId: string, contractorEmail: string) {
  await createDedicatedContractor(organizationId, contractorEmail);
  const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId, { contractorEmail });
  const userId = await createContractorPortalUser(organizationId, fixture.contractor_id);
  const context = { organizationId, contractorId: fixture.contractor_id, userId, sessionTokenHash: `signing-session-${userId}` };
  await contractorDb(context, async (db) => recordContractorElectronicConsent(db, {
    consentDocumentVersion: 'synthetic-electronic-consent-v1',
    typedLegalName: 'Synthetic Contractor Signer',
    affirmativeConsent: true,
    affirmativeIntent: true,
    identityAssertion: true,
    ipAddress: '203.0.113.10',
    userAgent: 'esign-withdrawal-test'
  }));
  return { context, fixture };
}

function withdrawInput() {
  return {
    consentDocumentVersion: 'synthetic-electronic-consent-v1',
    typedLegalName: 'Synthetic Contractor Signer',
    affirmativeWithdrawal: true,
    identityAssertion: true,
    ipAddress: '203.0.113.10',
    userAgent: 'esign-withdrawal-test'
  };
}

describe('ESIGN consent withdrawal ceremony (independent-track repair)', () => {
  it('withdrawal mints the birth row, revokes envelope creation, and preserves document-access continuity', async () => {
    const organizationId = await firstOrganization();
    const { context, fixture } = await arrangeConsentingContractor(organizationId, `esign-wd-a-${randomUUID()}@example.invalid`);

    // Pre-withdrawal: envelope creation proceeds (positive control that consent is live).
    const envelope = await systemDb(async (db) => createNonproductionSignatureEnvelope(db, {
      organizationId,
      workflowInstanceId: fixture.workflow_instance_id,
      requestType: 'synthetic_preview',
      provider: 'synthetic',
      signingMode: 'embedded',
      documentInstanceIds: [fixture.required_document_instance_id],
      recipients: [{ key: 'contractor', role: 'contractor', fullName: 'Synthetic Contractor Signer', email: 'withdrawal-signer@example.invalid', signingOrder: 1, authenticationLevel: 'enhanced' }],
      fields: [{ documentKey: fixture.required_document_instance_id, recipientKey: 'contractor', fieldType: 'signature', pageNumber: 1, xPosition: 72, yPosition: 72, width: 144, height: 36, required: true }]
    }));
    expect(envelope.signatureEnvelopeId).toBeTruthy();

    // Continuity snapshot: the visibility-plane rows a contractor reads before withdrawal.
    const continuityBefore = await contractorDb(context, async (db) => ({
      consent: (await db.query(`select action from electronic_consent_records where organization_id=$1 and contractor_id=$2 and consent_type='electronic_signatures' order by occurred_at desc,created_at desc limit 1`, [organizationId, context.contractorId])).rows[0],
      packages: (await db.query(`select ser.id from signature_envelope_recipients ser join signature_envelopes se on se.id=ser.signature_envelope_id and se.organization_id=ser.organization_id join signature_requests sr on sr.id=se.signature_request_id and sr.organization_id=se.organization_id join legal_workflow_instances wi on wi.id=sr.workflow_instance_id and wi.organization_id=sr.organization_id where ser.organization_id=$1 and wi.contractor_id=$2`, [organizationId, context.contractorId])).rows.length,
      documents: (await db.query(`select rdi.id from legal_required_document_instances rdi where rdi.organization_id=$1 and rdi.workflow_instance_id=$2`, [organizationId, fixture.workflow_instance_id])).rows.length
    }));
    expect(continuityBefore.consent?.action).toBe('granted');
    expect(continuityBefore.packages).toBeGreaterThan(0);
    expect(continuityBefore.documents).toBeGreaterThan(0);

    // The ceremony itself.
    const withdrawalId = await contractorDb(context, async (db) => withdrawContractorElectronicConsent(db, withdrawInput()));
    expect(withdrawalId).toBeTruthy();

    const after = await systemDb(async (db) => ({
      latest: (await db.query<{ action: string; consent_method: string; intent_confirmed: boolean }>(`select action,consent_method,intent_confirmed from electronic_consent_records where organization_id=$1 and contractor_id=$2 and consent_type='electronic_signatures' order by occurred_at desc,created_at desc limit 1`, [organizationId, context.contractorId])).rows[0],
      events: (await db.query(`select id from legal_workflow_events where organization_id=$1 and event_type='electronic_consent_withdrawn' and event_payload->>'consentRecordId'=$2`, [organizationId, withdrawalId])).rows.length,
      evidence: (await db.query<{ evidence: { consequencesDisclosed?: string } }>(`select evidence from electronic_consent_records where id=$1`, [withdrawalId])).rows[0]?.evidence
    }));
    expect(after.latest?.action).toBe('withdrawn');
    expect(after.latest?.consent_method).toBe('typed_name_plus_withdrawal_affirmation');
    expect(after.latest?.intent_confirmed).toBe(false);
    expect(after.events).toBe(1);
    expect(after.evidence?.consequencesDisclosed).toContain('documents already signed remain executed, effective and accessible');

    // Consumer plane: envelope creation now refuses at the consent predicate.
    await expect(systemDb(async (db) => createNonproductionSignatureEnvelope(db, {
      organizationId,
      workflowInstanceId: fixture.workflow_instance_id,
      requestType: 'synthetic_preview',
      provider: 'synthetic',
      signingMode: 'embedded',
      documentInstanceIds: [fixture.required_document_instance_id],
      recipients: [{ key: 'contractor', role: 'contractor', fullName: 'Synthetic Contractor Signer', email: 'withdrawal-signer2@example.invalid', signingOrder: 1, authenticationLevel: 'enhanced' }],
      fields: [{ documentKey: fixture.required_document_instance_id, recipientKey: 'contractor', fieldType: 'signature', pageNumber: 1, xPosition: 72, yPosition: 72, width: 144, height: 36, required: true }]
    }))).rejects.toThrow(/consent and intent/);

    // Document-access continuity atom: every visibility-plane row readable before withdrawal
    // is still readable after — records of acts already performed are never altered by withdrawal.
    const continuityAfter = await contractorDb(context, async (db) => ({
      packages: (await db.query(`select ser.id from signature_envelope_recipients ser join signature_envelopes se on se.id=ser.signature_envelope_id and se.organization_id=ser.organization_id join signature_requests sr on sr.id=se.signature_request_id and sr.organization_id=se.organization_id join legal_workflow_instances wi on wi.id=sr.workflow_instance_id and wi.organization_id=sr.organization_id where ser.organization_id=$1 and wi.contractor_id=$2`, [organizationId, context.contractorId])).rows.length,
      documents: (await db.query(`select rdi.id from legal_required_document_instances rdi where rdi.organization_id=$1 and rdi.workflow_instance_id=$2`, [organizationId, fixture.workflow_instance_id])).rows.length,
      envelopeStillPresent: (await db.query(`select id from signature_envelopes where organization_id=$1 and id=$2`, [organizationId, envelope.signatureEnvelopeId])).rows.length
    }));
    expect(continuityAfter.packages).toBe(continuityBefore.packages);
    expect(continuityAfter.documents).toBe(continuityBefore.documents);
    expect(continuityAfter.envelopeStillPresent).toBe(1);
  });

  it('refuses withdrawal without a current grant, refuses double withdrawal, and requires separate affirmative acts', async () => {
    const organizationId = await firstOrganization();
    const contractorEmail = `esign-wd-b-${randomUUID()}@example.invalid`;
    await createDedicatedContractor(organizationId, contractorEmail);
    const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId, { contractorEmail });
    const userId = await createContractorPortalUser(organizationId, fixture.contractor_id);
    const context = { organizationId, contractorId: fixture.contractor_id, userId, sessionTokenHash: `signing-session-${userId}` };

    // Never granted: keyed refusal, zero rows minted.
    await expect(contractorDb(context, async (db) => withdrawContractorElectronicConsent(db, withdrawInput()))).rejects.toThrow(/no current affirmative consent grant/);
    const rowsAfterNeverGranted = await systemDb(async (db) => (await db.query(`select id from electronic_consent_records where organization_id=$1 and contractor_id=$2`, [organizationId, context.contractorId])).rows.length);
    expect(rowsAfterNeverGranted).toBe(0);

    // Grant, withdraw, then double-withdrawal refuses.
    await contractorDb(context, async (db) => recordContractorElectronicConsent(db, {
      consentDocumentVersion: 'synthetic-electronic-consent-v1',
      typedLegalName: 'Synthetic Contractor Signer',
      affirmativeConsent: true,
      affirmativeIntent: true,
      identityAssertion: true
    }));
    await contractorDb(context, async (db) => withdrawContractorElectronicConsent(db, withdrawInput()));
    await expect(contractorDb(context, async (db) => withdrawContractorElectronicConsent(db, withdrawInput()))).rejects.toThrow(/no current affirmative consent grant/);

    // Re-consent remains possible after withdrawal — the leaving path is never one-way.
    await contractorDb(context, async (db) => recordContractorElectronicConsent(db, {
      consentDocumentVersion: 'synthetic-electronic-consent-v1',
      typedLegalName: 'Synthetic Contractor Signer',
      affirmativeConsent: true,
      affirmativeIntent: true,
      identityAssertion: true
    }));
    const relatest = await systemDb(async (db) => (await db.query<{ action: string }>(`select action from electronic_consent_records where organization_id=$1 and contractor_id=$2 order by occurred_at desc,created_at desc limit 1`, [organizationId, context.contractorId])).rows[0]);
    expect(relatest?.action).toBe('granted');
  });

  it('refuses non-affirmative withdrawal input exactly', async () => {
    const organizationId = await firstOrganization();
    const { context } = await arrangeConsentingContractor(organizationId, `esign-wd-c-${randomUUID()}@example.invalid`);
    await expect(contractorDb(context, async (db) => withdrawContractorElectronicConsent(db, { ...withdrawInput(), affirmativeWithdrawal: false }))).rejects.toThrow(/separate affirmative acts/);
    await expect(contractorDb(context, async (db) => withdrawContractorElectronicConsent(db, { ...withdrawInput(), typedLegalName: ' ' }))).rejects.toThrow(/typed legal name/);
    const rows = await systemDb(async (db) => (await db.query(`select id from electronic_consent_records where organization_id=$1 and contractor_id=$2 and action='withdrawn'`, [organizationId, context.contractorId])).rows.length);
    expect(rows).toBe(0);
  });
});
