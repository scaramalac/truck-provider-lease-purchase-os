import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { activateSessionHarnessToken, arrangeAndActivateActorSession, firstContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';
import { createAncillaryConsentFixture } from './ancillary-consent-test-helper';
import { recordApprovalEvent, recordEvidenceReference } from '@/lib/evidence/approval-primitives';

// 0320-genus harness completion: direct contractor consent is written through the real
// contractor request lane inside createAncillaryConsentFixture. Production always carries
// a server-side auth_sessions binding and the raw session cookie; arrange both rather than
// weakening the controlled-evidence actor binding.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

async function seedService(tag: string) {
  const organizationId = await firstOrganization();
  return systemDb(async (db) => {
    const entity = await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC' limit 1`, [organizationId]);
    const service = await db.query<{ id: string }>(`insert into ancillary_service_catalog(organization_id,service_key,name,category,description,responsible_legal_entity_id,inclusion_key,legal_approval_status,active,contractor_display_price_cents,contractor_display_billing_frequency,revenue_classification,synthetic) values($1,$2,$3,'compliance_permit','synthetic test service',$4,$5,'pending',false,3000,'per_transaction','commercial_revenue',true) returning id`, [organizationId, `test-service-${tag}`, `Test Service ${tag}`, entity.rows[0]!.id, `inc-${tag}`]);
    const version = await db.query<{ id: string }>(`insert into ancillary_service_price_versions(organization_id,service_catalog_id,version,effective_from,status,actual_cost_cents,contractor_price_cents,billing_frequency,terms_summary,version_hash,approved_by,approved_at) values($1,$2,1,current_date,'approved_for_modeling',1000,3000,'per_transaction','synthetic test',$3,$4,now()) returning id`, [organizationId, service.rows[0]!.id, hash64(tag), await firstUser()]);
    return { organizationId, entityId: entity.rows[0]!.id, serviceId: service.rows[0]!.id, versionId: version.rows[0]!.id };
  });
}

async function arrangeDirectConsentSession(organizationId: string, contractorId: string) {
  const contractorUser = await migrationFixtureDb(async (db) => db.query<{ user_id: string }>(
    `select user_id from contractor_users where organization_id=$1 and contractor_id=$2 and portal_status='active' order by created_at limit 1`,
    [organizationId, contractorId]
  ));
  if (!contractorUser.rows[0]) throw new Error('direct-consent arrangement requires a bound active contractor portal user');
  await arrangeAndActivateActorSession(organizationId, contractorUser.rows[0]!.user_id);
}

async function createExternalReconciliationFixture(db: Parameters<Parameters<typeof systemDb>[0]>[0], input: { organizationId: string; contractorId: string; subjectEvidenceReferenceId: string; submittedBy: string; tag: string }) {
  const sha256 = hash64(`reconciliation-document-${input.tag}`);
  const document = await db.query<{ id: string }>(
    `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference,contractor_visible,contractor_shared_purpose)
     values($1,$2,'contractor',$2,$3,$4,'text/plain',100,$5,'internal',$6,'clean',now(),$7,true,'synthetic reconciliation validation') returning id`,
    [input.organizationId,input.contractorId,`test/reconciliation/${input.tag}-${randomUUID()}.txt`,`reconciliation-${input.tag}.txt`,sha256,input.submittedBy,`synthetic-recon-scan-${input.tag}`]
  );
  const result = await recordEvidenceReference(db, {
    organizationId: input.organizationId,
    evidenceType: 'external_reconciliation',
    documentObjectId: document.rows[0]!.id,
    evidenceHash: sha256,
    purpose: 'Synthetic external reconciliation artifact',
    contractorId: input.contractorId,
    sourceSystem: 'synthetic_external_reconciliation',
    externalReference: `external-reconciliation-${input.tag}`,
    idempotencyKey: randomUUID(),
    submittedBy: input.submittedBy,
    relatedEvidenceReferenceId: input.subjectEvidenceReferenceId,
    actorType: 'management'
  });
  if (result.status === 'conflict') throw new Error('synthetic reconciliation evidence conflict');
  return result.id;
}

describe('ancillary database controls', () => {
  beforeEach(() => {
    activateSessionHarnessToken(null);
  });

  it('prevents duplicate active service elections and duplicate active inclusion keys', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const ownerId = await firstUser();
    await arrangeDirectConsentSession(setup.organizationId, contractorId);
    await systemDb(async (db) => {
      await db.query(`update ancillary_service_catalog set required_legal_approval=false,legal_approval_status='not_required',active=true,management_approved_by=$3,management_approved_at=now() where id=$1 and organization_id=$2`, [setup.serviceId, setup.organizationId, ownerId]);
      const consent = await createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag });
      await db.query(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic) values($1,$2,$3,$4,$5,'elected_pending_activation',true,$6,$7,$8::jsonb,$9,$10,true)`, [setup.organizationId, contractorId, setup.serviceId, setup.versionId, `inc-${tag}`, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]);
    });
    const duplicateConsent = await systemDb(async (db) => createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag: `${tag}-duplicate` }));
    await expect(systemDb(async (db) => db.query(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
      select $1,$2,$3,$4,$5,'elected_pending_activation',true,consent.id,consent.evidence_hash,$7::jsonb,$8,$9,true
      from evidence_references consent
      where consent.organization_id=$1 and consent.idempotency_key=$6`, [setup.organizationId, contractorId, setup.serviceId, setup.versionId, `inc-${tag}`, `test-consent-${tag}-duplicate`, JSON.stringify(duplicateConsent.termsPayload), duplicateConsent.termsCanonical, duplicateConsent.requestKey]))).rejects.toThrow(/duplicate key/);
    const other = await seedService(`${tag}x`);
    const otherConsent = await systemDb(async (db) => {
      await db.query(`update ancillary_service_catalog set inclusion_key=$3,required_legal_approval=false,legal_approval_status='not_required',active=true,management_approved_by=$4,management_approved_at=now() where id=$1 and organization_id=$2`, [other.serviceId, setup.organizationId, `inc-${tag}`, ownerId]);
      return createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: other.serviceId, priceVersionId: other.versionId, submittedBy: ownerId, tag: `${tag}x` });
    });
    await expect(systemDb(async (db) => db.query(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
      select $1,$2,$3,$4,$5,'elected_pending_activation',true,consent.id,consent.evidence_hash,$7::jsonb,$8,$9,true
      from evidence_references consent
      where consent.organization_id=$1 and consent.idempotency_key=$6`, [setup.organizationId, contractorId, other.serviceId, other.versionId, `inc-${tag}`, `test-consent-${tag}x`, JSON.stringify(otherConsent.termsPayload), otherConsent.termsCanonical, otherConsent.requestKey]))).rejects.toThrow(/duplicate key/);
  });

  it('requires exact typed consent evidence and freezes election consent lineage', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const ownerId = await firstUser();
    await arrangeDirectConsentSession(setup.organizationId, contractorId);
    await systemDb(async (db) => db.query(`update ancillary_service_catalog set required_legal_approval=false,legal_approval_status='not_required',active=true,management_approved_by=$3,management_approved_at=now() where id=$1 and organization_id=$2`, [setup.serviceId, setup.organizationId, ownerId]));
    await expect(systemDb(async (db) => db.query(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,synthetic) values($1,$2,$3,$4,'elected_pending_activation',true,true)`, [setup.organizationId, contractorId, setup.serviceId, setup.versionId]))).rejects.toThrow(/typed consent evidence/);

    const created = await systemDb(async (db) => {
      const consent = await createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag: `lineage-${tag}` });
      const election = await db.query<{ id: string }>(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic) values($1,$2,$3,$4,'elected_pending_activation',true,$5,$6,$7::jsonb,$8,$9,true) returning id`, [setup.organizationId, contractorId, setup.serviceId, setup.versionId, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]);
      return { electionId: election.rows[0]!.id, termsHash: consent.termsHash };
    });
    const retry = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       select organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,true
         from contractor_service_elections where organization_id=$1 and id=$2
       on conflict(organization_id,election_request_key) where election_request_key is not null do nothing returning id`,
      [setup.organizationId, created.electionId]
    ));
    expect(retry.rows).toHaveLength(0);
    const electionCount = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from contractor_service_elections where organization_id=$1 and id=$2`, [setup.organizationId, created.electionId]));
    expect(electionCount.rows[0]!.count).toBe('1');
    await expect(systemDb(async (db) => db.query(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       select organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,$3,true
         from contractor_service_elections where organization_id=$1 and id=$2`,
      [setup.organizationId, created.electionId, `election-distinct-${tag}`]
    ))).rejects.toThrow(/request key must match consent evidence lineage/);
    const wrongPayload = await systemDb(async (db) => {
      const row = await db.query<{ payload: Record<string, { contractorPriceCents?: number }> }>(`select terms_disclosure_payload payload from contractor_service_elections where organization_id=$1 and id=$2`, [setup.organizationId, created.electionId]);
      const payload = structuredClone(row.rows[0]!.payload) as { priceVersion: { contractorPriceCents: number } };
      payload.priceVersion.contractorPriceCents += 1;
      return JSON.stringify(payload);
    });
    const wrongEvidence = await systemDb(async (db) => createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag: `wrong-payload-${tag}` }));
    await expect(systemDb(async (db) => db.query(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       select organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,$5,terms_disclosure_hash,$3::jsonb,terms_disclosure_canonical,$4,true
         from contractor_service_elections where organization_id=$1 and id=$2`,
      [setup.organizationId, created.electionId, wrongPayload, wrongEvidence.requestKey, wrongEvidence.evidenceReferenceId]
    ))).rejects.toThrow(/disclosure payload is not equivalent to exact disclosure content/);
    const wrongCanonicalEvidence = await systemDb(async (db) => createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag: `wrong-canonical-${tag}` }));
    await expect(systemDb(async (db) => db.query(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       select organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,$3,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical || ' ',$4,true
         from contractor_service_elections where organization_id=$1 and id=$2`,
      [setup.organizationId, created.electionId, wrongCanonicalEvidence.evidenceReferenceId, wrongCanonicalEvidence.requestKey]
    ))).rejects.toThrow(/terms hash does not match exact disclosure content/);
    await expect(systemDb(async (db) => db.query(`update contractor_service_elections set terms_disclosure_hash=$3 where organization_id=$1 and id=$2`, [setup.organizationId, created.electionId, hash64(`mutated-${tag}`)]))).rejects.toThrow(/consent evidence are immutable/);
    await expect(systemDb(async (db) => db.query(`update contractor_service_elections set effective_start=current_date where organization_id=$1 and id=$2`, [setup.organizationId, created.electionId]))).rejects.toThrow(/consent evidence are immutable/);
    const status = await systemDb(async (db) => db.query<{ status: string; terms_disclosure_hash: string }>(`select status,terms_disclosure_hash from contractor_service_elections where organization_id=$1 and id=$2`, [setup.organizationId, created.electionId]));
    expect(status.rows[0]).toMatchObject({ status: 'elected_pending_activation', terms_disclosure_hash: created.termsHash });
  });

  it('does not allow unverified management-registered consent to satisfy an election', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const ownerId = await firstUser();
    await systemDb(async (db) => db.query(`update ancillary_service_catalog set required_legal_approval=false,legal_approval_status='not_required',active=true,management_approved_by=$3,management_approved_at=now() where id=$1 and organization_id=$2`, [setup.serviceId, setup.organizationId, ownerId]));
    const consent = await systemDb(async (db) => createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag: `management-${tag}`, sourceSystem: 'management_intake' }));
    await expect(systemDb(async (db) => db.query(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       values($1,$2,$3,$4,'elected_pending_activation',true,$5,$6,$7::jsonb,$8,$9,true)`,
      [setup.organizationId, contractorId, setup.serviceId, setup.versionId, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]
    ))).rejects.toThrow(/independent verification/);
  });

  it('accepts management-registered consent only after the verified approval-event chain exists', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const ownerId = await firstUser();
    await systemDb(async (db) => db.query(`update ancillary_service_catalog set required_legal_approval=false,legal_approval_status='not_required',active=true,management_approved_by=$3,management_approved_at=now() where id=$1 and organization_id=$2`, [setup.serviceId, setup.organizationId, ownerId]));
    const consent = await systemDb(async (db) => createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag: `verified-management-${tag}`, sourceSystem: 'management_intake' }));
    const actors = await migrationFixtureDb(async (db) => {
      const ids: string[] = [];
      const permissionRoles = { preparer: 'compliance', reviewer: 'compliance', approver: 'financial_controller', verifier: 'independent_auditor', reconciler: 'compliance', reconPreparer: 'compliance', reconReviewer: 'compliance', reconApprover: 'financial_controller', reconVerifier: 'independent_auditor' } as const;
      for (const role of ['preparer', 'reviewer', 'approver', 'verifier', 'reconciler', 'reconPreparer', 'reconReviewer', 'reconApprover', 'reconVerifier'] as const) {
        const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`synthetic.${role}.${tag}@example.invalid`, `Synthetic ${role} ${tag}`]);
        await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [setup.organizationId, user.rows[0]!.id]);
        await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1) on conflict do nothing`, [setup.organizationId, user.rows[0]!.id, permissionRoles[role]]);
        ids.push(user.rows[0]!.id);
      }
      return ids;
    });
    const [preparer, reviewer, approver, verifier, reconciler, reconPreparer, reconReviewer, reconApprover, reconVerifier] = actors;
    const base = { organizationId: setup.organizationId, subjectType: 'evidence_reference', subjectId: consent.evidenceReferenceId, approvalScope: 'evidence', actorType: 'management' as const };
    const prepared = await systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'prepared', actorUserId: preparer!, idempotencyKey: `prep-${tag}-${randomUUID()}`.slice(0, 128) }));
    const reviewed = await systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'reviewed', actorUserId: reviewer!, priorEventId: prepared.status !== 'conflict' ? prepared.id : '', idempotencyKey: `rev-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'custodial artifact reviewed' }));
    const approved = await systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'approved', actorUserId: approver!, priorEventId: reviewed.status !== 'conflict' ? reviewed.id : '', idempotencyKey: `app-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'custodial artifact approved' }));
    const contractorScopedReconciler = await migrationFixtureDb(async (db) => {
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`synthetic.contractor-scoped-reconciler.${tag}@example.invalid`, `Synthetic contractor scoped reconciler ${tag}`]);
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [setup.organizationId, user.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'compliance','contractor',$3) on conflict do nothing`, [setup.organizationId, user.rows[0]!.id, contractorId]);
      return user.rows[0]!.id;
    });
    await expect(systemDb(async (db) => createExternalReconciliationFixture(db, { organizationId: setup.organizationId, contractorId, subjectEvidenceReferenceId: consent.evidenceReferenceId, submittedBy: contractorScopedReconciler, tag: `contractor-scoped-${tag}` }))).rejects.toThrow(/reconciliation permission/);
    const chainControlledReconciliationId = await systemDb(async (db) => createExternalReconciliationFixture(db, { organizationId: setup.organizationId, contractorId, subjectEvidenceReferenceId: consent.evidenceReferenceId, submittedBy: preparer!, tag: `chain-controlled-${tag}` }));
    await expect(systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'verified', actorUserId: verifier!, priorEventId: approved.status !== 'conflict' ? approved.id : '', evidenceReferenceId: chainControlledReconciliationId, idempotencyKey: `ver-chain-controlled-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'chain member incorrectly registered reconciliation' }))).rejects.toThrow(/independent from the submitter and verification chain/);
    const reconciliationEvidenceId = await systemDb(async (db) => createExternalReconciliationFixture(db, { organizationId: setup.organizationId, contractorId, subjectEvidenceReferenceId: consent.evidenceReferenceId, submittedBy: reconciler!, tag }));
    await expect(systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'verified', actorUserId: verifier!, priorEventId: approved.status !== 'conflict' ? approved.id : '', idempotencyKey: `ver-missing-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'external custodial artifact reconciled' }))).rejects.toThrow(/independent reconciliation evidence/);
    const duplicateArtifactId = await systemDb(async (db) => {
      const duplicateDocument = await db.query<{ id: string }>(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference,contractor_visible,contractor_shared_purpose)
         values($1,$2,'contractor',$2,$3,$4,'text/plain',100,$5,'internal',$6,'clean',now(),$7,true,'synthetic duplicate reconciliation validation') returning id`,
        [setup.organizationId,contractorId,`test/reconciliation/duplicate-${tag}-${randomUUID()}.txt`,`duplicate-${tag}.txt`,consent.termsHash,preparer!,`synthetic-duplicate-scan-${tag}`]
      );
      const duplicateEvidence = await recordEvidenceReference(db, {
        organizationId: setup.organizationId,
        evidenceType: 'external_reconciliation',
        documentObjectId: duplicateDocument.rows[0]!.id,
        evidenceHash: consent.termsHash,
        purpose: 'Invalid duplicate of the consent artifact',
        contractorId,
        sourceSystem: 'synthetic_external_reconciliation',
        externalReference: `duplicate-consent-copy-${tag}`,
        idempotencyKey: randomUUID(),
        submittedBy: preparer!,
        relatedEvidenceReferenceId: consent.evidenceReferenceId,
        actorType: 'management'
      });
      if (duplicateEvidence.status === 'conflict') throw new Error('duplicate reconciliation fixture conflict');
      return duplicateEvidence.id;
    });
    await expect(systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'verified', actorUserId: verifier!, priorEventId: approved.status !== 'conflict' ? approved.id : '', evidenceReferenceId: duplicateArtifactId, idempotencyKey: `ver-copy-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'duplicate artifact incorrectly reused' }))).rejects.toThrow(/distinct artifact/);
    await expect(systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'verified', actorUserId: verifier!, priorEventId: approved.status !== 'conflict' ? approved.id : '', evidenceReferenceId: reconciliationEvidenceId, idempotencyKey: `ver-unapproved-recon-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'unapproved reconciliation artifact incorrectly used' }))).rejects.toThrow(/current independent approved reconciliation evidence chain/);
    const reconciliationBase = { organizationId: setup.organizationId, subjectType: 'evidence_reference', subjectId: reconciliationEvidenceId, approvalScope: 'evidence', actorType: 'management' as const };
    const reconPrepared = await systemDb(async (db) => recordApprovalEvent(db, { ...reconciliationBase, eventType: 'prepared', actorUserId: reconPreparer!, idempotencyKey: `recon-prep-${tag}-${randomUUID()}`.slice(0, 128) }));
    const reconReviewed = await systemDb(async (db) => recordApprovalEvent(db, { ...reconciliationBase, eventType: 'reviewed', actorUserId: reconReviewer!, priorEventId: reconPrepared.status !== 'conflict' ? reconPrepared.id : '', idempotencyKey: `recon-rev-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'external reconciliation artifact reviewed' }));
    const reconApproved = await systemDb(async (db) => recordApprovalEvent(db, { ...reconciliationBase, eventType: 'approved', actorUserId: reconApprover!, priorEventId: reconReviewed.status !== 'conflict' ? reconReviewed.id : '', idempotencyKey: `recon-app-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'external reconciliation artifact approved' }));
    const reconVerified = await systemDb(async (db) => recordApprovalEvent(db, { ...reconciliationBase, eventType: 'verified', actorUserId: reconVerifier!, priorEventId: reconApproved.status !== 'conflict' ? reconApproved.id : '', idempotencyKey: `recon-ver-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'external reconciliation artifact verified without recursive reconciliation' }));
    expect([reconPrepared.status, reconReviewed.status, reconApproved.status, reconVerified.status]).toEqual(['created','created','created','created']);
    const verified = await systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'verified', actorUserId: verifier!, priorEventId: approved.status !== 'conflict' ? approved.id : '', evidenceReferenceId: reconciliationEvidenceId, idempotencyKey: `ver-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'external custodial artifact reconciled' }));
    expect([prepared.status, reviewed.status, approved.status, verified.status]).toEqual(['created','created','created','created']);
    const election = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       values($1,$2,$3,$4,'elected_pending_activation',true,$5,$6,$7::jsonb,$8,$9,true) returning id`,
      [setup.organizationId, contractorId, setup.serviceId, setup.versionId, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]
    ));
    expect(election.rows[0]?.id).toBeTruthy();
    const corrected = await systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'corrected', actorUserId: approver!, priorEventId: verified.status !== 'conflict' ? verified.id : '', idempotencyKey: `cor-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'custodial reconciliation reversed after error' }));
    expect(corrected.status).toBe('created');
    const quarantined = await systemDb(async (db) => db.query<{ status: string }>(`select status from contractor_service_elections where organization_id=$1 and id=$2`, [setup.organizationId, election.rows[0]!.id]));
    expect(quarantined.rows[0]?.status).toBe('legacy_evidence_required');
  });

  it('revalidates service legality on activation and blocks contractor-directed initial active elections', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const ownerId = await firstUser();
    await arrangeDirectConsentSession(setup.organizationId, contractorId);
    await systemDb(async (db) => db.query(`update ancillary_service_catalog set required_legal_approval=false,legal_approval_status='not_required',active=true,management_approved_by=$3,management_approved_at=now() where id=$1 and organization_id=$2`, [setup.serviceId, setup.organizationId, ownerId]));
    const consent = await systemDb(async (db) => createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag: `activation-${tag}` }));
    const electionId = await systemDb(async (db) => (await db.query<{ id: string }>(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       values($1,$2,$3,$4,'elected_pending_activation',true,$5,$6,$7::jsonb,$8,$9,true) returning id`,
      [setup.organizationId, contractorId, setup.serviceId, setup.versionId, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]
    )).rows[0]!.id);
    await systemDb(async (db) => db.query(`update ancillary_service_catalog set active=false where organization_id=$1 and id=$2`, [setup.organizationId, setup.serviceId]));
    await expect(systemDb(async (db) => db.query(`update contractor_service_elections set status='active' where organization_id=$1 and id=$2`, [setup.organizationId, electionId]))).rejects.toThrow(/active legally approved service/);
    await systemDb(async (db) => db.query(`update ancillary_service_catalog set active=true where organization_id=$1 and id=$2`, [setup.organizationId, setup.serviceId]));
    await systemDb(async (db) => db.query(`update contractor_service_elections set status='rejected' where organization_id=$1 and id=$2`, [setup.organizationId, electionId]));

    const contractorUser = await systemDb(async (db) => db.query<{ user_id: string }>(`select user_id from contractor_users where organization_id=$1 and contractor_id=$2 and portal_status='active' order by created_at limit 1`, [setup.organizationId, contractorId]));
    const secondConsent = await systemDb(async (db) => createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag: `contractor-active-${tag}` }));
    await expect(withDbContext({ actorType: 'contractor', organizationId: setup.organizationId, contractorId, userId: contractorUser.rows[0]?.user_id ?? null }, async (db) => db.query(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       values($1,$2,$3,$4,'active',true,$5,$6,$7::jsonb,$8,$9,true)`,
      [setup.organizationId, contractorId, setup.serviceId, setup.versionId, secondConsent.evidenceReferenceId, secondConsent.termsHash, JSON.stringify(secondConsent.termsPayload), secondConsent.termsCanonical, secondConsent.requestKey]
    ))).rejects.toThrow(/cannot initially use active status|row-level security|status transition guard refusal: contractor_service_elections\.status birth -> active is not registered for actor class contractor/);

    const twoStepConsent = await systemDb(async (db) => createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag: `contractor-two-step-${tag}` }));
    const contractorPendingId = await withDbContext({ actorType: 'contractor', organizationId: setup.organizationId, contractorId, userId: contractorUser.rows[0]?.user_id ?? null }, async (db) => (await db.query<{ id: string }>(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       values($1,$2,$3,$4,'elected_pending_activation',true,$5,$6,$7::jsonb,$8,$9,true) returning id`,
      [setup.organizationId, contractorId, setup.serviceId, setup.versionId, twoStepConsent.evidenceReferenceId, twoStepConsent.termsHash, JSON.stringify(twoStepConsent.termsPayload), twoStepConsent.termsCanonical, twoStepConsent.requestKey]
    )).rows[0]!.id);
    await expect(withDbContext({ actorType: 'contractor', organizationId: setup.organizationId, contractorId, userId: contractorUser.rows[0]?.user_id ?? null }, async (db) => db.query(
      `update contractor_service_elections set status='active' where organization_id=$1 and id=$2`,
      [setup.organizationId, contractorPendingId]
    ))).rejects.toThrow(/controlled management or system authority|row-level security|status transition guard refusal: contractor_service_elections\.status elected_pending_activation -> active is not registered for actor class contractor/);

    await systemDb(async (db) => db.query(`update contractor_service_elections set status='rejected' where organization_id=$1 and id=$2`, [setup.organizationId, contractorPendingId]));
    const activeConsent = await systemDb(async (db) => createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag: `service-suspension-${tag}` }));
    const activeElectionId = await systemDb(async (db) => (await db.query<{ id: string }>(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       values($1,$2,$3,$4,'active',true,$5,$6,$7::jsonb,$8,$9,true) returning id`,
      [setup.organizationId, contractorId, setup.serviceId, setup.versionId, activeConsent.evidenceReferenceId, activeConsent.termsHash, JSON.stringify(activeConsent.termsPayload), activeConsent.termsCanonical, activeConsent.requestKey]
    )).rows[0]!.id);
    const chargeId = await systemDb(async (db) => (await db.query<{ id: string }>(
      `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,status,contractual_basis,synthetic)
       values($1,$2,$3,$4,$5,$6,current_date,1000,'pending_authorization','test basis',true) returning id`,
      [setup.organizationId, activeElectionId, contractorId, setup.serviceId, setup.entityId, `SUSPENDED-${tag}`]
    )).rows[0]!.id);
    const staleChargeId = await systemDb(async (db) => (await db.query<{ id: string }>(
      `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,status,contractual_basis,synthetic)
       values($1,$2,$3,$4,$5,$6,current_date,1000,'pending_authorization','test basis',true) returning id`,
      [setup.organizationId, activeElectionId, contractorId, setup.serviceId, setup.entityId, `STALE-SUSPENDED-${tag}`]
    )).rows[0]!.id);
    await systemDb(async (db) => db.query(`update ancillary_service_catalog set active=false where organization_id=$1 and id=$2`, [setup.organizationId, setup.serviceId]));
    const suspended = await systemDb(async (db) => db.query<{ status: string }>(`select status from contractor_service_elections where organization_id=$1 and id=$2`, [setup.organizationId, activeElectionId]));
    expect(suspended.rows[0]?.status).toBe('suspended');
    const heldCharge = await systemDb(async (db) => db.query<{ status: string; disputes: string }>(
      `select charge.status,(select count(*)::text from ancillary_service_financial_events financial where financial.organization_id=charge.organization_id and financial.charge_event_id=charge.id and financial.event_type='hold') disputes
         from ancillary_service_charge_events charge where charge.organization_id=$1 and charge.id=$2`,
      [setup.organizationId, chargeId]
    ));
    expect(heldCharge.rows[0]).toMatchObject({ status: 'held', disputes: '1' });
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,status,contractual_basis,synthetic)
       values($1,$2,$3,$4,$5,$6,current_date,1000,'pending_authorization','suspended election charge creation must fail',true)`,
      [setup.organizationId, activeElectionId, contractorId, setup.serviceId, setup.entityId, `SUSPENDED-NEW-${tag}`]
    ))).rejects.toThrow(/active service election before charge creation/);
    await systemDb(async (db) => db.query(`update ancillary_service_catalog set active=true where organization_id=$1 and id=$2`, [setup.organizationId, setup.serviceId]));
    await expect(systemDb(async (db) => db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [setup.organizationId, chargeId]))).rejects.toThrow(/active service election|verified contractor eligibility|hold-resolution evidence/);

    const holdActors = await migrationFixtureDb(async (db) => {
      const ids: string[] = [];
      // Enumeration-coherent repair (fixture-coherence sweep, class-(a)): the ratified AP
      // enumeration (adjudication-ap-enumeration-ratification-2026-12-27 — financial.approval.*
      // three-way split) assigns prepare to accounting, review to financial_controller, approve
      // to executive_management. The masked-era arrangement (reviewer=accounting, approver=
      // financial_controller, prepared events attributed to the owner) collides with live
      // lifecycle-permission enforcement; the chain actors are recomposed to the ratified texture.
      for (const role of ['hold-preparer', 'hold-reviewer', 'hold-approver']) {
        const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`synthetic.${role}.${tag}@example.invalid`, `Synthetic ${role} ${tag}`]);
        await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [setup.organizationId, user.rows[0]!.id]);
        const roleCode = role === 'hold-preparer' ? 'accounting' : role === 'hold-reviewer' ? 'financial_controller' : 'executive_management';
        await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1) on conflict do nothing`, [setup.organizationId, user.rows[0]!.id, roleCode]);
        ids.push(user.rows[0]!.id);
      }
      return ids;
    });
    const holdEvidence = await systemDb(async (db) => recordEvidenceReference(db, {
      organizationId: setup.organizationId,
      evidenceType: 'vendor_invoice',
      evidenceHash: hash64(`hold-resolution-invoice-${tag}`),
      purpose: 'Synthetic vendor invoice supporting service hold adjudication',
      contractorId,
      sourceSystem: 'synthetic_financial_review',
      externalReference: `hold-resolution-invoice-${tag}`,
      idempotencyKey: randomUUID(),
      submittedBy: ownerId,
      actorType: 'management'
    }));
    if (holdEvidence.status === 'conflict') throw new Error('hold-resolution financial evidence fixture conflict');
    const chargeBase = { organizationId: setup.organizationId, subjectType: 'charge_event', subjectId: chargeId, approvalScope: 'financial', actorType: 'management' as const };
    const staleChargeBase = { ...chargeBase, subjectId: staleChargeId };
    const unauthorizedHoldActor = await migrationFixtureDb(async (db) => {
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`synthetic.hold-unauthorized.${tag}@example.invalid`, `Synthetic hold unauthorized ${tag}`]);
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [setup.organizationId, user.rows[0]!.id]);
      return user.rows[0]!.id;
    });
    await expect(systemDb(async (db) => recordApprovalEvent(db, { ...chargeBase, eventType: 'prepared', actorUserId: unauthorizedHoldActor, idempotencyKey: `hold-unauthorized-${tag}-${randomUUID()}`.slice(0, 128) }))).rejects.toThrow(/lacks the required lifecycle permission/);
    const contractorScopedApprover = await migrationFixtureDb(async (db) => {
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`synthetic.contractor-scoped-approver.${tag}@example.invalid`, `Synthetic contractor scoped approver ${tag}`]);
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [setup.organizationId, user.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'accounting','contractor',$3) on conflict do nothing`, [setup.organizationId, user.rows[0]!.id, contractorId]);
      return user.rows[0]!.id;
    });
    await expect(systemDb(async (db) => recordApprovalEvent(db, { ...chargeBase, eventType: 'prepared', actorUserId: contractorScopedApprover, idempotencyKey: `hold-contractor-scoped-${tag}-${randomUUID()}`.slice(0, 128) }))).rejects.toThrow(/lacks the required lifecycle permission/);

    const stalePrepared = await systemDb(async (db) => recordApprovalEvent(db, { ...staleChargeBase, eventType: 'prepared', actorUserId: holdActors[0]!, idempotencyKey: `stale-hold-prep-${tag}-${randomUUID()}`.slice(0, 128) }));
    const staleReviewed = await systemDb(async (db) => recordApprovalEvent(db, { ...staleChargeBase, eventType: 'reviewed', actorUserId: holdActors[1]!, priorEventId: stalePrepared.status !== 'conflict' ? stalePrepared.id : '', evidenceReferenceId: holdEvidence.id, idempotencyKey: `stale-hold-rev-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'stale service hold reviewed' }));
    const staleApproved = await systemDb(async (db) => recordApprovalEvent(db, { ...staleChargeBase, eventType: 'approved', actorUserId: holdActors[2]!, priorEventId: staleReviewed.status !== 'conflict' ? staleReviewed.id : '', evidenceReferenceId: holdEvidence.id, idempotencyKey: `stale-hold-app-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'stale service hold approved' }));
    const staleCorrected = await systemDb(async (db) => recordApprovalEvent(db, { ...staleChargeBase, eventType: 'corrected', actorUserId: holdActors[2]!, priorEventId: staleApproved.status !== 'conflict' ? staleApproved.id : '', evidenceReferenceId: holdEvidence.id, idempotencyKey: `stale-hold-cor-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'stale service hold approval corrected' }));
    expect(staleCorrected.status).toBe('created');
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_service_financial_events(organization_id,charge_event_id,event_type,amount_cents,responsible_legal_entity_id,event_date,status,notes,synthetic,approval_event_id)
       values($1,$2,'hold_resolution',1000,$3,current_date,'approved','stale corrected hold resolution must fail',true,$4)`,
      [setup.organizationId, staleChargeId, setup.entityId, staleApproved.status !== 'conflict' ? staleApproved.id : '']
    ))).rejects.toThrow(/current approved charge financial decision/);

    const holdPrepared = await systemDb(async (db) => recordApprovalEvent(db, { ...chargeBase, eventType: 'prepared', actorUserId: holdActors[0]!, idempotencyKey: `hold-prep-${tag}-${randomUUID()}`.slice(0, 128) }));
    const holdReviewed = await systemDb(async (db) => recordApprovalEvent(db, { ...chargeBase, eventType: 'reviewed', actorUserId: holdActors[1]!, priorEventId: holdPrepared.status !== 'conflict' ? holdPrepared.id : '', evidenceReferenceId: holdEvidence.id, idempotencyKey: `hold-rev-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'service hold reviewed' }));
    const holdApproved = await systemDb(async (db) => recordApprovalEvent(db, { ...chargeBase, eventType: 'approved', actorUserId: holdActors[2]!, priorEventId: holdReviewed.status !== 'conflict' ? holdReviewed.id : '', evidenceReferenceId: holdEvidence.id, idempotencyKey: `hold-app-${tag}-${randomUUID()}`.slice(0, 128), decisionReason: 'service hold adjudicated for restoration' }));
    expect([holdPrepared.status, holdReviewed.status, holdApproved.status]).toEqual(['created','created','created']);
    await systemDb(async (db) => db.query(
      `insert into ancillary_service_financial_events(organization_id,charge_event_id,event_type,amount_cents,responsible_legal_entity_id,event_date,status,notes,synthetic,approval_event_id)
       values($1,$2,'hold_resolution',1000,$3,current_date,'approved','synthetic adjudicated service hold resolution',true,$4)`,
      [setup.organizationId, chargeId, setup.entityId, holdApproved.status !== 'conflict' ? holdApproved.id : '']
    ));
    await systemDb(async (db) => db.query(`update contractor_service_elections set status='active',eligibility_status='verified',eligibility_verified_at=now() where organization_id=$1 and id=$2`, [setup.organizationId, activeElectionId]));
    await systemDb(async (db) => db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [setup.organizationId, chargeId]));
    const restored = await systemDb(async (db) => db.query<{ status: string }>(`select status from ancillary_service_charge_events where organization_id=$1 and id=$2`, [setup.organizationId, chargeId]));
    expect(restored.rows[0]?.status).toBe('authorized');
  });

  it('allows post-invoice correction workflows while blocking new authorization for closed elections', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const ownerId = await firstUser();
    await arrangeDirectConsentSession(setup.organizationId, contractorId);
    await systemDb(async (db) => db.query(`update ancillary_service_catalog set required_legal_approval=false,legal_approval_status='not_required',active=true,management_approved_by=$3,management_approved_at=now() where id=$1 and organization_id=$2`, [setup.serviceId, setup.organizationId, ownerId]));
    const consent = await systemDb(async (db) => createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag: `closed-${tag}` }));
    const electionId = await systemDb(async (db) => (await db.query<{ id: string }>(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
       values($1,$2,$3,$4,'active',true,$5,$6,$7::jsonb,$8,$9,true) returning id`,
      [setup.organizationId, contractorId, setup.serviceId, setup.versionId, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey]
    )).rows[0]!.id);
    await systemDb(async (db) => db.query(`update contractor_service_elections set eligibility_status='verified',eligibility_verified_at=now() where organization_id=$1 and id=$2`, [setup.organizationId, electionId]));
    const chargeIds = await systemDb(async (db) => {
      const ids: string[] = [];
      for (const kind of ['settlement', 'refund', 'reversal', 'pending']) {
        const charge = await db.query<{ id: string }>(
          `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,status,contractual_basis,synthetic)
           values($1,$2,$3,$4,$5,$6,current_date,1000,'pending_authorization','test basis',true) returning id`,
          [setup.organizationId, electionId, contractorId, setup.serviceId, setup.entityId, `CLOSED-${kind}-${tag}`]
        );
        ids.push(charge.rows[0]!.id);
      }
      for (const id of ids.slice(0, 3)) {
        await db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [setup.organizationId, id]);
        await db.query(`update ancillary_service_charge_events set status='invoiced' where organization_id=$1 and id=$2`, [setup.organizationId, id]);
      }
      return ids;
    });
    const [settlementCharge, refundCharge, reversalCharge, pendingCharge] = chargeIds;
    await systemDb(async (db) => db.query(`update contractor_service_elections set status='cancelled' where organization_id=$1 and id=$2`, [setup.organizationId, electionId]));
    await systemDb(async (db) => db.query(`update ancillary_service_charge_events set status='settled' where organization_id=$1 and id=$2`, [setup.organizationId, settlementCharge]));
    await expect(systemDb(async (db) => db.query(`update ancillary_service_charge_events set status='refunded',refund_cents=1000 where organization_id=$1 and id=$2`, [setup.organizationId, refundCharge]))).rejects.toThrow(/immutable refund correction evidence/);
    await systemDb(async (db) => db.query(
      `insert into ancillary_service_financial_events(organization_id,charge_event_id,event_type,amount_cents,responsible_legal_entity_id,event_date,status,notes,synthetic)
       values($1,$2,'refund',1000,$3,current_date,'recorded','closed-election refund correction evidence',true)`,
      [setup.organizationId, refundCharge, setup.entityId]
    ));
    await systemDb(async (db) => db.query(`update ancillary_service_charge_events set status='refunded',refund_cents=1000 where organization_id=$1 and id=$2`, [setup.organizationId, refundCharge]));
    await expect(systemDb(async (db) => db.query(`update ancillary_service_charge_events set refund_cents=2000 where organization_id=$1 and id=$2`, [setup.organizationId, refundCharge]))).rejects.toThrow(/immutable refund correction evidence/);
    await expect(systemDb(async (db) => db.query(`update ancillary_service_charge_events set contractor_charge_cents=999999 where organization_id=$1 and id=$2`, [setup.organizationId, refundCharge]))).rejects.toThrow(/amount, and source facts are immutable/);
    await expect(systemDb(async (db) => db.query(`update ancillary_service_charge_events set invoice_number='MUTATED' where organization_id=$1 and id=$2`, [setup.organizationId, refundCharge]))).rejects.toThrow(/identity, linkage, service/);
    await systemDb(async (db) => db.query(`update ancillary_service_charge_events set status='settled' where organization_id=$1 and id=$2`, [setup.organizationId, reversalCharge]));
    const approver = await migrationFixtureDb(async (db) => db.query<{ user_id: string }>(
      `select ur.user_id
         from user_roles ur
         join role_permissions rp on rp.role_code=ur.role_code
         join organization_memberships om on om.organization_id=ur.organization_id and om.user_id=ur.user_id
         join users u on u.id=ur.user_id
        where ur.organization_id=$1
          and ur.user_id<>$2
          and ur.revoked_at is null
          and om.membership_status='active'
          and u.status='active'
          and rp.permission_code='ledger.approve'
        order by ur.granted_at
        limit 1`,
      [setup.organizationId, ownerId]
    ));
    // Enumeration-coherent repair (fixture-coherence sweep, class-(a)): ledger.prepare/post are
    // accounting-only under the ratified AP enumeration; the masked-era arrangement used the owner
    // as batch preparer and journal poster, which live permission enforcement now correctly refuses.
    const ledgerActor = await migrationFixtureDb(async (db) => {
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`synthetic.closed-reversal-ledger.${tag}@example.invalid`, `Synthetic closed reversal ledger ${tag}`]);
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [setup.organizationId, user.rows[0]!.id]);
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'accounting','organization',$1) on conflict do nothing`, [setup.organizationId, user.rows[0]!.id]);
      return user.rows[0]!.id;
    });
    await systemDb(async (db) => {
      const period = await db.query<{ id: string }>(`select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=current_date and period_end>=current_date and status='open' limit 1`, [setup.organizationId, setup.entityId]);
      let accountingPeriodId = period.rows[0]?.id;
      if (!accountingPeriodId) {
        accountingPeriodId = (await db.query<{ id: string }>(`insert into accounting_periods(organization_id,legal_entity_id,period_start,period_end,status) values($1,$2,current_date,current_date,'open') returning id`, [setup.organizationId, setup.entityId])).rows[0]!.id;
      }
      if (!approver.rows[0]) throw new Error('ledger approval fixture requires an active distinct approver');
      const batch = await db.query<{ id: string }>(`insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic) values($1,$2,'test_reversal',$3,'approved',$4,$5,true) returning id`, [setup.organizationId, setup.entityId, `closed-reversal-${tag}`, ledgerActor, approver.rows[0]!.user_id]);
      const accounts = await db.query<{ id: string }>(`select id from ledger_accounts where organization_id=$1 and legal_entity_id=$2 order by created_at limit 2`, [setup.organizationId, setup.entityId]);
      if (accounts.rows.length < 2) throw new Error('two synthetic ledger accounts required');
      const insertPostedEntry = async (memo: string, reversalOfId: string | null, inverse = false) => {
        const entry = await db.query<{ id: string }>(`insert into journal_entries(organization_id,legal_entity_id,posting_batch_id,accounting_period_id,entry_date,status,memo,reversal_of_id) values($1,$2,$3,$4,current_date,'draft',$5,$6) returning id`, [setup.organizationId, setup.entityId, batch.rows[0]!.id, accountingPeriodId, memo, reversalOfId]);
        await db.query(`insert into journal_lines(organization_id,journal_entry_id,ledger_account_id,debit_cents,credit_cents) values($1,$2,$3,1000,0),($1,$2,$4,0,1000)`, [setup.organizationId, entry.rows[0]!.id, inverse ? accounts.rows[1]!.id : accounts.rows[0]!.id, inverse ? accounts.rows[0]!.id : accounts.rows[1]!.id]);
        await db.query(`update journal_entries set status='posted',posted_at=now(),posted_by=$3 where organization_id=$1 and id=$2`, [setup.organizationId, entry.rows[0]!.id, ledgerActor]);
        return entry.rows[0]!.id;
      };
      const originalId = await insertPostedEntry('closed-election original recognition', null);
      const reversalId = await insertPostedEntry('closed-election posted reversal', originalId, true);
      await db.query(`insert into ancillary_service_financial_events(organization_id,charge_event_id,event_type,amount_cents,responsible_legal_entity_id,event_date,status,notes,synthetic) values($1,$2,'reversal',1000,$3,current_date,'recorded','closed-election settlement reversal evidence',true)`, [setup.organizationId, reversalCharge, setup.entityId]);
      await db.query(`update ancillary_service_charge_events set journal_entry_id=$3 where organization_id=$1 and id=$2`, [setup.organizationId, reversalCharge, originalId]);
      await db.query(`savepoint before_missing_reversal_negative`);
      let missingReversalRejected = false;
      try {
        await db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [setup.organizationId, reversalCharge]);
      } catch (error) {
        missingReversalRejected = error instanceof Error && /linked posted reversal journal/.test(error.message);
        await db.query(`rollback to savepoint before_missing_reversal_negative`);
      }
      expect(missingReversalRejected).toBe(true);
      await db.query(`update ancillary_service_charge_events set reversal_journal_entry_id=$3 where organization_id=$1 and id=$2`, [setup.organizationId, reversalCharge, reversalId]);
      await db.query(`update ancillary_service_charge_events set journal_entry_id=$3 where organization_id=$1 and id=$2`, [setup.organizationId, settlementCharge, originalId]);
      await db.query(`savepoint before_shared_journal_negative`);
      let sharedJournalRejected = false;
      try {
        await db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [setup.organizationId, reversalCharge]);
      } catch (error) {
        sharedJournalRejected = error instanceof Error && /matching entity, period, batch, and charge lineage/.test(error.message);
        await db.query(`rollback to savepoint before_shared_journal_negative`);
      }
      expect(sharedJournalRejected).toBe(true);
      await db.query(`update ancillary_service_charge_events set status='cancelled' where organization_id=$1 and id=$2`, [setup.organizationId, settlementCharge]);
      await db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [setup.organizationId, reversalCharge]);
    });
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,status,contractual_basis,synthetic)
       values($1,$2,$3,$4,$5,$6,current_date,1000,'reversed','direct terminal insertion must fail',true)`,
      [setup.organizationId, electionId, contractorId, setup.serviceId, setup.entityId, `DIRECT-REVERSED-${tag}`]
    ))).rejects.toThrow(/cannot be inserted directly/);
    await expect(systemDb(async (db) => db.query(`update ancillary_service_charge_events set status='authorized' where organization_id=$1 and id=$2`, [setup.organizationId, pendingCharge]))).rejects.toThrow(/active service election/);
  });

  it('blocks charge creation and advancement for quarantined consent lineage', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const electionId = await systemDb(async (db) => (await db.query<{ id: string }>(
      `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,synthetic)
       values($1,$2,$3,$4,'legacy_evidence_required',true,true) returning id`,
      [setup.organizationId, contractorId, setup.serviceId, setup.versionId]
    )).rows[0]!.id);
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,status,contractual_basis,synthetic)
       values($1,$2,$3,$4,$5,$6,current_date,1000,'pending_authorization','test basis',true)`,
      [setup.organizationId, electionId, contractorId, setup.serviceId, setup.entityId, `LEGACY-${tag}`]
    ))).rejects.toThrow(/quarantined consent lineage/);
  });

  it('requires legal evidence and management approval before service activation', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    await expect(systemDb(async (db) => db.query(`update ancillary_service_catalog set active=true where id=$1 and organization_id=$2`, [setup.serviceId, setup.organizationId]))).rejects.toThrow(/ancillary_service_activation_requires_approval/);
  });

  it('enforces pass-through plus commercial decomposition does not exceed contractor charge', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const ownerId = await firstUser();
    await arrangeDirectConsentSession(setup.organizationId, contractorId);
    await systemDb(async (db) => db.query(`update ancillary_service_catalog set required_legal_approval=false,legal_approval_status='not_required',active=true,management_approved_by=$3,management_approved_at=now() where id=$1 and organization_id=$2`, [setup.serviceId, setup.organizationId, ownerId]));
    const consent = await systemDb(async (db) => createAncillaryConsentFixture(db, { organizationId: setup.organizationId, contractorId, serviceId: setup.serviceId, priceVersionId: setup.versionId, submittedBy: ownerId, tag: `decomposition-${tag}` }));
    const election = await systemDb(async (db) => (await db.query<{ id: string }>(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic) values($1,$2,$3,$4,$5,'active',true,$6,$7,$8::jsonb,$9,$10,true) returning id`, [setup.organizationId, contractorId, setup.serviceId, setup.versionId, `inc-${tag}`, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, consent.requestKey])).rows[0]!.id);
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,commercial_revenue_cents,status,contractual_basis,synthetic)
       values($1,$2,$3,$4,$5,$6,current_date,1000,600,300,200,'pending_authorization','test basis',true)`,
      [setup.organizationId, election, contractorId, setup.serviceId, setup.entityId, `INV-${tag}`]
    ))).rejects.toThrow(/ancillary_charge_decomposition_within_contractor_charge/);
  });

  it('prevents direct authorization of charges for inactive or unapproved services', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const election = await systemDb(async (db) => (await db.query<{ id: string }>(`insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,synthetic) values($1,$2,$3,$4,$5,'cancelled',true,true) returning id`, [setup.organizationId, contractorId, setup.serviceId, setup.versionId, `inc-${tag}`])).rows[0]!.id);
    await expect(systemDb(async (db) => db.query(
      `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,commercial_revenue_cents,status,contractual_basis,synthetic)
       values($1,$2,$3,$4,$5,$6,current_date,3000,500,0,2500,'authorized','test basis',true)`,
      [setup.organizationId, election, contractorId, setup.serviceId, setup.entityId, `INV-AUTH-${tag}`]
    ))).rejects.toThrow(/ancillary charge authorization requires an active approved service/);
  });

  it('prevents overlapping active rental assignments for the same inventory item', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const itemId = await systemDb(async (db) => (await db.query<{ id: string }>(`insert into rental_equipment_items(organization_id,item_type,inventory_tag,description,owning_legal_entity_id,synthetic) values($1,'tarps',$2,'test tarp',$3,true) returning id`, [setup.organizationId, `TARP-${tag}`, setup.entityId])).rows[0]!.id);
    await systemDb(async (db) => db.query(`insert into rental_equipment_assignments(organization_id,rental_equipment_item_id,contractor_id,rental_start,weekly_charge_cents,synthetic) values($1,$2,$3,current_date,5000,true)`, [setup.organizationId, itemId, contractorId]));
    await expect(systemDb(async (db) => db.query(`insert into rental_equipment_assignments(organization_id,rental_equipment_item_id,contractor_id,rental_start,weekly_charge_cents,synthetic) values($1,$2,$3,current_date,5000,true)`, [setup.organizationId, itemId, contractorId]))).rejects.toThrow(/no_overlapping_rental_equipment_assignments/);
  });

  it('prevents duplicate tax filings using null-safe dedupe keys', async () => {
    const tag = suffix();
    const setup = await seedService(tag);
    const contractorId = await firstContractor(setup.organizationId);
    const year = 2100;
    const periodDate = new Date(Date.UTC(2100, 0, 1 + (parseInt(tag, 16) % 30000))).toISOString().slice(0, 10);
    const insert = `insert into tax_compliance_filings(organization_id,contractor_id,responsible_legal_entity_id,jurisdiction_code,program_type,period_year,period_quarter,period_start,period_end,filing_frequency,status,synthetic) values($1,$2,$3,'NM','new_mexico_weight_distance',${year},1,date '${periodDate}',date '${periodDate}','quarterly','not_started',true)`;
    await systemDb(async (db) => db.query(insert, [setup.organizationId, contractorId, setup.entityId]));
    await expect(systemDb(async (db) => db.query(insert, [setup.organizationId, contractorId, setup.entityId]))).rejects.toThrow(/duplicate key/);
  });

  it('denies contractors direct access to internal ancillary cost, margin and compensation tables', async () => {
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    // REAL-004/0309 narrowed these statutory-disclosure source tables to contractor
    // no_access at the grant plane. The control is therefore stronger than RLS-zero
    // visibility: even a count probe must be refused before row evaluation.
    // Each probe needs its own runtime transaction: PostgreSQL correctly aborts the
    // transaction after the first privilege refusal, so coalescing the probes would
    // measure transaction state rather than the remaining tables' grants.
    await expect(withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) => db.query(`select count(*)::text count from ancillary_service_price_versions`))).rejects.toThrow('permission denied for table ancillary_service_price_versions');
    await expect(withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) => db.query(`select count(*)::text count from ancillary_service_charge_events`))).rejects.toThrow('permission denied for table ancillary_service_charge_events');
    await expect(withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) => db.query(`select count(*)::text count from ancillary_insurance_coverage_details`))).rejects.toThrow('permission denied for table ancillary_insurance_coverage_details');
    await expect(withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) => db.query(`select count(*)::text count from maintenance_service_orders`))).rejects.toThrow('permission denied for table maintenance_service_orders');
  });
});
