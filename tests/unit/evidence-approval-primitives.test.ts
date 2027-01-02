import '../load-env-helper';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import { systemDb, withDbContext } from '../../lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { recordApprovalEvent, recordEvidenceReference, type EvidenceReferenceInput } from '../../lib/evidence/approval-primitives';
import { activateSessionHarnessToken, arrangeAndActivateActorSession } from './helpers';

// 0307-genus harness completion: direct management/contractor evidence writes append
// audit_events through lane-direct clients. Production request serving always carries the
// server-side session binding login minted, so direct-lane positive arrangements activate
// the raw cookie token whose real hash derivation resolves that binding. Negative probes
// retain their wrong actor/context shape unchanged.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

beforeEach(() => {
  activateSessionHarnessToken(null);
});

function hash64(value: string) {
  return value.padEnd(64, '0').slice(0, 64).replace(/[^0-9a-f]/g, 'a');
}

async function fixture() {
  return migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    const contractor = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 order by created_at limit 1`, [organization.rows[0]!.id]);
    const users = await db.query<{ id: string }>(
      `select u.id from users u join organization_memberships om on om.user_id=u.id and om.organization_id=$1
        where om.membership_status='active' order by u.created_at limit 4`,
      [organization.rows[0]!.id]
    );
    const contractorUser = await db.query<{ contractor_id: string; user_id: string }>(
      `select contractor_id,user_id from contractor_users where organization_id=$1 and portal_status='active' order by created_at limit 1`,
      [organization.rows[0]!.id]
    );
    if (!contractor.rows[0] || users.rows.length < 3) throw new Error('seeded organization, contractor, and three active members are required');
    return {
      organizationId: organization.rows[0]!.id,
      contractorId: contractorUser.rows[0]?.contractor_id ?? contractor.rows[0]!.id,
      contractorUserId: contractorUser.rows[0]?.user_id ?? null,
      userIds: users.rows.map((row) => row.id)
    };
  });
}

async function createEvidenceDocument(ids: { organizationId: string; contractorId: string; userIds: string[] }, tag: string) {
  const sha256 = hash64(`evidence-${tag}`);
  const document = await systemDb(async (db) => db.query<{ id: string }>(
    `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference,contractor_visible,contractor_shared_purpose)
     values($1,$2,'contractor',$2,$3,$4,'text/plain',100,$5,'internal',$6,'clean',now(),$7,true,'synthetic typed-evidence validation') returning id`,
    [ids.organizationId,ids.contractorId,`test/evidence/${tag}-${randomUUID()}.txt`,`${tag}.txt`,sha256,ids.userIds[0],`synthetic-scan-${tag}`]
  ));
  return { documentObjectId: document.rows[0]!.id, sha256 };
}

function evidenceInput(ids: { organizationId: string; contractorId: string; userIds: string[] }, document: { documentObjectId: string; sha256: string }, tag: string): EvidenceReferenceInput {
  return {
    organizationId: ids.organizationId,
    evidenceType: 'delivery_document',
    documentObjectId: document.documentObjectId,
    evidenceHash: document.sha256,
    purpose: `Delivery evidence for ${tag}`,
    contractorId: ids.contractorId,
    idempotencyKey: randomUUID(),
    submittedBy: ids.userIds[0]!,
    actorType: 'management'
  };
}

async function createOperationalApprovalActors(organizationId: string, tag: string) {
  return migrationFixtureDb(async (db) => {
    const result: Record<string, string> = {};
    // Enumeration-coherent re-arrangement (CTO adjudication-test-plane-consumer-trace-2026-12-27
    // TP-2): the dormant operational/legal scopes this fixture was named for are retired. Generic
    // chain-machinery probes are re-vehicled to the live evidence scope (prepare/review compliance,
    // approve executive_management per the ancillary.consent enumeration); the reviewer is dual-roled
    // compliance+financial_controller so self-approval negative probes measure actor-distinctness
    // rather than permission-absence (user-level multi-role composition is ratified texture).
    // High-impact-evidence and scope-relevance probes re-vehicle to the financial scope, whose
    // chain is the ratified three-way split (prepare accounting / review financial_controller /
    // approve executive_management).
    const roles: Record<string, string[]> = {
      preparer: ['compliance'],
      reviewer: ['compliance', 'financial_controller'],
      approver: ['executive_management'],
      financialPreparer: ['accounting'],
      financialReviewer: ['financial_controller'],
      financialApprover: ['executive_management'],
      siblingReviewer: ['compliance']
    };
    for (const [key, roleCodes] of Object.entries(roles)) {
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`${key}.${tag}@example.invalid`, `Approval chain ${key} ${tag}`]);
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [organizationId, user.rows[0]!.id]);
      for (const roleCode of roleCodes) {
        await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1) on conflict do nothing`, [organizationId, user.rows[0]!.id, roleCode]);
      }
      result[key] = user.rows[0]!.id;
    }
    return result as { preparer: string; reviewer: string; approver: string; financialPreparer: string; financialReviewer: string; financialApprover: string; siblingReviewer: string };
  });
}

describe('typed evidence and approval primitives', () => {
  it('creates document-backed typed evidence and returns the original outcome for exact retry', async () => {
    const ids = await fixture();
    const document = await createEvidenceDocument(ids, `retry-${randomUUID()}`);
    const input = evidenceInput(ids, document, 'retry');
    const first = await systemDb(async (db) => recordEvidenceReference(db, input));
    const second = await systemDb(async (db) => recordEvidenceReference(db, input));
    expect(first.status).toBe('created');
    expect(second.status).toBe('duplicate');
    expect(second.status !== 'conflict' && first.status !== 'conflict' && second.id === first.id).toBe(true);
    const counts = await systemDb(async (db) => db.query<{ rows: string; duplicateAudits: string }>(
      `select count(*)::text rows,
              (select count(*)::text from audit_events where organization_id=$1 and entity_type='evidence_reference' and entity_id=$2 and action='evidence.reference_duplicate_retry') "duplicateAudits"
         from evidence_references where organization_id=$1 and evidence_type=$3 and idempotency_key=$4`,
      [ids.organizationId,first.status !== 'conflict' ? first.id : '',input.evidenceType,input.idempotencyKey]
    ));
    expect(Number(counts.rows[0]!.rows)).toBe(1);
    expect(Number(counts.rows[0]!.duplicateAudits)).toBe(1);
  });

  it('rejects changed input for a reused evidence key without a second row', async () => {
    const ids = await fixture();
    const document = await createEvidenceDocument(ids, `conflict-${randomUUID()}`);
    const input = evidenceInput(ids, document, 'conflict');
    const created = await systemDb(async (db) => recordEvidenceReference(db, input));
    expect(created.status).toBe('created');
    const conflict = await systemDb(async (db) => recordEvidenceReference(db, { ...input, purpose: 'changed purpose for the same key' }));
    expect(conflict.status).toBe('conflict');
    const count = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from evidence_references where organization_id=$1 and evidence_type=$2 and idempotency_key=$3`,
      [ids.organizationId,input.evidenceType,input.idempotencyKey]
    ));
    expect(Number(count.rows[0]!.count)).toBe(1);
  });

  it('enforces document hash, scan state, typed metadata, and append-only evidence at the database layer', async () => {
    const ids = await fixture();
    const document = await createEvidenceDocument(ids, `negative-${randomUUID()}`);
    const input = evidenceInput(ids, document, 'negative');
    await expect(systemDb(async (db) => recordEvidenceReference(db, { ...input, evidenceHash: hash64('wrong-document-hash') }))).rejects.toThrow('typed evidence hash does not match');

    const pendingHash = hash64(`pending-evidence-${randomUUID()}`);
    const pendingScan = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by)
       values($1,$2,'contractor',$2,$3,'pending.txt','text/plain',100,$4,'internal',$5) returning id`,
      [ids.organizationId,ids.contractorId,`test/evidence/pending-${randomUUID()}.txt`,pendingHash,ids.userIds[0]]
    ));
    await expect(systemDb(async (db) => recordEvidenceReference(db, { ...input, documentObjectId: pendingScan.rows[0]!.id, evidenceHash: pendingHash, idempotencyKey: randomUUID() }))).rejects.toThrow('cannot satisfy typed evidence');

    const otherContractor = await systemDb(async (db) => db.query<{ id: string }>(`select id from contractors where organization_id=$1 and id<>$2 order by created_at limit 1`, [ids.organizationId,ids.contractorId]));
    if (otherContractor.rows[0]) {
      await expect(systemDb(async (db) => recordEvidenceReference(db, { ...input, contractorId: otherContractor.rows[0]!.id, idempotencyKey: randomUUID() }))).rejects.toThrow('contractor lineage mismatch');
    }

    const created = await systemDb(async (db) => recordEvidenceReference(db, input));
    expect(created.status).toBe('created');
    const evidenceId = created.status !== 'conflict' ? created.id : '';
    await expect(systemDb(async (db) => db.query(`update evidence_references set purpose='mutated' where organization_id=$1 and id=$2`, [ids.organizationId,evidenceId]))).rejects.toThrow();
    await expect(systemDb(async (db) => db.query(`delete from evidence_references where organization_id=$1 and id=$2`, [ids.organizationId,evidenceId]))).rejects.toThrow();

    await expect(systemDb(async (db) => db.query(
      `insert into evidence_references(organization_id,evidence_type,evidence_hash,evidence_payload_hash,purpose,external_reference,idempotency_key,submitted_by)
       values($1,'contractor_consent',$2,$2,'missing contractor','external-consent-1',$3,$4)`,
      [ids.organizationId,hash64(`missing-contractor-${randomUUID()}`),randomUUID(),ids.userIds[0]]
    ))).rejects.toThrow(/contractor evidence type requires contractor lineage/);
    await expect(systemDb(async (db) => db.query(
      `insert into evidence_references(organization_id,evidence_type,evidence_hash,evidence_payload_hash,purpose,jurisdiction,external_reference,submitted_by)
       values($1,'tax_filing_confirmation',$2,$2,'missing period','IL','tax-source-1',$3)`,
      [ids.organizationId,hash64(`missing-period-${randomUUID()}`),ids.userIds[0]]
    ))).rejects.toThrow('tax evidence type requires a filing period');
  });

  it('enforces approval lifecycle ordering, actor independence, high-impact evidence, correction lineage, and idempotent retry', async () => {
    const ids = await fixture();
    const approvalActors = await createOperationalApprovalActors(ids.organizationId, `lifecycle-${randomUUID()}`);
    const { preparer, reviewer, approver, financialPreparer, financialReviewer, financialApprover, siblingReviewer } = approvalActors;
    const unauthorizedActors = await migrationFixtureDb(async (db) => {
      const unassigned = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`unassigned.${randomUUID()}@example.invalid`, 'Unassigned approval actor']);
      const scoped = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`scoped.${randomUUID()}@example.invalid`, 'Scoped approval actor']);
      for (const userId of [unassigned.rows[0]!.id, scoped.rows[0]!.id]) {
        await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [ids.organizationId, userId]);
      }
      await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'executive_management','contractor',$3)`, [ids.organizationId, scoped.rows[0]!.id, ids.contractorId]);
      return { unassigned: unassigned.rows[0]!.id, scoped: scoped.rows[0]!.id };
    });
    const subjectId = randomUUID();
    const base = { organizationId: ids.organizationId, subjectType: 'service_price_version', subjectId, approvalScope: 'evidence', actorType: 'management' as const };
    await expect(systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'prepared', actorUserId: unauthorizedActors.unassigned, idempotencyKey: randomUUID() }))).rejects.toThrow(/lacks the required lifecycle permission/);
    await expect(systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'prepared', actorUserId: unauthorizedActors.scoped, idempotencyKey: randomUUID() }))).rejects.toThrow(/lacks the required lifecycle permission/);
    const prepared = await systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'prepared', actorUserId: preparer!, idempotencyKey: randomUUID() }));
    const preparedId = prepared.status !== 'conflict' ? prepared.id : '';
    const reviewed = await systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'reviewed', actorUserId: reviewer!, idempotencyKey: randomUUID(), priorEventId: preparedId, decisionReason: 'reviewed evidence package' }));
    const reviewedId = reviewed.status !== 'conflict' ? reviewed.id : '';
    const approvedInput = { ...base, eventType: 'approved', actorUserId: approver!, idempotencyKey: randomUUID(), priorEventId: reviewedId, decisionReason: 'approved after independent review' };
    const approved = await systemDb(async (db) => recordApprovalEvent(db, approvedInput));
    const approvedRetry = await systemDb(async (db) => recordApprovalEvent(db, approvedInput));
    expect(prepared.status).toBe('created');
    expect(reviewed.status).toBe('created');
    expect(approved.status).toBe('created');
    expect(approvedRetry.status).toBe('duplicate');
    const approvalEventId = approved.status !== 'conflict' ? approved.id : '';
    const corrected = await systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'corrected', actorUserId: reviewer!, idempotencyKey: randomUUID(), priorEventId: approvalEventId, decisionReason: 'corrected with exact lineage' }));
    expect(corrected.status).toBe('created');
    const secondRoot = await systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'prepared', actorUserId: preparer!, idempotencyKey: randomUUID() }));
    expect(secondRoot.status).toBe('conflict');
    // Sibling-chain consumption is measured through a review-permission holder outside the chain so
    // the probe reaches the consumption machinery rather than the permission layer (post-enumeration texture).
    const siblingReview = await systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'reviewed', actorUserId: siblingReviewer!, idempotencyKey: randomUUID(), priorEventId: preparedId, decisionReason: 'attempted sibling review' }));
    expect(siblingReview.status).toBe('conflict');
    const chainCounts = await systemDb(async (db) => db.query<{ roots: string; consumedPrepared: string }>(
      `select count(*) filter (where event_type in ('prepared','submitted'))::text roots,
              count(*) filter (where prior_event_id=$4)::text "consumedPrepared"
         from approval_events where organization_id=$1 and subject_type=$2 and subject_id=$3`,
      [ids.organizationId,base.subjectType,subjectId,preparedId]
    ));
    expect(Number(chainCounts.rows[0]!.roots)).toBe(1);
    expect(Number(chainCounts.rows[0]!.consumedPrepared)).toBe(1);
    await expect(systemDb(async (db) => db.query(`update approval_events set decision_reason='mutated' where organization_id=$1 and id=$2`, [ids.organizationId,approvalEventId]))).rejects.toThrow();

    const selfSubject = randomUUID();
    const selfPrepared = await systemDb(async (db) => recordApprovalEvent(db, { ...base, subjectId: selfSubject, eventType: 'prepared', actorUserId: preparer!, idempotencyKey: randomUUID() }));
    await expect(systemDb(async (db) => recordApprovalEvent(db, { ...base, subjectId: selfSubject, eventType: 'reviewed', actorUserId: preparer!, idempotencyKey: randomUUID(), priorEventId: selfPrepared.status !== 'conflict' ? selfPrepared.id : '', decisionReason: 'self review' }))).rejects.toThrow('distinct from the preparer');

    const reviewerApproveSubject = randomUUID();
    const reviewerPrepared = await systemDb(async (db) => recordApprovalEvent(db, { ...base, subjectId: reviewerApproveSubject, eventType: 'prepared', actorUserId: preparer!, idempotencyKey: randomUUID() }));
    const reviewerReviewed = await systemDb(async (db) => recordApprovalEvent(db, { ...base, subjectId: reviewerApproveSubject, eventType: 'reviewed', actorUserId: reviewer!, idempotencyKey: randomUUID(), priorEventId: reviewerPrepared.status !== 'conflict' ? reviewerPrepared.id : '', decisionReason: 'reviewed' }));
    await expect(systemDb(async (db) => recordApprovalEvent(db, { ...base, subjectId: reviewerApproveSubject, eventType: 'approved', actorUserId: reviewer!, idempotencyKey: randomUUID(), priorEventId: reviewerReviewed.status !== 'conflict' ? reviewerReviewed.id : '', decisionReason: 'self approve' }))).rejects.toThrow('distinct from the reviewer');

    // High-impact-evidence and scope-relevance probes re-vehicled to the financial scope per TP-2:
    // post-retirement the typed-evidence requirement and the evidence-relevance validation survive
    // only in the financial branch, so the probes measure the surviving semantics there.
    const financialSubject = randomUUID();
    const financialBase = { ...base, subjectId: financialSubject, approvalScope: 'financial' };
    const financialPrepared = await systemDb(async (db) => recordApprovalEvent(db, { ...financialBase, eventType: 'prepared', actorUserId: financialPreparer!, idempotencyKey: randomUUID() }));
    const financialReviewed = await systemDb(async (db) => recordApprovalEvent(db, { ...financialBase, eventType: 'reviewed', actorUserId: financialReviewer!, idempotencyKey: randomUUID(), priorEventId: financialPrepared.status !== 'conflict' ? financialPrepared.id : '', decisionReason: 'reviewed' }));
    await expect(systemDb(async (db) => recordApprovalEvent(db, { ...financialBase, eventType: 'approved', actorUserId: financialApprover!, idempotencyKey: randomUUID(), priorEventId: financialReviewed.status !== 'conflict' ? financialReviewed.id : '', decisionReason: 'financial approval without evidence' }))).rejects.toThrow('high-impact approval requires typed evidence');

    const approvalDocument = await createEvidenceDocument(ids, `financial-relevance-${randomUUID()}`);
    const unrelatedEvidenceInput = evidenceInput(ids, approvalDocument, 'financial-relevance-unrelated');
    const unrelatedEvidence = await systemDb(async (db) => recordEvidenceReference(db, unrelatedEvidenceInput));
    expect(unrelatedEvidence.status).toBe('created');
    await expect(systemDb(async (db) => recordApprovalEvent(db, { ...financialBase, eventType: 'approved', actorUserId: financialApprover!, evidenceReferenceId: unrelatedEvidence.status !== 'conflict' ? unrelatedEvidence.id : '', idempotencyKey: randomUUID(), priorEventId: financialReviewed.status !== 'conflict' ? financialReviewed.id : '', decisionReason: 'financial approval with unrelated delivery evidence' }))).rejects.toThrow('financial approval requires financial or loss evidence');
    const financialEvidence = await systemDb(async (db) => recordEvidenceReference(db, {
      ...unrelatedEvidenceInput,
      evidenceType: 'vendor_invoice',
      purpose: 'Controlled financial approval artifact',
      externalReference: `synthetic-vendor-invoice-${randomUUID()}`,
      idempotencyKey: randomUUID()
    }));
    expect(financialEvidence.status).toBe('created');
    const financialApproved = await systemDb(async (db) => recordApprovalEvent(db, { ...financialBase, eventType: 'approved', actorUserId: financialApprover!, evidenceReferenceId: financialEvidence.status !== 'conflict' ? financialEvidence.id : '', idempotencyKey: randomUUID(), priorEventId: financialReviewed.status !== 'conflict' ? financialReviewed.id : '', decisionReason: 'financial approval with scope-relevant evidence' }));
    expect(financialApproved.status).toBe('created');
  });

  it('treats approval keys as operation-scoped across lifecycle stages and permits non-circular evidence verification', async () => {
    const ids = await fixture();
    const { preparer, reviewer } = await createOperationalApprovalActors(ids.organizationId, `keys-${randomUUID()}`);
    const subjectId = randomUUID();
    const sharedKey = randomUUID();
    const base = { organizationId: ids.organizationId, subjectType: 'service_price_version', subjectId, approvalScope: 'evidence', actorType: 'management' as const };
    const prepared = await systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'prepared', actorUserId: preparer!, idempotencyKey: sharedKey }));
    expect(prepared.status).toBe('created');
    const conflictingReview = await systemDb(async (db) => recordApprovalEvent(db, { ...base, eventType: 'reviewed', actorUserId: reviewer!, priorEventId: prepared.status !== 'conflict' ? prepared.id : '', idempotencyKey: sharedKey, decisionReason: 'same key reused across a lifecycle stage' }));
    expect(conflictingReview.status).toBe('conflict');

    const document = await createEvidenceDocument(ids, `verification-${randomUUID()}`);
    const evidence = await systemDb(async (db) => recordEvidenceReference(db, evidenceInput(ids, document, 'verification-subject')));
    expect(evidence.status).toBe('created');
    const evidenceSubjectId = evidence.status !== 'conflict' ? evidence.id : '';
    const verificationActors = await migrationFixtureDb(async (db) => {
      const createdIds: string[] = [];
      const permissionRoles = { preparer: 'compliance', reviewer: 'compliance', approver: 'financial_controller', verifier: 'independent_auditor', reconciler: 'compliance', reconPreparer: 'compliance', reconReviewer: 'compliance', reconApprover: 'financial_controller' } as const;
      for (const role of ['preparer', 'reviewer', 'approver', 'verifier', 'reconciler', 'reconPreparer', 'reconReviewer', 'reconApprover'] as const) {
        const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`synthetic.primitive.${role}.${randomUUID()}@example.invalid`, `Synthetic Primitive ${role}`]);
        await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [ids.organizationId, user.rows[0]!.id]);
        await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1) on conflict do nothing`, [ids.organizationId, user.rows[0]!.id, permissionRoles[role]]);
        createdIds.push(user.rows[0]!.id);
      }
      return createdIds;
    });
    const [independentPreparer, independentReviewer, independentApprover, independentVerifier, independentReconciler, reconPreparer, reconReviewer, reconApprover] = verificationActors;
    const verificationBase = { organizationId: ids.organizationId, subjectType: 'evidence_reference', subjectId: evidenceSubjectId, approvalScope: 'evidence', actorType: 'management' as const };
    const verificationPrepared = await systemDb(async (db) => recordApprovalEvent(db, { ...verificationBase, eventType: 'prepared', actorUserId: independentPreparer!, idempotencyKey: randomUUID() }));
    const verificationReviewed = await systemDb(async (db) => recordApprovalEvent(db, { ...verificationBase, eventType: 'reviewed', actorUserId: independentReviewer!, priorEventId: verificationPrepared.status !== 'conflict' ? verificationPrepared.id : '', idempotencyKey: randomUUID(), decisionReason: 'custodial artifact reviewed' }));
    const verificationApproved = await systemDb(async (db) => recordApprovalEvent(db, { ...verificationBase, eventType: 'approved', actorUserId: independentApprover!, priorEventId: verificationReviewed.status !== 'conflict' ? verificationReviewed.id : '', idempotencyKey: randomUUID(), decisionReason: 'custodial artifact approved without circular proof' }));
    const reconciliationDocument = await createEvidenceDocument(ids, `reconciliation-${randomUUID()}`);
    const reconciliationEvidence = await systemDb(async (db) => recordEvidenceReference(db, {
      organizationId: ids.organizationId,
      evidenceType: 'external_reconciliation',
      documentObjectId: reconciliationDocument.documentObjectId,
      evidenceHash: reconciliationDocument.sha256,
      purpose: 'External reconciliation artifact for evidence verification',
      contractorId: ids.contractorId,
      sourceSystem: 'synthetic_external_reconciliation',
      externalReference: `primitive-reconciliation-${randomUUID()}`,
      idempotencyKey: randomUUID(),
      submittedBy: independentReconciler!,
      relatedEvidenceReferenceId: evidenceSubjectId,
      actorType: 'management'
    }));
    expect(reconciliationEvidence.status).toBe('created');
    const reconciliationEvidenceId = reconciliationEvidence.status !== 'conflict' ? reconciliationEvidence.id : '';
    const reconciliationBase = { organizationId: ids.organizationId, subjectType: 'evidence_reference', subjectId: reconciliationEvidenceId, approvalScope: 'evidence', actorType: 'management' as const };
    const reconPrepared = await systemDb(async (db) => recordApprovalEvent(db, { ...reconciliationBase, eventType: 'prepared', actorUserId: reconPreparer!, idempotencyKey: randomUUID() }));
    const reconReviewed = await systemDb(async (db) => recordApprovalEvent(db, { ...reconciliationBase, eventType: 'reviewed', actorUserId: reconReviewer!, priorEventId: reconPrepared.status !== 'conflict' ? reconPrepared.id : '', idempotencyKey: randomUUID(), decisionReason: 'external reconciliation artifact reviewed' }));
    const reconApproved = await systemDb(async (db) => recordApprovalEvent(db, { ...reconciliationBase, eventType: 'approved', actorUserId: reconApprover!, priorEventId: reconReviewed.status !== 'conflict' ? reconReviewed.id : '', idempotencyKey: randomUUID(), decisionReason: 'external reconciliation artifact approved' }));
    expect([reconPrepared.status, reconReviewed.status, reconApproved.status]).toEqual(['created','created','created']);
    const verificationVerified = await systemDb(async (db) => recordApprovalEvent(db, { ...verificationBase, eventType: 'verified', actorUserId: independentVerifier!, priorEventId: verificationApproved.status !== 'conflict' ? verificationApproved.id : '', evidenceReferenceId: reconciliationEvidence.status !== 'conflict' ? reconciliationEvidence.id : '', idempotencyKey: randomUUID(), decisionReason: 'external custodial reference reconciled' }));
    expect(verificationPrepared.status).toBe('created');
    expect(verificationReviewed.status).toBe('created');
    expect(verificationApproved.status).toBe('created');
    expect(verificationVerified.status).toBe('created');
    await expect(systemDb(async (db) => db.query(
      `insert into approval_events(organization_id,subject_type,subject_id,approval_scope,event_type,actor_user_id,evidence_reference_id,idempotency_key,event_payload_hash)
       values($1,'evidence_reference',$2,'evidence','prepared',$3,$2,$4,$4)`,
      [ids.organizationId,evidenceSubjectId,independentPreparer,randomUUID()]
    ))).rejects.toThrow(/circular proof/);
  });

  it('accepts contractor-authored evidence only from the bound active contractor user context', async () => {
    const ids = await fixture();
    if (!ids.contractorUserId) throw new Error('seeded active contractor portal user is required');
    const document = await createEvidenceDocument(ids, `contractor-${randomUUID()}`);
    const input: EvidenceReferenceInput = {
      ...evidenceInput(ids, document, 'contractor-authored'),
      evidenceType: 'contractor_consent',
      purpose: 'Contractor affirmative consent evidence',
      submittedBy: ids.contractorUserId,
      actorType: 'contractor'
    };
    const contractorToken = await arrangeAndActivateActorSession(ids.organizationId, ids.contractorUserId);
    const correct = await withDbContext({ actorType: 'contractor', organizationId: ids.organizationId, contractorId: ids.contractorId, userId: ids.contractorUserId }, async (db) => recordEvidenceReference(db, input));
    expect(correct.status).toBe('created');
    const documentlessAct = await withDbContext({ actorType: 'contractor', organizationId: ids.organizationId, contractorId: ids.contractorId, userId: ids.contractorUserId }, async (db) => recordEvidenceReference(db, {
      ...input,
      documentObjectId: null,
      evidenceHash: hash64(`affirmative-act-${randomUUID()}`),
      idempotencyKey: randomUUID(),
      purpose: 'Documentless contractor affirmative consent act evidence'
    }));
    expect(documentlessAct.status).toBe('created');
    // Post-0320 the actor boundary resolves the server-side session, not the mutable
    // user GUC. Give the management probe its genuine session so it reaches the
    // documentless-contractor-act validation this atom measures.
    await arrangeAndActivateActorSession(ids.organizationId, ids.userIds[0]!);
    await expect(withDbContext({ actorType: 'management', organizationId: ids.organizationId, contractorId: ids.contractorId, userId: ids.userIds[0]! }, async (db) => recordEvidenceReference(db, {
      ...input,
      documentObjectId: null,
      evidenceHash: hash64(`management-documentless-act-${randomUUID()}`),
      idempotencyKey: randomUUID(),
      submittedBy: ids.userIds[0]!,
      actorType: 'management',
      purpose: 'Invalid management-created documentless affirmative act'
    }))).rejects.toThrow('requires authenticated contractor context');
    activateSessionHarnessToken(contractorToken);
    await expect(withDbContext({ actorType: 'contractor', organizationId: ids.organizationId, contractorId: ids.contractorId, userId: ids.contractorUserId }, async (db) => recordEvidenceReference(db, {
      ...input,
      evidenceType: 'delivery_document',
      documentObjectId: null,
      evidenceHash: hash64(`documentless-delivery-${randomUUID()}`),
      idempotencyKey: randomUUID()
    }))).rejects.toThrow('external source reference');
    // The mismatch probe must now be session-truthful: authenticate as a different
    // real user while the evidence row still names the contractor user. The mutable
    // context user is caller assertion only and is no longer identity evidence.
    await arrangeAndActivateActorSession(ids.organizationId, ids.userIds[0]!);
    await expect(withDbContext({ actorType: 'contractor', organizationId: ids.organizationId, contractorId: ids.contractorId, userId: ids.userIds[0]! }, async (db) => recordEvidenceReference(db, { ...input, idempotencyKey: randomUUID() }))).rejects.toThrow('authenticated user context');
  });

  it('isolates contractor evidence reads and writes across contractors', async () => {
    const ids = await fixture();
    if (!ids.contractorUserId) throw new Error('seeded active contractor portal user is required');
    const document = await createEvidenceDocument(ids, `rls-${randomUUID()}`);
    const input: EvidenceReferenceInput = {
      ...evidenceInput(ids, document, 'contractor-rls'),
      evidenceType: 'contractor_consent',
      purpose: 'Contractor consent evidence isolation fixture',
      submittedBy: ids.contractorUserId,
      actorType: 'contractor'
    };
    await arrangeAndActivateActorSession(ids.organizationId, ids.contractorUserId);
    const created = await withDbContext({ actorType: 'contractor', organizationId: ids.organizationId, contractorId: ids.contractorId, userId: ids.contractorUserId }, async (db) => recordEvidenceReference(db, input));
    expect(created.status).toBe('created');
    const evidenceId = created.status !== 'conflict' ? created.id : '';

    const other = await migrationFixtureDb(async (db) => {
      const contractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
        [ids.organizationId,`Synthetic Other Contractor ${randomUUID()}`]
      );
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status) values($1,$2,'active') returning id`,
        [`synthetic-other-${randomUUID()}@example.invalid`,`Synthetic Other Contractor ${randomUUID()}`]
      );
      await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`, [ids.organizationId,contractor.rows[0]!.id,user.rows[0]!.id]);
      return { contractorId: contractor.rows[0]!.id, userId: user.rows[0]!.id };
    });

    await arrangeAndActivateActorSession(ids.organizationId, other.userId);
    const visible = await withDbContext({ actorType: 'contractor', organizationId: ids.organizationId, contractorId: other.contractorId, userId: other.userId }, async (db) => db.query<{ id: string }>(
      `select id from evidence_references where organization_id=$1 and id=$2`,
      [ids.organizationId,evidenceId]
    ));
    expect(visible.rowCount).toBe(0);
    let rlsWriteError: unknown;
    try {
      await withDbContext({ actorType: 'contractor', organizationId: ids.organizationId, contractorId: other.contractorId, userId: other.userId }, async (db) => {
        await db.query(
          `insert into evidence_references(organization_id,evidence_type,evidence_hash,evidence_payload_hash,purpose,contractor_id,idempotency_key,submitted_by)
           values($1,'contractor_consent',$2,$2,'cross-contractor write proof',$3,$4,$5)`,
          [ids.organizationId,hash64(`cross-contractor-write-${randomUUID()}`),ids.contractorId,randomUUID(),other.userId]
        );
        throw new Error('cross-contractor evidence insert unexpectedly succeeded');
      });
    } catch (error) {
      rlsWriteError = error;
    }
    expect(String(rlsWriteError instanceof Error ? rlsWriteError.message : rlsWriteError)).toMatch(/row-level security|authenticated user|same contractor/);
  });

  it('binds management evidence and approval attribution to the authenticated database actor context', async () => {
    const ids = await fixture();
    const { preparer, reviewer } = await createOperationalApprovalActors(ids.organizationId, `actor-${randomUUID()}`);
    const document = await createEvidenceDocument(ids, `actor-${randomUUID()}`);
    const input = evidenceInput(ids, document, 'actor-context');
    await arrangeAndActivateActorSession(ids.organizationId, ids.userIds[0]!);
    const correctEvidence = await withDbContext({ actorType: 'management', organizationId: ids.organizationId, contractorId: ids.contractorId, userId: ids.userIds[0]! }, async (db) => recordEvidenceReference(db, input));
    expect(correctEvidence.status).toBe('created');
    // Authenticate the mismatched reviewer as a real session user; post-0320 the
    // caller-asserted user GUC is only a decoy, never identity evidence.
    await arrangeAndActivateActorSession(ids.organizationId, reviewer!);
    await expect(withDbContext({ actorType: 'management', organizationId: ids.organizationId, contractorId: ids.contractorId, userId: reviewer! }, async (db) => recordEvidenceReference(db, { ...input, idempotencyKey: randomUUID() }))).rejects.toThrow('authenticated user context');

    const subjectId = randomUUID();
    const approvalInput = { organizationId: ids.organizationId, subjectType: 'service_price_version', subjectId, approvalScope: 'evidence', eventType: 'prepared', actorUserId: preparer!, actorType: 'management' as const, idempotencyKey: randomUUID() };
    await arrangeAndActivateActorSession(ids.organizationId, preparer!);
    const correctApproval = await withDbContext({ actorType: 'management', organizationId: ids.organizationId, userId: preparer! }, async (db) => recordApprovalEvent(db, approvalInput));
    expect(correctApproval.status).toBe('created');
    await arrangeAndActivateActorSession(ids.organizationId, reviewer!);
    await expect(withDbContext({ actorType: 'management', organizationId: ids.organizationId, userId: reviewer! }, async (db) => recordApprovalEvent(db, { ...approvalInput, subjectId: randomUUID(), idempotencyKey: randomUUID() }))).rejects.toThrow('authenticated user context');
  });
});
