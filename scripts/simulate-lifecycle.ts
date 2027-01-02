import './load-env';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { PoolClient } from 'pg';
import { systemDb } from '../lib/db';
import { migrationFixtureDb } from './fixture-db';
import { migrationDatabaseUrl } from './migration-env';
import { calculateSettlement, addDaysIso } from '../lib/settlements';
import { calculateDailyPrincipalBalances, calculateExactSimpleInterestCents } from '../lib/escrow';
import { computeAndStoreKpis } from '../lib/kpi';
import { financingRateEquivalentPercent } from '../lib/finance/equipment-group';
import { storeDocumentBytes, readDocumentBytes } from '../lib/storage';
import { auditLog, objectHash } from '../lib/audit';
import { ancillaryTermsCanonicalJson, ancillaryTermsDisclosureHash, ancillaryTermsPayload, ancillaryTermsSourceFromDb } from '../lib/ancillary/terms';
import { recordApprovalEvent, recordEvidenceReference } from '../lib/evidence/approval-primitives';
import { sha256Text } from '../lib/integrations/csv';
import { approveDatatruckImportBatch, processDatatruckImportBatch, reviewDatatruckImportBatch, uploadDatatruckCsvImport } from '../lib/integrations/datatruck-import';
import { allocateDirectPaymentToInstallments } from '../lib/lifecycle/purchase-payment-allocation'; import { postPurchaseCreditResolution } from '../lib/lifecycle/purchase-credit';

const SIM = 'synthetic-lifecycle-v1';
const START = '2026-01-05';
const RATE = 5;

type ProgramCode = 'A_OWNER' | 'B_STANDARD' | 'C_NEWER' | 'D_INCLUSIVE';
type Outcome = 'scheduled_completion' | 'early_payoff' | 'early_termination' | 'negative_dispute_substitution' | 'post_title_retention';

type ContractorSpec = {
  index: number;
  program: ProgramCode;
  outcome: Outcome;
  weeklyPaymentCents: number;
  termWeeks: number;
  financingChargeCents: number;
  paidWeeksBeforeOutcome?: number;
};

const specs: ContractorSpec[] = [
  { index: 1, program: 'A_OWNER', outcome: 'scheduled_completion', weeklyPaymentCents: 65000, termWeeks: 78, financingChargeCents: 0 },
  { index: 2, program: 'B_STANDARD', outcome: 'early_payoff', weeklyPaymentCents: 70000, termWeeks: 104, financingChargeCents: 0, paidWeeksBeforeOutcome: 20 },
  { index: 3, program: 'C_NEWER', outcome: 'early_termination', weeklyPaymentCents: 75000, termWeeks: 78, financingChargeCents: 0, paidWeeksBeforeOutcome: 12 },
  { index: 4, program: 'D_INCLUSIVE', outcome: 'negative_dispute_substitution', weeklyPaymentCents: 60000, termWeeks: 78, financingChargeCents: 0, paidWeeksBeforeOutcome: 8 },
  { index: 5, program: 'B_STANDARD', outcome: 'post_title_retention', weeklyPaymentCents: 65000, termWeeks: 104, financingChargeCents: 0 }
];

const programTerms: Record<ProgramCode, { contractorPercent: number; trailerRentalCents: number; tireIncluded: boolean }> = {
  A_OWNER: { contractorPercent: 77, trailerRentalCents: 0, tireIncluded: false },
  B_STANDARD: { contractorPercent: 77, trailerRentalCents: 35000, tireIncluded: false },
  C_NEWER: { contractorPercent: 77, trailerRentalCents: 40000, tireIncluded: false },
  D_INCLUSIVE: { contractorPercent: 70, trailerRentalCents: 0, tireIncluded: true }
};

function isoTime(date: string, hour = 12) {
  return `${date}T${String(hour).padStart(2, '0')}:00:00Z`;
}

function addWeeks(date: string, weeks: number) {
  return addDaysIso(date, weeks * 7);
}

function distribute(totalCents: number, parts: number) {
  const base = Math.floor(totalCents / parts);
  let remainder = totalCents - base * parts;
  return Array.from({ length: parts }, () => {
    const value = base + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
    return value;
  });
}

async function one<T extends Record<string, unknown>>(db: PoolClient, sql: string, params: unknown[]) {
  const result = await db.query<T>(sql, params);
  if (!result.rows[0]) throw new Error(`required row missing: ${sql.slice(0, 100)}`);
  return result.rows[0];
}

async function existingId(db: PoolClient, sql: string, params: unknown[]) {
  const result = await db.query<{ id: string }>(sql, params);
  return result.rows[0]?.id ?? null;
}

async function ensureDocument(db: PoolClient, input: {
  organizationId: string;
  contractorId?: string | null;
  contractInstanceId?: string | null;
  ownerType: string;
  ownerId: string;
  filename: string;
  text: string;
  immutableGenerated?: boolean;
  uploadedBy?: string | null;
}) {
  const existing = await existingId(
    db,
    `select id from document_objects where organization_id=$1 and owner_type=$2 and owner_id=$3 and original_filename=$4 order by created_at limit 1`,
    [input.organizationId, input.ownerType, input.ownerId, input.filename]
  );
  if (existing) return existing;
  const bytes = Buffer.from(input.text, 'utf8');
  const stored = await storeDocumentBytes(input.organizationId, bytes);
  const result = await db.query<{ id: string }>(
    `insert into document_objects(organization_id,contractor_id,contract_instance_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,retention_class,immutable_generated,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference)
     values($1,$2,$3,$4,$5,$6,$7,'text/plain',$8,$9,'confidential','business_record',$10,$11,'clean',now(),'synthetic-generated-document-local-heuristic-v1') returning id`,
    [input.organizationId, input.contractorId ?? null, input.contractInstanceId ?? null, input.ownerType, input.ownerId, stored.storageKey, input.filename, bytes.length, stored.sha256, Boolean(input.immutableGenerated), input.uploadedBy ?? null]
  );
  return result.rows[0]!.id;
}

async function ensureAncillaryServiceActivationEvidence(db: PoolClient, input: { organizationId: string; serviceId: string; serviceKey: string; ownerId: string }) {
  const storageKey = `${SIM}-ancillary-legal-${input.serviceKey}`;
  let documentId = await existingId(db, `select id from document_objects where organization_id=$1 and storage_key=$2`, [input.organizationId, storageKey]);
  if (!documentId) {
    documentId = (await db.query<{ id: string }>(
      `insert into document_objects(organization_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,retention_class,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference)
       values($1,'organization',$1,$2,$3,'text/plain',42,$4,'restricted','legal_evidence',$5,'clean',now(),'synthetic-lifecycle-scan') returning id`,
      [input.organizationId, storageKey, `${input.serviceKey}-synthetic-legal-evidence.txt`, '0'.repeat(64), input.ownerId]
    )).rows[0]!.id;
  }
  await db.query(
    `update ancillary_service_catalog
        set active=true,
            legal_approval_status='approved',
            legal_evidence_document_id=coalesce(legal_evidence_document_id,$3),
            management_approved_by=coalesce(management_approved_by,$4),
            management_approved_at=coalesce(management_approved_at,now())
      where organization_id=$1 and id=$2 and legal_approval_status='pending'`,
    [input.organizationId, input.serviceId, documentId, input.ownerId]
  );
}

async function ensureAncillaryConsentEvidence(db: PoolClient, input: { organizationId: string; contractorId: string; serviceId: string; priceVersionId: string; ownerId: string; consentKey: string; effectiveStart?: string | null }) {
  const terms = await db.query(
    `select s.id service_id,s.service_key,s.name,s.category,s.revenue_classification,s.description,s.third_party_provider,s.inclusion_key,s.contractor_display_price_cents,s.contractor_display_billing_frequency,s.contractor_cancellation_summary,
            v.id price_version_id,v.version,v.contractor_price_cents,v.billing_frequency,v.cancellation_proration_method,v.terms_summary,v.effective_from::text,v.effective_to::text,v.version_hash
       from ancillary_service_catalog s
       join ancillary_service_price_versions v on v.organization_id=s.organization_id and v.service_catalog_id=s.id
      where s.id=$1 and s.organization_id=$2 and v.id=$3`,
    [input.serviceId, input.organizationId, input.priceVersionId]
  );
  if (!terms.rows[0]) throw new Error('ancillary service terms missing for synthetic consent evidence');
  const termsSource = ancillaryTermsSourceFromDb(terms.rows[0]);
  const termsHash = ancillaryTermsDisclosureHash(termsSource);
  const termsPayload = ancillaryTermsPayload(termsSource);
  const termsCanonical = ancillaryTermsCanonicalJson(termsSource);
  const inserted = await db.query<{ id: string }>(
    `insert into evidence_references(organization_id,evidence_type,evidence_hash,subject_content_hash,evidence_payload_hash,purpose,effective_start,contractor_id,source_system,external_reference,idempotency_key,submitted_by)
     values($1,'contractor_consent',$2,$2,$2,'Synthetic lifecycle custodial artifact for exact ancillary terms',$6::date,$3,'synthetic_lifecycle',$4,$4,$5)
     on conflict(organization_id,evidence_type,idempotency_key) where idempotency_key is not null do nothing returning id`,
    [input.organizationId, termsHash, input.contractorId, input.consentKey, input.ownerId, input.effectiveStart ?? null]
  );
  const id = inserted.rows[0]?.id ?? (await one<{ id: string }>(db, `select id from evidence_references where organization_id=$1 and idempotency_key=$2`, [input.organizationId, input.consentKey])).id;
  const permissionRoles = { preparer: 'compliance', reviewer: 'compliance', approver: 'financial_controller', verifier: 'independent_auditor', reconciler: 'compliance', reconPreparer: 'compliance', reconReviewer: 'compliance', reconApprover: 'financial_controller' } as const;
  const actorIds = await migrationFixtureDb(async (fixtureDb) => {
    const ids: string[] = [];
    for (const role of ['preparer', 'reviewer', 'approver', 'verifier', 'reconciler', 'reconPreparer', 'reconReviewer', 'reconApprover'] as const) {
      const actor = await fixtureDb.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required)
         values($1,$2,'active',true)
         on conflict(email) do update set full_name=excluded.full_name,status='active'
         returning id`,
        [`synthetic.consent.${role}@example.invalid`, `Synthetic Consent ${role}`]
      );
      await fixtureDb.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [input.organizationId, actor.rows[0]!.id]);
      await fixtureDb.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1) on conflict do nothing`, [input.organizationId, actor.rows[0]!.id, permissionRoles[role]]);
      ids.push(actor.rows[0]!.id);
    }
    return ids;
  });
  const actors = { rows: actorIds.map((id) => ({ id })) };
  const base = { organizationId: input.organizationId, subjectType: 'evidence_reference', subjectId: id, approvalScope: 'evidence', actorType: 'management' as const };
  const key = (stage: string) => `${input.consentKey.slice(0, 100)}-${stage}-${crypto.createHash('sha256').update(input.consentKey).digest('hex').slice(0, 8)}`;
  const prepared = await recordApprovalEvent(db, { ...base, eventType: 'prepared', actorUserId: actors.rows[0]!.id, idempotencyKey: key('prepared'), decisionReason: 'synthetic custodial artifact prepared' });
  if (prepared.status === 'conflict') throw new Error('synthetic consent verification preparation conflict');
  const reviewed = await recordApprovalEvent(db, { ...base, eventType: 'reviewed', actorUserId: actors.rows[1]!.id, priorEventId: prepared.id, idempotencyKey: key('reviewed'), decisionReason: 'synthetic custodial artifact independently reviewed' });
  if (reviewed.status === 'conflict') throw new Error('synthetic consent verification review conflict');
  const approved = await recordApprovalEvent(db, { ...base, eventType: 'approved', actorUserId: actors.rows[2]!.id, priorEventId: reviewed.id, idempotencyKey: key('approved'), decisionReason: 'synthetic custodial artifact approved' });
  if (approved.status === 'conflict') throw new Error('synthetic consent verification approval conflict');
  const consentKeyHash = crypto.createHash('sha256').update(input.consentKey).digest('hex').slice(0, 12);
  const reconciliationDocumentId = await ensureDocument(db, {
    organizationId: input.organizationId,
    contractorId: input.contractorId,
    ownerType: 'contractor',
    ownerId: input.contractorId,
    filename: `ancillary-consent-reconciliation-${consentKeyHash}.txt`,
    text: `Synthetic external reconciliation artifact for ${input.consentKey}. This immutable artifact represents the custodial source record checked against the exact consent evidence.`,
    uploadedBy: actors.rows[2]!.id
  });
  const reconciliationDocument = await one<{ sha256: string }>(db, `select sha256 from document_objects where organization_id=$1 and id=$2`, [input.organizationId, reconciliationDocumentId]);
  const reconciliationKey = `${input.consentKey.slice(0, 72)}-recon-independent-${consentKeyHash}`.slice(0, 128);
  const reconciliation = await recordEvidenceReference(db, {
    organizationId: input.organizationId,
    evidenceType: 'external_reconciliation',
    documentObjectId: reconciliationDocumentId,
    evidenceHash: reconciliationDocument.sha256,
    purpose: 'Synthetic external reconciliation of custodial ancillary consent',
    contractorId: input.contractorId,
    sourceSystem: 'synthetic_external_reconciliation',
    externalReference: `synthetic-external-reconciliation-independent-${consentKeyHash}`,
    revisionIdentifier: 'independent-reconciliation-v1',
    idempotencyKey: reconciliationKey,
    submittedBy: actors.rows[4]!.id,
    relatedEvidenceReferenceId: id,
    actorType: 'management'
  });
  if (reconciliation.status === 'conflict') throw new Error('synthetic reconciliation evidence conflict');
  const reconciliationBase = { organizationId: input.organizationId, subjectType: 'evidence_reference', subjectId: reconciliation.id, approvalScope: 'evidence', actorType: 'management' as const };
  const reconPrepared = await recordApprovalEvent(db, { ...reconciliationBase, eventType: 'prepared', actorUserId: actors.rows[5]!.id, idempotencyKey: `${key('recon-prepared')}-artifact`, decisionReason: 'synthetic reconciliation artifact prepared' });
  if (reconPrepared.status === 'conflict') throw new Error('synthetic reconciliation preparation conflict');
  const reconReviewed = await recordApprovalEvent(db, { ...reconciliationBase, eventType: 'reviewed', actorUserId: actors.rows[6]!.id, priorEventId: reconPrepared.id, idempotencyKey: `${key('recon-reviewed')}-artifact`, decisionReason: 'synthetic reconciliation artifact independently reviewed' });
  if (reconReviewed.status === 'conflict') throw new Error('synthetic reconciliation review conflict');
  const reconApproved = await recordApprovalEvent(db, { ...reconciliationBase, eventType: 'approved', actorUserId: actors.rows[7]!.id, priorEventId: reconReviewed.id, idempotencyKey: `${key('recon-approved')}-artifact`, decisionReason: 'synthetic reconciliation artifact approved' });
  if (reconApproved.status === 'conflict') throw new Error('synthetic reconciliation approval conflict');
  await recordApprovalEvent(db, { ...base, eventType: 'verified', actorUserId: actors.rows[3]!.id, priorEventId: approved.id, evidenceReferenceId: reconciliation.id, idempotencyKey: key('verified'), decisionReason: 'synthetic custodial artifact reconciled for lifecycle replay' });
  return { evidenceReferenceId: id, termsHash, termsPayload, termsCanonical };
}

async function ledgerAccountId(db: PoolClient, organizationId: string, legalEntityId: string, code: string) {
  const row = await one<{ id: string }>(
    db,
    `select la.id from ledger_accounts la join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id
      where la.organization_id=$1 and la.legal_entity_id=$2 and ca.code=$3 limit 1`,
    [organizationId, legalEntityId, code]
  );
  return row.id;
}

async function postJournal(db: PoolClient, input: {
  organizationId: string;
  legalEntityId: string;
  date: string;
  sourceType: string;
  sourceReference: string;
  memo: string;
  lines: Array<{ accountCode: string; contractorId?: string | null; debitCents?: number; creditCents?: number; memo: string }>;
  preparedBy: string;
  approvedBy: string;
  postedBy: string;
}) {
  const existing = await db.query<{ journal_entry_id: string | null }>(
    `select (select je.id from journal_entries je where je.posting_batch_id=pb.id and je.organization_id=pb.organization_id and je.status='posted' limit 1) journal_entry_id
       from posting_batches pb where pb.organization_id=$1 and pb.legal_entity_id=$2 and pb.source_type=$3 and pb.source_reference=$4`,
    [input.organizationId, input.legalEntityId, input.sourceType, input.sourceReference]
  );
  if (existing.rows[0]?.journal_entry_id) return existing.rows[0].journal_entry_id;
  let batchId = await existingId(
    db,
    `select id from posting_batches where organization_id=$1 and legal_entity_id=$2 and source_type=$3 and source_reference=$4`,
    [input.organizationId, input.legalEntityId, input.sourceType, input.sourceReference]
  );
  if (!batchId) {
    batchId = (await db.query<{ id: string }>(
      `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
       values($1,$2,$3,$4,'approved',$5,$6,true) returning id`,
      [input.organizationId, input.legalEntityId, input.sourceType, input.sourceReference, input.preparedBy, input.approvedBy]
    )).rows[0]!.id;
  }
  const periodId = await existingId(
    db,
    `select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start<=$3::date and period_end>=$3::date and status='open' limit 1`,
    [input.organizationId, input.legalEntityId, input.date]
  );
  if (!periodId) throw new Error(`missing open accounting period for ${input.date}`);
  const journalLines = [];
  for (const line of input.lines.filter((row) => (row.debitCents ?? 0) || (row.creditCents ?? 0))) {
    journalLines.push({
      ledger_account_id: await ledgerAccountId(db, input.organizationId, input.legalEntityId, line.accountCode),
      contractor_id: line.contractorId ?? null,
      debit_cents: line.debitCents ?? 0,
      credit_cents: line.creditCents ?? 0,
      memo: line.memo
    });
  }
  const result = await db.query<{ post_journal_entry: string }>(
    `select post_journal_entry($1,$2,$3,$4,$5::date,$6,$7::jsonb,$8,null) as post_journal_entry`,
    [input.organizationId, input.legalEntityId, batchId, periodId, input.date, input.memo, JSON.stringify(journalLines), input.postedBy]
  );
  return result.rows[0]!.post_journal_entry;
}

async function ensureLifecycleEvent(db: PoolClient, organizationId: string, contractorId: string, actorUserId: string, eventType: string, occurredDate: string, payload: Record<string, unknown>) {
  const existing = await existingId(
    db,
    `select id from contractor_lifecycle_events where organization_id=$1 and contractor_id=$2 and event_type=$3 and occurred_at=$4::timestamptz limit 1`,
    [organizationId, contractorId, eventType, isoTime(occurredDate)]
  );
  if (existing) return existing;
  return (await db.query<{ id: string }>(
    `insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload,occurred_at)
     values($1,$2,$3,$4,$5::jsonb,$6::timestamptz) returning id`,
    [organizationId, contractorId, actorUserId, eventType, JSON.stringify({ ...payload, simulation: SIM, syntheticOnly: true }), isoTime(occurredDate)]
  )).rows[0]!.id;
}

async function ensureSyntheticDatatruckImportLifecycle(db: PoolClient, input: { organizationId: string; ownerId: string }) {
  const fixtureDirectory = path.resolve('scripts/fixtures');
  const manifest = JSON.parse(await fs.readFile(path.join(fixtureDirectory, 'synthetic-datatruck-lifecycle.manifest.json'), 'utf8')) as { sha256: string; syntheticOnly: boolean };
  if (!manifest.syntheticOnly) throw new Error('Datatruck lifecycle fixture manifest must declare syntheticOnly');
  const csvText = (await fs.readFile(path.join(fixtureDirectory, 'synthetic-datatruck-lifecycle.csv'), 'utf8')).replace(/\r\n/g, '\n');
  if (sha256Text(csvText) !== manifest.sha256) throw new Error('Datatruck lifecycle fixture hash does not match its governed non-public manifest');

  const ensureControlUser = async (email: string, fullName: string, roleCode: string) => migrationFixtureDb(async (fixtureDb) => {
    let userId = await existingId(fixtureDb, `select id from users where email=$1 limit 1`, [email]);
    if (!userId) {
      userId = (await fixtureDb.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required,mfa_enabled) values($1,$2,'active',false,false) returning id`,
        [email, fullName]
      )).rows[0]!.id;
    }
    await fixtureDb.query(
      `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active') on conflict(organization_id,user_id) do nothing`,
      [input.organizationId, userId]
    );
    await fixtureDb.query(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1) on conflict do nothing`,
      [input.organizationId, userId, roleCode]
    );
    return userId;
  });
  const reviewerId = await ensureControlUser('sim.lifecycle.integration.reviewer@example.invalid', 'Synthetic Lifecycle Independent Integration Reviewer', 'compliance');
  const approverId = await ensureControlUser('sim.lifecycle.integration.approver@example.invalid', 'Synthetic Lifecycle Independent Integration Approver', 'financial_controller');

  const upload = await uploadDatatruckCsvImport(db, { organizationId: input.organizationId, actorUserId: input.ownerId, csvText });
  await processDatatruckImportBatch(db, { organizationId: input.organizationId, actorUserId: input.ownerId, batchId: upload.batchId });
  await reviewDatatruckImportBatch(db, { organizationId: input.organizationId, actorUserId: reviewerId, batchId: upload.batchId });
  const approval = await approveDatatruckImportBatch(db, { organizationId: input.organizationId, actorUserId: approverId, batchId: upload.batchId });
  return { batchId: upload.batchId, batchReference: upload.batchReference, rowCount: upload.rowCount, freightCount: approval.freightCount, fixtureSha256: manifest.sha256, fixturePath: 'scripts/fixtures/synthetic-datatruck-lifecycle.csv' };
}

async function ensureEquipmentFinancingPortfolioSnapshot(db: PoolClient, input: { organizationId: string }) {
  const snapshotMonth = '2029-01-31';
  const assumptions = {
    simulation: SIM,
    snapshotBasis: 'final synthetic lifecycle portfolio reconciliation',
    scope: 'original-cohort in-house financing schedules generated by synthetic lifecycle contracts',
    cumulativeMeasuresThrough: snapshotMonth,
    inventoryBasis: 'documented lifecycle acquisitions count as inventory only when no financing schedule is linked; the lifecycle does not complete a lawful recovery/disposition workflow that returns recovered units to inventory',
    initialCapitalBasis: 'documented landed acquisition cost; no additional uncommitted capital is assumed',
    costOfCapitalBasis: 'not modeled by the lifecycle; zero',
    syntheticOnly: true
  };
  const assumptionsHash = objectHash(assumptions);
  const row = (await db.query<{
    schedule_count: string;
    acquisition_unit_count: string;
    acquisition_capital_cents: string;
    contractual_principal_cents: string;
    inventory_units: string;
    outstanding_principal_cents: string;
    installment_collections_cents: string;
    principal_recovered_cents: string;
    financing_income_collected_cents: string;
    delinquent_amount_cents: string;
    expected_credit_loss_cents: string;
    repossession_recovery_cost_cents: string;
    active_financed_units: string;
  }>(
    `with lifecycle_schedules as (
       select ps.id,ps.equipment_acquisition_record_id,ps.agreed_equipment_value_cents,ps.status
         from purchase_schedules ps
         join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
        where ps.organization_id=$1
          and ci.input_hash like $2
          and ps.in_house_financing=true
          and ps.original_purchase_schedule_id is null
     ), payment_totals as (
       select ppe.purchase_schedule_id,
              sum(ppe.amount_cents) amount_cents,
              sum(ppe.principal_cents) principal_cents,
              sum(ppe.interest_cents + ppe.fee_cents) financing_income_cents
         from purchase_payment_events ppe
         join lifecycle_schedules ls on ls.id=ppe.purchase_schedule_id
        where ppe.organization_id=$1 and ppe.payment_date <= $3::date
        group by ppe.purchase_schedule_id
     )
     select
       (select count(*)::text from lifecycle_schedules) schedule_count,
       (select count(*)::text from equipment_acquisition_records ar where ar.organization_id=$1 and ar.auction_source='synthetic auction source') acquisition_unit_count,
       (select coalesce(sum(ar.total_landed_cost_cents),0)::text from equipment_acquisition_records ar where ar.organization_id=$1 and ar.auction_source='synthetic auction source') acquisition_capital_cents,
       (select coalesce(sum(agreed_equipment_value_cents),0)::text from lifecycle_schedules) contractual_principal_cents,
       (select count(*)::text from equipment_acquisition_records ar where ar.organization_id=$1 and ar.auction_source='synthetic auction source' and not exists (select 1 from purchase_schedules ps where ps.organization_id=ar.organization_id and ps.equipment_acquisition_record_id=ar.id)) inventory_units,
       (select coalesce(sum(greatest(ls.agreed_equipment_value_cents - coalesce(pt.principal_cents,0),0)),0)::text from lifecycle_schedules ls left join payment_totals pt on pt.purchase_schedule_id=ls.id) outstanding_principal_cents,
       (select coalesce(sum(pt.amount_cents),0)::text from payment_totals pt) installment_collections_cents,
       (select coalesce(sum(pt.principal_cents),0)::text from payment_totals pt) principal_recovered_cents,
       (select coalesce(sum(pt.financing_income_cents),0)::text from payment_totals pt) financing_income_collected_cents,
       (select coalesce(sum(latest_delinquency.amount_due_cents),0)::text from (select distinct on (de.purchase_schedule_id) de.amount_due_cents,de.status from equipment_financing_delinquency_events de join lifecycle_schedules ls on ls.id=de.purchase_schedule_id where de.organization_id=$1 and de.event_date <= $3::date order by de.purchase_schedule_id,de.event_date desc,de.created_at desc) latest_delinquency where latest_delinquency.status in ('open','defaulted')) delinquent_amount_cents,
       (select coalesce(sum(latest.expected_credit_loss_cents),0)::text from (select distinct on (cla.purchase_schedule_id) cla.expected_credit_loss_cents from equipment_credit_loss_assessments cla join lifecycle_schedules ls on ls.id=cla.purchase_schedule_id where cla.organization_id=$1 and cla.assessment_date <= $3::date order by cla.purchase_schedule_id,cla.assessment_date desc,cla.created_at desc) latest) expected_credit_loss_cents,
       (select coalesce(sum(re.cost_cents),0)::text from equipment_repossession_recovery_events re join lifecycle_schedules ls on ls.id=re.purchase_schedule_id where re.organization_id=$1 and re.event_date <= $3::date) repossession_recovery_cost_cents,
       (select count(*)::text from lifecycle_schedules where status='active') active_financed_units`,
    [input.organizationId, `${SIM}-contract-%`, snapshotMonth]
  )).rows[0]!;

  const scheduleCount = Number(row.schedule_count);
  const acquisitionUnitCount = Number(row.acquisition_unit_count);
  const acquisitionCapitalCents = Number(row.acquisition_capital_cents);
  const contractualPrincipalCents = Number(row.contractual_principal_cents);
  const inventoryUnits = Number(row.inventory_units);
  const outstandingPrincipalCents = Number(row.outstanding_principal_cents);
  const installmentCollectionsCents = Number(row.installment_collections_cents);
  const principalRecoveredCents = Number(row.principal_recovered_cents);
  const financingIncomeCollectedCents = Number(row.financing_income_collected_cents);
  const delinquentAmountCents = Number(row.delinquent_amount_cents);
  const expectedCreditLossCents = Number(row.expected_credit_loss_cents);
  const repossessionRecoveryCostCents = Number(row.repossession_recovery_cost_cents);
  const activeFinancedUnits = Number(row.active_financed_units);
  const costOfCapitalCents = 0;
  const equipmentSaleMarginRow = (await one<{ margin: string }>(
    db,
    `select coalesce(sum(ls.agreed_equipment_value_cents - ar.total_landed_cost_cents),0)::text margin
       from purchase_schedules ls
       join contract_instances ci on ci.id=ls.contract_instance_id and ci.organization_id=ls.organization_id
       join equipment_acquisition_records ar on ar.id=ls.equipment_acquisition_record_id and ar.organization_id=ls.organization_id
      where ls.organization_id=$1 and ci.input_hash like $2 and ls.in_house_financing=true and ls.original_purchase_schedule_id is null`,
    [input.organizationId, `${SIM}-contract-%`]
  ));
  const equipmentSaleMargin = Number(equipmentSaleMarginRow.margin);
  const operatingCashFlowCents = installmentCollectionsCents - costOfCapitalCents - repossessionRecoveryCostCents;
  const netOperatingProfitCents = equipmentSaleMargin + financingIncomeCollectedCents - expectedCreditLossCents - repossessionRecoveryCostCents - costOfCapitalCents;
  const initialAcquisitionCapitalCents = acquisitionCapitalCents;
  const capitalDeployedCents = acquisitionCapitalCents;
  const availableCapitalCents = initialAcquisitionCapitalCents - capitalDeployedCents + installmentCollectionsCents - repossessionRecoveryCostCents;

  await db.query(
    `insert into equipment_financing_portfolio_snapshots(
       organization_id,snapshot_month,initial_acquisition_capital_cents,capital_deployed_cents,inventory_units,outstanding_principal_cents,installment_collections_cents,principal_recovered_cents,financing_income_collected_cents,accounts_receivable_cents,delinquent_amount_cents,expected_credit_loss_cents,repossession_recovery_cost_cents,cost_of_capital_cents,operating_cash_flow_cents,net_operating_profit_cents,available_capital_cents,active_financed_units,assumptions,assumptions_hash,synthetic
     ) values($1,$2::date,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19::jsonb,$20,true)
     on conflict(organization_id,snapshot_month,assumptions_hash) do update set
       initial_acquisition_capital_cents=excluded.initial_acquisition_capital_cents,
       capital_deployed_cents=excluded.capital_deployed_cents,
       inventory_units=excluded.inventory_units,
       outstanding_principal_cents=excluded.outstanding_principal_cents,
       installment_collections_cents=excluded.installment_collections_cents,
       principal_recovered_cents=excluded.principal_recovered_cents,
       financing_income_collected_cents=excluded.financing_income_collected_cents,
       accounts_receivable_cents=excluded.accounts_receivable_cents,
       delinquent_amount_cents=excluded.delinquent_amount_cents,
       expected_credit_loss_cents=excluded.expected_credit_loss_cents,
       repossession_recovery_cost_cents=excluded.repossession_recovery_cost_cents,
       cost_of_capital_cents=excluded.cost_of_capital_cents,
       operating_cash_flow_cents=excluded.operating_cash_flow_cents,
       net_operating_profit_cents=excluded.net_operating_profit_cents,
       available_capital_cents=excluded.available_capital_cents,
       active_financed_units=excluded.active_financed_units,
       assumptions=excluded.assumptions,
       synthetic=true`,
    [
      input.organizationId,
      snapshotMonth,
      initialAcquisitionCapitalCents,
      capitalDeployedCents,
      inventoryUnits,
      outstandingPrincipalCents,
      installmentCollectionsCents,
      principalRecoveredCents,
      financingIncomeCollectedCents,
      outstandingPrincipalCents,
      delinquentAmountCents,
      expectedCreditLossCents,
      repossessionRecoveryCostCents,
      costOfCapitalCents,
      operatingCashFlowCents,
      netOperatingProfitCents,
      availableCapitalCents,
      activeFinancedUnits,
      JSON.stringify(assumptions),
      assumptionsHash
    ]
  );

  return {
    snapshotMonth,
    assumptionsHash,
    scheduleCount,
    acquisitionUnitCount,
    reconciled: scheduleCount > 0
      && acquisitionUnitCount >= scheduleCount
      && installmentCollectionsCents === principalRecoveredCents + financingIncomeCollectedCents
      && outstandingPrincipalCents >= 0
      && principalRecoveredCents + outstandingPrincipalCents === contractualPrincipalCents
  };
}

async function main() {
  // Convergent permission matrix arrangement (0269): ledger.prepare = {accounting},
  // ledger.approve = {financial_controller}, ledger.post = {accounting}, with database-enforced
  // SoD (preparer/approver cannot post the same batch). Three distinct principals are therefore
  // required and two of them must be accounting-role holders: the preparer is the dedicated
  // synthetic accounting-preparer, approval is the controller, posting is the accounting poster.
  const { owner, controller, poster, accountingPreparer } = await migrationFixtureDb(async (fixtureDb) => ({
    owner: await one<{ id: string }>(fixtureDb, `select id from users where email='synthetic.owner@example.invalid'`, []),
    controller: await one<{ id: string }>(fixtureDb, `select id from users where email='synthetic.controller@example.invalid'`, []),
    poster: await one<{ id: string }>(fixtureDb, `select id from users where email='synthetic.accounting@example.invalid'`, []),
    accountingPreparer: await one<{ id: string }>(fixtureDb, `select id from users where email='synthetic.accounting.preparer@example.invalid'`, [])
  }));
  const output = await systemDb(async (db) => {
    const organization = await one<{ id: string; legal_name: string }>(db, `select id,legal_name from organizations order by created_at limit 1`, []);
    const organizationId = organization.id;
    await db.query('select set_config($1,$2,true)', ['app.organization_id', organizationId]);
    const config = await one<{ id: string; version: string; configHash: string | null }>(db, `select id,version,config_hash as "configHash" from business_config_versions where organization_id=$1 order by created_at desc limit 1`, [organizationId]);
    const truckProvider = await one<{ id: string }>(db, `select id from legal_entities where organization_id=$1 and legal_name='Truck Provider LLC'`, [organizationId]);
    const equipmentEntity = await one<{ id: string }>(db, `select id from legal_entities where organization_id=$1 and legal_name='Equipment Group LLC'`, [organizationId]);

    for (const entity of [truckProvider.id, equipmentEntity.id]) {
      for (const year of [2025, 2026, 2027, 2028, 2029]) {
        for (let month = 0; month < 12; month += 1) {
          const exists = await existingId(
            db,
            `select id from accounting_periods where organization_id=$1 and legal_entity_id=$2 and period_start=($3::date + ($4::int * interval '1 month'))::date`,
            [organizationId, entity, `${year}-01-01`, month]
          );
          if (!exists) {
            await db.query(
              `insert into accounting_periods(organization_id,legal_entity_id,period_start,period_end,status)
               values($1,$2,($3::date + ($4::int * interval '1 month'))::date,($3::date + (($4::int + 1) * interval '1 month') - interval '1 day')::date,'open')`,
              [organizationId, entity, `${year}-01-01`, month]
            );
          }
        }
      }
    }

    const contractorSummaries: Array<Record<string, unknown>> = [];
    const escrowPlans: Array<{ spec: ContractorSpec; contractorId: string; reserveAccountId: string; endDate: string }> = [];
    const settlementIds: string[] = [];
    const skippedInterestPeriods: Array<{ contractorIndex: number; periodStart: string; periodEnd: string; reason: string }> = [];
    const documentIds: string[] = [];
    const journalEntryIds: string[] = [];

    for (const spec of specs) {
      const contractor = await one<{ id: string }>(db, `select id from contractors where organization_id=$1 and legal_name=$2`, [organizationId, `Synthetic Contractor ${spec.index} LLC`]);
      const contractorId = contractor.id;
      const tractor = await one<{ id: string }>(db, `select id from equipment_units where organization_id=$1 and unit_number=$2`, [organizationId, `TR-SYN-${spec.index}`]);
      const tractorId = tractor.id;
      const terms = programTerms[spec.program];
      const totalScheduled = spec.weeklyPaymentCents * spec.termWeeks;
      const agreedValue = totalScheduled - spec.financingChargeCents;

      const application = await db.query<{ id: string }>(
        `insert into contractor_applications(organization_id,contractor_id,application_number,status,business_entity_type,dot_number,mc_number,years_experience,safety_rating,program_interest,agreement_selection,financial_disclosure,submitted_at,reviewed_by,reviewed_at,decision_notes,synthetic)
         values($1,$2,$3,'approved','llc',$4,$5,$6,'satisfactory',$7,$7,$8::jsonb,$9::timestamptz,$10,$11::timestamptz,'Synthetic lifecycle qualification; not a real contractor approval',true)
         on conflict(organization_id,application_number) do update set contractor_id=excluded.contractor_id,status='approved',reviewed_by=excluded.reviewed_by,reviewed_at=excluded.reviewed_at,decision_notes=excluded.decision_notes
         returning id`,
        [organizationId, contractorId, `SIM-APP-${String(spec.index).padStart(3, '0')}`, `SIMDOT${spec.index}`, `SIMMC${spec.index}`, 4 + spec.index, spec.program, JSON.stringify({ simulation: SIM, annualRevenuePlanningOnlyCents: 50000000, noRealFinancialStatement: true }), isoTime('2025-12-15'), owner.id, isoTime('2025-12-18')]
      );

      const taskTypes = ['identity_entity_verification', 'safety_qualification', 'insurance_evidence', 'financial_disclosure', 'contract_orientation'];
      for (const taskType of taskTypes) {
        const exists = await existingId(db, `select id from contractor_onboarding_tasks where organization_id=$1 and contractor_id=$2 and task_type=$3 limit 1`, [organizationId, contractorId, taskType]);
        if (!exists) {
          await db.query(
            `insert into contractor_onboarding_tasks(organization_id,contractor_id,contractor_application_id,task_type,title,status,due_at,completed_by,completed_at,notes)
             values($1,$2,$3,$4,$5,'completed',$6::timestamptz,$7,$8::timestamptz,'Synthetic onboarding evidence; no real contractor onboarding occurred')`,
            [organizationId, contractorId, application.rows[0]!.id, taskType, taskType.replaceAll('_', ' '), isoTime('2025-12-28'), owner.id, isoTime('2025-12-28')]
          );
        }
      }

      for (const [recordType, identifier, expiration] of [
        ['insurance', `SIM-INS-${spec.index}`, '2027-01-01'],
        ['operating_authority', `SIM-Auth-${spec.index}`, null],
        ['financial_disclosure', `SIM-FIN-${spec.index}`, null],
        ['safety_qualification', `SIM-SAF-${spec.index}`, null]
      ] as const) {
        const exists = await existingId(db, `select id from contractor_compliance_records where organization_id=$1 and contractor_id=$2 and record_type=$3 and identifier=$4 limit 1`, [organizationId, contractorId, recordType, identifier]);
        if (!exists) {
          await db.query(
            `insert into contractor_compliance_records(organization_id,contractor_id,record_type,status,identifier,effective_date,expiration_date,verified_by,verified_at,notes,synthetic)
             values($1,$2,$3,'verified',$4,date '2025-12-20',$5::date,$6,now(),'Synthetic verified lifecycle evidence only',true)`,
            [organizationId, contractorId, recordType, identifier, expiration, owner.id]
          );
        }
      }

      for (const [eventType, daysBeforeStart, payload] of [
        ['application_submitted', 21, { applicationNumber: `SIM-APP-${String(spec.index).padStart(3, '0')}` }],
        ['qualification_reviewed', 18, { result: 'qualified_for_synthetic_program' }],
        ['onboarding_completed', 7, { program: spec.program }],
        ['equipment_selected', 6, { tractor: `TR-SYN-${spec.index}`, program: spec.program }],
        ['financial_disclosure_presented', 6, { compensationPercent: terms.contractorPercent }],
        ['synthetic_agreement_approved', 5, { executable: false, note: 'simulation only; not counsel approval' }]
      ] as const) {
        await ensureLifecycleEvent(db, organizationId, contractorId, owner.id, eventType, addDaysIso(START, -daysBeforeStart), payload as Record<string, unknown>);
      }

      const programOptionId = (await one<{ id: string }>(db, `select id from program_options where organization_id=$1 and config_version_id=$2 and code=$3`, [organizationId, config.id, spec.program])).id;
      const contractHash = `${SIM}-contract-${spec.index}`;
      let contractId = await existingId(db, `select id from contract_instances where organization_id=$1 and contractor_id=$2 and input_hash=$3 limit 1`, [organizationId, contractorId, contractHash]);
      if (!contractId) {
        contractId = (await db.query<{ id: string }>(
          `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,input_hash,rendered_hash,executable,synthetic,counsel_approval_reference,executed_at,program_option_code,program_option_id)
           values($1,$2,$3,$4,'purchase_option_lease','executed',$5,$6,false,true,'synthetic simulation only — no counsel approval or real execution',$7::timestamptz,$8,$9) returning id`,
          [organizationId, contractorId, config.id, config.version, contractHash, crypto.createHash('sha256').update(contractHash).digest('hex'), isoTime(addDaysIso(START, -4)), spec.program, programOptionId]
        )).rows[0]!.id;
      }

      await db.query(`update contract_instances set program_option_id=$3 where organization_id=$1 and id=$2 and program_option_id is null`, [organizationId, contractId, programOptionId]);
      const transactionExists = await existingId(db, `select id from contract_transaction_inputs where organization_id=$1 and contract_instance_id=$2`, [organizationId, contractId]);
      if (!transactionExists) {
        const commencementPayload = {
          commencementDate: START,
          commencementEvidence: `Synthetic lifecycle execution package ${spec.index}; original lease commencement explicitly recorded for ownership KPI measurement`,
          programCode: spec.program,
          syntheticOnly: true,
          businessConfigurationSnapshot: {
            configVersionId: config.id,
            configVersion: config.version,
            configHash: config.configHash ?? '',
            programCode: spec.program,
            programLabel: spec.program,
            contractorPercent: programTerms[spec.program].contractorPercent,
            grossPoolPercent: 100 - programTerms[spec.program].contractorPercent,
            weeklyTrailerRentCents: programTerms[spec.program].trailerRentalCents,
            ordinaryTrailerTiresIncluded: programTerms[spec.program].tireIncluded,
            tractorTiresIncluded: false
          }
        };
        await db.query(
          `insert into contract_transaction_inputs(organization_id,contract_instance_id,contractor_id,program_option_id,tractor_equipment_unit_id,field_dictionary_version,payload,payload_hash,purchase_price_cents,down_payment_cents,weekly_payment_cents,payment_term_months,residual_amount_cents,created_by)
           values($1,$2,$3,$4,$5,'synthetic-lifecycle-v1',$6::jsonb,$7,$8,0,$9,$10,0,$11)`,
          [organizationId, contractId, contractorId, programOptionId, tractorId, JSON.stringify(commencementPayload), crypto.createHash('sha256').update(JSON.stringify(commencementPayload)).digest('hex'), agreedValue, spec.weeklyPaymentCents, spec.termWeeks === 52 ? 12 : spec.termWeeks === 78 ? 18 : spec.termWeeks === 104 ? 24 : 30, owner.id]
        );
      }

      const contractDocumentId = await ensureDocument(db, {
        organizationId,
        contractorId,
        contractInstanceId: contractId,
        ownerType: 'contract_instance',
        ownerId: contractId,
        filename: `${SIM}-contract-${spec.index}.txt`,
        text: [
          `Synthetic lifecycle contract evidence for Synthetic Contractor ${spec.index} LLC`,
          `Program: ${spec.program}`,
          `This is synthetic development evidence only.`,
          'It is not attorney-approved, executable, or a real agreement.',
          `Configuration version: ${config.version}`
        ].join('\n'),
        immutableGenerated: true,
        uploadedBy: owner.id
      });
      documentIds.push(contractDocumentId);

      await db.query(
        `update equipment_assignments set assigned_at=$4::timestamptz,assignment_reason=$5
          where organization_id=$1 and equipment_unit_id=$2 and contractor_id=$3 and status in ('active','pending')`,
        [organizationId, tractorId, contractorId, isoTime(addDaysIso(START, -3)), `${SIM} initial equipment assignment`]
      );

      let acquisitionId = await existingId(db, `select id from equipment_acquisition_records where organization_id=$1 and equipment_unit_id=$2 order by created_at limit 1`, [organizationId, tractorId]);
      if (!acquisitionId) {
        const marketValue = agreedValue;
        const auctionPrice = Math.round(marketValue * 0.70);
        const documentedAcquisitionCostBasis = Math.round(marketValue * 0.80);
        const buyerFees = Math.round(marketValue * 0.01);
        const transportation = Math.round(marketValue * 0.005);
        const inspection = Math.round(marketValue * 0.005);
        const reconditioning = documentedAcquisitionCostBasis - auctionPrice;
        const landedCost = documentedAcquisitionCostBasis + buyerFees + transportation + inspection;
        const valuationId = (await db.query<{ id: string }>(
          `insert into equipment_market_valuations(organization_id,equipment_unit_id,valuation_date,fair_market_value_cents,comparable_equipment_description,mileage,condition_summary,specifications_summary,valuation_source,synthetic)
           values($1,$2,date '2025-12-15',$3,$4,$5,$6,$7,$8,true) returning id`,
          [organizationId, tractorId, marketValue, `Synthetic comparable tractor for contractor ${spec.index}`, 410000 + spec.index * 12000, 'used auction condition; reconditioning required', 'synthetic lifecycle tractor specifications', 'synthetic comparable auction/retail valuation evidence']
        )).rows[0]!.id;
        acquisitionId = (await db.query<{ id: string }>(
          `insert into equipment_acquisition_records(organization_id,equipment_unit_id,market_valuation_id,acquisition_date,auction_source,fair_market_value_cents,auction_discount_percent,auction_purchase_price_cents,auction_buyer_fees_cents,transportation_cents,inspection_certification_cents,reconditioning_repairs_cents,total_landed_cost_cents,status,synthetic)
           values($1,$2,$3,date '2025-12-20','synthetic auction source',$4,30,$5,$6,$7,$8,$9,$10,'ready_for_placement',true) returning id`,
          [organizationId, tractorId, valuationId, marketValue, auctionPrice, buyerFees, transportation, inspection, reconditioning, landedCost]
        )).rows[0]!.id;
      }
      const acquisitionLandedCost = Number((await one<{ cost: string }>(db, `select total_landed_cost_cents::text cost from equipment_acquisition_records where organization_id=$1 and id=$2`, [organizationId, acquisitionId])).cost);
      const financingRate = financingRateEquivalentPercent({ financedBalanceCents: agreedValue, weeklyPaymentCents: spec.weeklyPaymentCents, termWeeks: spec.termWeeks });

      let scheduleId = await existingId(db, `select id from purchase_schedules where organization_id=$1 and contract_instance_id=$2 and equipment_unit_id=$3`, [organizationId, contractId, tractorId]);
      const maturityDate = addWeeks(START, spec.termWeeks);
      if (!scheduleId) {
        scheduleId = (await db.query<{ id: string }>(
          `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,initial_payment_cents,weekly_payment_cents,term_weeks,deferred_payment_weeks,financing_charge_cents,purchase_option_cents,residual_obligation_cents,prepayment_penalty_cents,status,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,title_transfer_status,equipment_acquisition_record_id,financing_provider_entity_id,effective_annual_rate_equivalent_bps,financing_disclosure_status,contractor_payment_continuation_permitted,related_party_disclosure_required,in_house_financing,synthetic)
           values($1,$2,$3,$4,0,$5,$6,0,$7,0,0,0,'active','purchase_option_lease','counsel_review_required',$8::date,$8::date,'blocked_legal_review',$9,$10,$11,'counsel_review_required',true,true,true,true) returning id`,
          [organizationId, contractId, tractorId, agreedValue, spec.weeklyPaymentCents, spec.termWeeks, spec.financingChargeCents, maturityDate, acquisitionId, equipmentEntity.id, Math.round(financingRate.effectiveAnnualRateEquivalentPercent * 100)]
        )).rows[0]!.id;
      }

      await db.query(
        `update purchase_schedules set equipment_acquisition_record_id=$3,financing_provider_entity_id=$4,effective_annual_rate_equivalent_bps=$5,in_house_financing=true,related_party_disclosure_required=true,contractor_payment_continuation_permitted=true where organization_id=$1 and id=$2`,
        [organizationId, scheduleId, acquisitionId, equipmentEntity.id, Math.round(financingRate.effectiveAnnualRateEquivalentPercent * 100)]
      );
      journalEntryIds.push(await postJournal(db, {
        organizationId,
        legalEntityId: equipmentEntity.id,
        date: '2025-12-20',
        sourceType: 'equipment_group_auction_acquisition',
        sourceReference: `${SIM}-acquisition-${spec.index}`,
        memo: `Synthetic Equipment Group auction acquisition capitalization contractor tractor ${spec.index}`,
        lines: [
          { accountCode: '1300', debitCents: acquisitionLandedCost, memo: 'Equipment inventory at documented landed cost' },
          { accountCode: '1000', creditCents: acquisitionLandedCost, memo: 'Acquisition capital deployment; never contractor escrow or refundable reserves' }
        ],
        preparedBy: accountingPreparer.id,
        approvedBy: controller.id,
        postedBy: poster.id
      }));
      journalEntryIds.push(await postJournal(db, {
        organizationId,
        legalEntityId: equipmentEntity.id,
        date: START,
        sourceType: 'equipment_group_in_house_financing_origination',
        sourceReference: `${SIM}-origination-${spec.index}`,
        memo: `Synthetic Equipment Group origination contractor ${spec.index}; accounting characterization unresolved`,
        lines: [
          { accountCode: '1310', contractorId, debitCents: agreedValue, memo: 'Equipment financing receivable principal' },
          { accountCode: '4300', contractorId, creditCents: agreedValue, memo: 'Equipment sale revenue at documented synthetic selling price' },
          { accountCode: '5200', debitCents: acquisitionLandedCost, memo: 'Equipment cost of sales at documented landed cost' },
          { accountCode: '1300', creditCents: acquisitionLandedCost, memo: 'Equipment inventory relief' }
        ],
        preparedBy: accountingPreparer.id,
        approvedBy: controller.id,
        postedBy: poster.id
      }));

      const installmentCount = Number((await one<{ count: string }>(db, `select count(*)::text count from purchase_schedule_installments where organization_id=$1 and purchase_schedule_id=$2`, [organizationId, scheduleId])).count);
      const financingAllocation = distribute(spec.financingChargeCents, spec.termWeeks);
      if (installmentCount === 0) {
        for (let installment = 1; installment <= spec.termWeeks; installment += 1) {
          const financing = financingAllocation[installment - 1]!;
          await db.query(
            `insert into purchase_schedule_installments(organization_id,purchase_schedule_id,installment_number,due_date,scheduled_amount_cents,principal_cents,financing_charge_cents,fee_cents,status)
             values($1,$2,$3,$4::date,$5,$6,$7,0,'scheduled')`,
            [organizationId, scheduleId, installment, addWeeks(START, installment), spec.weeklyPaymentCents, spec.weeklyPaymentCents - financing, financing]
          );
        }
      }

      const paidThrough = spec.outcome === 'scheduled_completion' || spec.outcome === 'post_title_retention'
        ? spec.termWeeks
        : spec.paidWeeksBeforeOutcome ?? 0;
      for (let installment = 1; installment <= paidThrough; installment += 1) {
        const financing = financingAllocation[installment - 1]!;
        const sourceReference = `${SIM}-purchase-${spec.index}-week-${installment}`;
        const exists = await existingId(db, `select id from purchase_payment_events where organization_id=$1 and purchase_schedule_id=$2 and source_reference=$3`, [organizationId, scheduleId, sourceReference]);
        if (!exists) {
          const payment = await db.query<{ id: string }>(
            `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,synthetic)
             values($1,$2,$3::date,$4,$5,$6,0,$7,true) returning id`,
            [organizationId, scheduleId, addWeeks(START, installment), spec.weeklyPaymentCents, spec.weeklyPaymentCents - financing, financing, sourceReference]
          );
          await allocateDirectPaymentToInstallments(db, {
            organizationId,
            purchaseScheduleId: scheduleId,
            paymentEventId: payment.rows[0]!.id,
            amountCents: spec.weeklyPaymentCents
          });
          journalEntryIds.push(await postJournal(db, {
            organizationId,
            legalEntityId: equipmentEntity.id,
            date: addWeeks(START, installment),
            sourceType: 'equipment_group_in_house_financing_payment',
            sourceReference: `${sourceReference}-journal`,
            memo: `Synthetic Equipment Group installment payment contractor ${spec.index}; principal is capital recovery`,
            lines: [
              { accountCode: '1000', contractorId, debitCents: spec.weeklyPaymentCents, memo: 'Installment cash receipt' },
              { accountCode: '2320', contractorId, creditCents: spec.weeklyPaymentCents - financing, memo: 'Deferred purchase-credit obligation accrual' }
            ],
            preparedBy: accountingPreparer.id,
            approvedBy: controller.id,
            postedBy: poster.id
          }));
        }
        journalEntryIds.push(await postJournal(db, {
          organizationId,
          legalEntityId: equipmentEntity.id,
          date: addWeeks(START, installment),
          sourceType: 'equipment_group_in_house_financing_payment',
          sourceReference: `${sourceReference}-journal`,
          memo: `Synthetic Equipment Group installment payment contractor ${spec.index}; principal is capital recovery`,
          lines: [
            { accountCode: '1000', contractorId, debitCents: spec.weeklyPaymentCents, memo: 'Installment cash receipt' },
            { accountCode: '2320', contractorId, creditCents: spec.weeklyPaymentCents - financing, memo: 'Deferred purchase-credit obligation accrual' }
          ],
          preparedBy: accountingPreparer.id,
          approvedBy: controller.id,
          postedBy: poster.id
        }));
        await db.query(
          `update purchase_schedule_installments set status='paid' where organization_id=$1 and purchase_schedule_id=$2 and installment_number=$3`,
          [organizationId, scheduleId, installment]
        );
      }

      let payoffDate: string | null = null;
      if (spec.outcome === 'early_payoff') {
        const remaining = await one<{ amount: string; principal: string; financing: string; due_date: string }>(
          db,
          `select sum(scheduled_amount_cents)::text amount,sum(principal_cents)::text principal,sum(financing_charge_cents)::text financing,min(due_date)::text due_date
             from purchase_schedule_installments where organization_id=$1 and purchase_schedule_id=$2 and installment_number>$3`,
          [organizationId, scheduleId, paidThrough]
        );
        payoffDate = String(remaining.due_date).slice(0, 10);
        const sourceReference = `${SIM}-purchase-${spec.index}-early-payoff-zero-penalty`;
        const exists = await existingId(db, `select id from purchase_payment_events where organization_id=$1 and purchase_schedule_id=$2 and source_reference=$3`, [organizationId, scheduleId, sourceReference]);
        if (!exists) {
          const payment = await db.query<{ id: string }>(
            `insert into purchase_payment_events(organization_id,purchase_schedule_id,payment_date,amount_cents,principal_cents,interest_cents,fee_cents,source_reference,synthetic)
             values($1,$2,$3::date,$4,$5,$6,0,$7,true) returning id`,
            [organizationId, scheduleId, payoffDate, Number(remaining.amount), Number(remaining.principal), Number(remaining.financing), sourceReference]
          );
          await allocateDirectPaymentToInstallments(db, {
            organizationId,
            purchaseScheduleId: scheduleId,
            paymentEventId: payment.rows[0]!.id,
            amountCents: Number(remaining.amount)
          });
          journalEntryIds.push(await postJournal(db, {
            organizationId,
            legalEntityId: equipmentEntity.id,
            date: payoffDate,
            sourceType: 'equipment_group_in_house_financing_payment',
            sourceReference: `${sourceReference}-journal`,
            memo: `Synthetic Equipment Group early payoff contractor ${spec.index}; zero prepayment penalty`,
            lines: [
              { accountCode: '1000', contractorId, debitCents: Number(remaining.amount), memo: 'Early payoff cash receipt' },
              { accountCode: '2320', contractorId, creditCents: Number(remaining.principal), memo: 'Deferred purchase-credit obligation accrual' }
            ],
            preparedBy: accountingPreparer.id,
            approvedBy: controller.id,
            postedBy: poster.id
          }));
        }
        await db.query(`update purchase_schedule_installments set status='paid' where organization_id=$1 and purchase_schedule_id=$2 and installment_number>$3`, [organizationId, scheduleId, paidThrough]);
      } else if (spec.outcome === 'early_termination') {
        await db.query(`update purchase_schedule_installments set status='void' where organization_id=$1 and purchase_schedule_id=$2 and installment_number>$3`, [organizationId, scheduleId, paidThrough]);
      }

      if (spec.outcome === 'scheduled_completion' || spec.outcome === 'post_title_retention' || spec.outcome === 'early_payoff' || spec.outcome === 'early_termination') {
        const resolutionType = spec.outcome === 'early_termination' ? 'forfeiture' : 'completion_application';
        const resolutionDate = spec.outcome === 'early_termination'
          ? '2026-07-15'
          : spec.outcome === 'early_payoff'
            ? payoffDate ?? maturityDate
            : maturityDate;
        await postPurchaseCreditResolution(db, {
          organizationId,
          actorUserId: owner.id,
          sessionTokenHash: null,
          purchaseScheduleId: scheduleId,
          resolutionType,
          entryDate: resolutionDate,
          sourceReference: `${SIM}-purchase-credit-${resolutionType}-${spec.index}`,
          explicitActors: { preparedBy: accountingPreparer.id, approvedBy: controller.id, postedBy: poster.id }
        });
      }

      const escrowAccountIds: Record<string, string> = {};
      for (const accountType of ['maintenance_reserve', 'tire_reserve'] as const) {
        escrowAccountIds[accountType] = (await db.query<{ id: string }>(
          `insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,$3,true)
           on conflict(organization_id,contractor_id,account_type) do update set contractor_id=excluded.contractor_id returning id`,
          [organizationId, contractorId, accountType]
        )).rows[0]!.id;
      }
      escrowPlans.push({ spec, contractorId, reserveAccountId: escrowAccountIds.maintenance_reserve!, endDate: spec.outcome === 'early_termination' ? '2026-07-15' : spec.outcome === 'early_payoff' ? '2027-06-07' : spec.outcome === 'scheduled_completion' ? '2027-07-12' : spec.outcome === 'post_title_retention' ? '2028-02-01' : '2026-04-01' });

      for (let week = 1; week <= 8; week += 1) {
        const periodStart = addWeeks(START, week - 1);
        const periodEnd = addDaysIso(periodStart, 6);
        const sourceReference = `${SIM}-settlement-${spec.index}-week-${week}`;
        let settlementId = await existingId(db, `select id from settlement_statements where organization_id=$1 and source_reference=$2`, [organizationId, sourceReference]);
        if (!settlementId) {
          const negativeScenario = spec.outcome === 'negative_dispute_substitution' && week === 6;
          const linehaul = negativeScenario ? 60000 : 760000 + spec.index * 25000 + week * 5000;
          const accessorial = negativeScenario ? 0 : 45000 + week * 1000;
          const freightExternalId = `${SIM}-freight-${spec.index}-${week}`;
          await db.query(
            `insert into freight_transactions(organization_id,contractor_id,contract_instance_id,provider,external_record_id,revision_identifier,freight_date,linehaul_cents,accessorial_cents,loaded_miles,empty_miles,delivery_documents_submitted_at,status,synthetic)
             values($1,$2,$3,'synthetic',$4,'original',$5::date,$6,$7,$8,$9,$5::date,'approved_for_settlement',true)
             on conflict(organization_id,provider,contractor_id,external_record_id,revision_identifier) do nothing`,
            [organizationId, contractorId, contractId, freightExternalId, periodEnd, linehaul, accessorial, 2400 + week * 12, 180 + spec.index * 5]
          );
          const freightId = await existingId(db, `select id from freight_transactions where organization_id=$1 and contractor_id=$2 and external_record_id=$3`, [organizationId, contractorId, freightExternalId]);
          const calculation = calculateSettlement({
            grossLinehaulCents: linehaul,
            accessorialPassThroughCents: accessorial,
            contractorPercent: terms.contractorPercent,
            revenueProducingWorkAcceptedCompleted: true,
            tractorPaymentCents: 0,
            trailerRentalCents: terms.trailerRentalCents,
            irpChargeCents: 6500,
            eldChargeCents: week % 4 === 0 ? 20000 : 0,
            fuelAdministrationChargeCents: 1500,
            insuranceChargeCents: 0,
            iftaAdministrationChargeCents: week % 4 === 1 ? 1000 : 0,
            supplementalInsuranceChargeCents: 0,
            authorizedDeductionCents: 0,
            fuelAdministrationBasis: 'Synthetic documented fuel administration authorization at planning rate; no real fuel charge',
            iftaAdministrationBasis: 'Synthetic documented IFTA administration authorization; government taxes excluded',
            maintenanceReserveBasis: 'Synthetic contractor-owned maintenance reserve authorization',
            tireReserveBasis: terms.tireIncluded ? undefined : 'Synthetic contractor-owned tire reserve authorization',
            maintenanceReserveContributionCents: 2500,
            tireReserveContributionCents: terms.tireIncluded ? 0 : 1000,
            adjustmentCreditCents: 0,
            adjustmentDebitCents: negativeScenario ? 50_000 : 0,
            adjustmentDebitBasis: negativeScenario ? 'Synthetic finally determined contractor-caused damage chargeback evidence' : undefined,
            adjustmentDebitProtectionClass: negativeScenario ? 'finally_determined_contractor_caused' : undefined
          }, sourceReference);
          settlementId = (await db.query<{ id: string }>(
            `insert into settlement_statements(organization_id,contractor_id,contract_instance_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,prepared_by,payment_due_date,negative_handling,final_settlement,delivery_documents_submitted_at,source_linehaul_control_cents,source_accessorial_control_cents,protected_floor_applied,protected_floor_cents,cash_before_recoupment_cents,protected_floor_recoupment_cap_cents,protected_floor_waterfall_proof,synthetic)
             values($1,$2,$3,$4::date,$5::date,'approved',$6,$7,$8,$9,$10,'synthetic_lifecycle',$11,$12,$13::date,$14,false,$5::date,$6,$7,$15,$16,$17,$18,$19::jsonb,true) returning id`,
            [organizationId, contractorId, contractId, periodStart, periodEnd, calculation.grossLinehaulCents, calculation.accessorialPassThroughCents, calculation.contractorCompensationCents, calculation.totalDeductionsCents, calculation.netSettlementCents, sourceReference, controller.id, addDaysIso(periodEnd, 15), calculation.negativeSettlement ? 'carrier_receivable' : 'not_negative', calculation.protectedFloorApplies, calculation.protectedFloorCents, calculation.cashBeforeRecoupmentCents, calculation.recoupmentCapCents, JSON.stringify(calculation.waterfallProof)]
          )).rows[0]!.id;
          const insertedLineIdBySourceReference = new Map<string, string>();
          for (const line of calculation.lines) {
            const insertedLine = await db.query<{ id: string }>(
              `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,source_reference,contractual_basis,deduction_category,freight_transaction_id,floor_deferral_id,waterfall_tier)
               values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`,
              [organizationId, settlementId, line.lineType, line.description, line.amountCents, line.sourceReference ?? null, line.contractualBasis ?? null, line.deductionCategory ?? null, ['linehaul_revenue', 'accessorial_pass_through', 'contractor_compensation'].includes(line.lineType) ? freightId : null, line.floorDeferralId ?? null, line.waterfallTier ?? null]
            );
            if (line.sourceReference) insertedLineIdBySourceReference.set(line.sourceReference, insertedLine.rows[0]!.id);
          }
          for (const deferral of calculation.deferralsCreated) {
            await db.query(
              `insert into settlement_floor_deferrals(organization_id,contractor_id,origin_settlement_statement_id,origin_settlement_line_id,source_line_type,waterfall_tier,description,contractual_basis,amount_cents,source_reference,synthetic)
               values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true)`,
              [organizationId, contractorId, settlementId, deferral.originSourceReference ? insertedLineIdBySourceReference.get(deferral.originSourceReference) ?? null : null, deferral.lineType, deferral.waterfallTier, deferral.description, deferral.contractualBasis, deferral.amountCents, deferral.sourceReference]
            );
          }

          const lines = calculation.lines;
          const deductionTotal = (lineType: string) => lines.filter((line) => line.lineType === lineType).reduce((sum, line) => sum + -line.amountCents, 0);
          const maintenance = deductionTotal('maintenance_reserve_contribution');
          const tire = deductionTotal('tire_reserve_contribution');
          const ifta = deductionTotal('ifta_administration_charge');
          const reserveTotal = maintenance + tire;
          const otherDeductions = calculation.totalDeductionsCents - reserveTotal - ifta;
          const net = calculation.netSettlementCents;
          const journalEntryId = await postJournal(db, {
            organizationId,
            legalEntityId: truckProvider.id,
            date: periodEnd,
            sourceType: 'settlement',
            sourceReference: `settlement-${settlementId}`,
            memo: `Synthetic lifecycle settlement ${spec.index} week ${week}`,
            preparedBy: accountingPreparer.id,
            approvedBy: controller.id,
            postedBy: poster.id,
            lines: [
              { accountCode: '5000', contractorId, debitCents: calculation.contractorCompensationCents, memo: 'Contractor compensation expense' },
              { accountCode: '2000', contractorId, creditCents: Math.max(0, net), memo: 'Net contractor settlement payable' },
              { accountCode: '1100', contractorId, debitCents: Math.max(0, -net), memo: 'Negative settlement contractor receivable' },
              { accountCode: '2120', contractorId, creditCents: maintenance, memo: 'Contractor-owned maintenance reserve liability' },
              { accountCode: '2130', contractorId, creditCents: tire, memo: 'Contractor-owned tire reserve liability' },
              { accountCode: '4100', contractorId, creditCents: ifta, memo: 'IFTA commercial administration revenue; pass-through taxes excluded' },
              { accountCode: '2200', contractorId, creditCents: otherDeductions, memo: 'Other authorized contractor deductions clearing' }
            ]
          });
          journalEntryIds.push(journalEntryId);
          await db.query(`update settlement_statements set status='posted',posted_by=$1,posted_at=now(),journal_entry_id=$2 where id=$3 and organization_id=$4`, [poster.id, journalEntryId, settlementId, organizationId]);
          await db.query(`update freight_transactions set status='settled',settlement_statement_id=$3 where organization_id=$1 and contractor_id=$2 and external_record_id=$4`, [organizationId, contractorId, settlementId, freightExternalId]);

          const reserveLines = await db.query<{ id: string; line_type: string; amount_cents: string; source_reference: string }>(
            `select id,line_type,amount_cents::text,source_reference from settlement_lines where organization_id=$1 and settlement_statement_id=$2 and line_type in ('maintenance_reserve_contribution','tire_reserve_contribution')`,
            [organizationId, settlementId]
          );
          for (const reserveLine of reserveLines.rows) {
            const accountType = reserveLine.line_type === 'maintenance_reserve_contribution' ? 'maintenance_reserve' : 'tire_reserve';
            const accountId = escrowAccountIds[accountType]!;
            const contributionSource = `${reserveLine.source_reference}:reserve-transaction`;
            const exists = await existingId(db, `select id from escrow_transactions where organization_id=$1 and source_reference=$2`, [organizationId, contributionSource]);
            if (!exists) {
              const seq = Number((await one<{ next: string }>(db, `select coalesce(max(sequence_number),0)+1 next from escrow_transactions where organization_id=$1 and escrow_account_id=$2`, [organizationId, accountId])).next);
              await db.query(
                `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,authorized_by,approved_by,settlement_line_id,source_reference,synthetic)
                 values($1,$2,$3::date,$4,'contribution',$5,$5,0,$6,$7,$8,$9,$10,true)`,
                [organizationId, accountId, periodEnd, seq, -Number(reserveLine.amount_cents), `Synthetic reserve contribution settlement week ${week}`, controller.id, owner.id, reserveLine.id, contributionSource]
              );
            }
          }
        }
        settlementIds.push(settlementId);
      }

      await db.query(`update purchase_schedules set status=$3,actual_payoff_at=case when $3='completed' then coalesce(actual_payoff_at,$4::timestamptz) else actual_payoff_at end where organization_id=$1 and id=$2`, [
        organizationId,
        scheduleId,
        spec.outcome === 'early_termination' ? 'terminated' : spec.outcome === 'negative_dispute_substitution' ? 'active' : 'completed',
        isoTime(payoffDate ?? maturityDate)
      ]);

      contractorSummaries.push({
        contractorId,
        index: spec.index,
        program: spec.program,
        outcome: spec.outcome,
        contractId,
        purchaseScheduleId: scheduleId,
        agreedEquipmentValueCents: agreedValue,
        weeklyPaymentCents: spec.weeklyPaymentCents,
        termWeeks: spec.termWeeks,
        tractorId
      });
    }

    const summaryByIndex = new Map(contractorSummaries.map((row) => [Number(row.index), row]));


    for (const spec of specs) {
      const summary = summaryByIndex.get(spec.index)!;
      const contractorId = String(summary.contractorId);
      const activeThrough = spec.outcome === 'scheduled_completion' || spec.outcome === 'post_title_retention'
        ? spec.termWeeks
        : Math.max((spec.paidWeeksBeforeOutcome ?? 8) + 4, 20);
      for (let week = 1; week <= activeThrough; week += 1) {
        const weekStart = addWeeks(START, week - 1);
        const weekEnd = addDaysIso(weekStart, 6);
        const active = week % 13 !== 0;
        const settlementId = week <= 8 ? await existingId(db, `select id from settlement_statements where organization_id=$1 and source_reference=$2`, [organizationId, `${SIM}-settlement-${spec.index}-week-${week}`]) : null;
        const settlementCashCents = settlementId
          ? Number((await one<{ net: string }>(db, `select net_settlement_cents::text net from settlement_statements where organization_id=$1 and id=$2`, [organizationId, settlementId])).net)
          : active ? 185000 + spec.index * 9000 + (week % 8) * 3500 : null;
        const completeExpenses = active && !(spec.index === 4 && week === 5);
        const outsideExpenseCents = active ? 61000 + spec.index * 1600 + (week % 6) * 900 : 12000;
        const qualifiedMiles = active ? 2400 + ((week * 13 + spec.index * 17) % 301) : null;
        const emptyMiles = active && qualifiedMiles ? Math.round(qualifiedMiles * (10 + spec.index) / 100) : 0;
        const loadedMiles = active && qualifiedMiles ? qualifiedMiles - emptyMiles : 0;
        const financingPerWeek = Math.floor(spec.financingChargeCents / spec.termWeeks);
        const principalCents = Math.max(0, spec.weeklyPaymentCents - financingPerWeek);
        await db.query(
          `insert into contractor_weekly_operating_records(organization_id,contractor_id,settlement_statement_id,week_start,week_end,active,settlement_cash_cents,outside_business_expense_cents,financing_principal_cents,refundable_reserve_contribution_cents,financing_expense_cents,depreciation_expense_cents,other_current_payment_obligation_cents,qualified_miles,loaded_miles,empty_miles,expense_record_complete,source_quality,synthetic)
           values($1,$2,$3,$4::date,$5::date,$6,$7,$8,$9,$10,$16,$17,$18,$11,$12,$13,$14,$15,true)
           on conflict(organization_id,contractor_id,week_start) do update set settlement_statement_id=excluded.settlement_statement_id,active=excluded.active,settlement_cash_cents=excluded.settlement_cash_cents,outside_business_expense_cents=excluded.outside_business_expense_cents,financing_principal_cents=excluded.financing_principal_cents,refundable_reserve_contribution_cents=excluded.refundable_reserve_contribution_cents,financing_expense_cents=excluded.financing_expense_cents,depreciation_expense_cents=excluded.depreciation_expense_cents,other_current_payment_obligation_cents=excluded.other_current_payment_obligation_cents,qualified_miles=excluded.qualified_miles,loaded_miles=excluded.loaded_miles,empty_miles=excluded.empty_miles,expense_record_complete=excluded.expense_record_complete,source_quality=excluded.source_quality`,
          [organizationId, contractorId, settlementId, weekStart, weekEnd, active, active ? settlementCashCents : null, completeExpenses ? outsideExpenseCents : null, active ? principalCents : 0, active ? 6000 : 0, qualifiedMiles, loadedMiles, emptyMiles, completeExpenses, completeExpenses ? 'synthetic_validated' : 'synthetic_incomplete', active ? financingPerWeek : 0, active ? 30000 : 0, active ? 12500 : 0]
        );
        if (active && week <= 26) {
          for (let offer = 1; offer <= 4; offer += 1) {
            const validity = offer === 4 && week % 7 === 0 ? 'duplicate' : offer === 4 && week % 11 === 0 ? 'withdrawn' : offer === 3 && week % 17 === 0 ? 'unavailable' : 'valid';
            const outcome = validity === 'valid' && offer === 4 && (week + spec.index) % 3 === 0 ? 'declined' : validity === 'valid' && offer === 3 && (week + spec.index) % 5 === 0 ? 'declined' : 'accepted';
            await db.query(
              `insert into freight_offer_records(organization_id,contractor_id,offer_key,offer_date,outcome,validity_status,synthetic)
               values($1,$2,$3,$4::date,$5,$6,true)
               on conflict(organization_id,contractor_id,offer_key) do update set outcome=excluded.outcome,validity_status=excluded.validity_status`,
              [organizationId, contractorId, `${SIM}-offer-${spec.index}-${week}-${offer}`, weekEnd, outcome, validity]
            );
          }
        }
      }
      const projectedAmounts = [15000, 24000, 11000, 8500, 21000];
      for (let obligation = 1; obligation <= 3; obligation += 1) {
        await db.query(
          `insert into maintenance_projected_obligations(organization_id,contractor_id,equipment_unit_id,obligation_key,projected_date,projected_amount_cents,status,description,synthetic)
           values($1,$2,$3,$4,$5::date,$6,'projected',$7,true)
           on conflict(organization_id,contractor_id,obligation_key) do update set projected_amount_cents=excluded.projected_amount_cents,projected_date=excluded.projected_date,status=excluded.status`,
          [organizationId, contractorId, summary.tractorId, `${SIM}-maintenance-projection-${obligation}`, addWeeks(START, obligation * 12), (projectedAmounts[spec.index - 1] ?? 15000) + obligation * 2500, `Synthetic projected maintenance obligation ${obligation}`]
        );
      }
    }

    async function ensureTitleOutcome(specIndex: number, finalPaymentDate: string) {
      const summary = summaryByIndex.get(specIndex)!;
      const scheduleId = String(summary.purchaseScheduleId);
      const contractorId = String(summary.contractorId);
      const tractorId = String(summary.tractorId);
      const titleDocId = await ensureDocument(db, {
        organizationId,
        contractorId,
        ownerType: 'other',
        ownerId: scheduleId,
        filename: `${SIM}-title-package-${specIndex}.txt`,
        text: `Synthetic title and lien-release evidence for contractor ${specIndex}. No real title or lien action occurred.`,
        immutableGenerated: true,
        uploadedBy: owner.id
      });
      documentIds.push(titleDocId);
      const events = [
        ['legal_review', finalPaymentDate, 'completed', 'Synthetic legal workflow review only; not attorney approval'],
        ['final_payment_confirmed', finalPaymentDate, 'completed', 'Synthetic cleared final payment'],
        ['documentation_started', addDaysIso(finalPaymentDate, 1), 'completed', 'Synthetic title documentation started'],
        ['lien_release', addDaysIso(finalPaymentDate, 3), 'completed', 'Synthetic lien release evidence'],
        ['title_submitted', addDaysIso(finalPaymentDate, 5), 'completed', 'Synthetic title submission evidence'],
        ['title_transfer_completed', addDaysIso(finalPaymentDate, 8), 'completed', 'Synthetic ownership transfer outcome']
      ] as const;
      for (const [eventType, eventDate, status, notes] of events) {
        const exists = await existingId(db, `select id from title_transfer_events where organization_id=$1 and purchase_schedule_id=$2 and event_type=$3 and event_date=$4::date`, [organizationId, scheduleId, eventType, eventDate]);
        if (!exists) {
          await db.query(
            `insert into title_transfer_events(organization_id,purchase_schedule_id,event_type,status,event_date,evidence_document_id,actor_user_id,notes,synthetic)
             values($1,$2,$3,$4,$5::date,$6,$7,$8,true)`,
            [organizationId, scheduleId, eventType, status, eventDate, titleDocId, owner.id, notes]
          );
        }
      }
      await db.query(
        `update purchase_schedules set title_transfer_status='transferred',lien_released_at=coalesce(lien_released_at,$3::timestamptz),actual_payoff_at=coalesce(actual_payoff_at,$4::timestamptz) where organization_id=$1 and id=$2`,
        [organizationId, scheduleId, isoTime(addDaysIso(finalPaymentDate, 3)), isoTime(finalPaymentDate)]
      );
      await db.query(`update equipment_units set title_status='transferred',updated_at=now() where organization_id=$1 and id=$2`, [organizationId, tractorId]);
      const existsHistory = await existingId(db, `select id from equipment_history_events where organization_id=$1 and equipment_unit_id=$2 and event_type='title' and occurred_at=$3::timestamptz`, [organizationId, tractorId, isoTime(addDaysIso(finalPaymentDate, 8))]);
      if (!existsHistory) {
        await db.query(
          `insert into equipment_history_events(organization_id,equipment_unit_id,contractor_id,actor_user_id,event_type,occurred_at,document_object_id,payload,notes,synthetic)
           values($1,$2,$3,$4,'title',$5::timestamptz,$6,$7::jsonb,'Synthetic lien release and title transfer completed',true)`,
          [organizationId, tractorId, contractorId, owner.id, isoTime(addDaysIso(finalPaymentDate, 8)), titleDocId, JSON.stringify({ simulation: SIM, syntheticOnly: true })]
        );
      }
      await ensureLifecycleEvent(db, organizationId, contractorId, owner.id, 'successful_purchase_completion', finalPaymentDate, { scheduleId, prepaymentPenaltyCents: 0 });
      await ensureLifecycleEvent(db, organizationId, contractorId, owner.id, 'lien_released', addDaysIso(finalPaymentDate, 3), { scheduleId });
      await ensureLifecycleEvent(db, organizationId, contractorId, owner.id, 'title_transferred', addDaysIso(finalPaymentDate, 8), { scheduleId, deadlineBusinessDays: 10 });
    }

    const ancillaryAssignments = [
      [1, 'oversize_overweight_permits', 'active'],
      [2, 'ifta_administration', 'active'],
      [3, 'occupational_accident_insurance', 'cancelled'],
      [4, 'additional_equipment_rental', 'active'],
      [5, 'truck_maintenance_services', 'active']
    ] as const;
    const ancillaryElectionIds = new Map<number, string>();
    const ancillaryElectionKeys = new Map<number, string>();
    for (const [index, serviceKey, status] of ancillaryAssignments) {
      const summary = summaryByIndex.get(index)!;
      const contractorId = String(summary.contractorId);
      const service = await one<{ id: string; inclusion_key: string | null; responsible_legal_entity_id: string }>(db, `select id,inclusion_key,responsible_legal_entity_id from ancillary_service_catalog where organization_id=$1 and service_key=$2`, [organizationId, serviceKey]);
      await ensureAncillaryServiceActivationEvidence(db, { organizationId, serviceId: service.id, serviceKey, ownerId: owner.id });
      const price = await one<{ id: string }>(db, `select id from ancillary_service_price_versions where organization_id=$1 and service_catalog_id=$2 order by version desc limit 1`, [organizationId, service.id]);
      const existingElection = await db.query<{ id: string; election_request_key: string }>(
        `select id,election_request_key from contractor_service_elections where organization_id=$1 and contractor_id=$2 and service_catalog_id=$3 and status in ('elected_pending_activation','active','cancelled') order by created_at limit 1`,
        [organizationId, contractorId, service.id]
      );
      let electionId = existingElection.rows[0]?.id;
      let electionKey = existingElection.rows[0]?.election_request_key ?? undefined;
      const legacyElectionId = (await existingId(db, `select id from contractor_service_elections where organization_id=$1 and contractor_id=$2 and service_catalog_id=$3 and status='legacy_evidence_required' order by created_at limit 1`, [organizationId, contractorId, service.id])) ?? undefined;
      if (!electionKey) {
        const legacyCount = Number((await db.query<{ count: string }>(`select count(*)::text count from contractor_service_elections where organization_id=$1 and contractor_id=$2 and service_catalog_id=$3 and status='legacy_evidence_required'`, [organizationId, contractorId, service.id])).rows[0]!.count);
        const lineageSuffix = legacyElectionId ? `-reconsented-${legacyCount}` : '';
        electionKey = `${SIM}-election-${index}-${serviceKey}${lineageSuffix}`;
      }
      const consent = await ensureAncillaryConsentEvidence(db, { organizationId, contractorId, serviceId: service.id, priceVersionId: price.id, ownerId: owner.id, consentKey: electionKey, effectiveStart: '2026-01-05' });
      if (!electionId) {
        electionId = (await db.query<{ id: string }>(
          `insert into contractor_service_elections(organization_id,contractor_id,service_catalog_id,price_version_id,inclusion_key,status,affirmative_election,eligibility_status,eligibility_verified_at,effective_start,effective_end,cancelled_at,cancellation_refund_cents,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic)
           values($1,$2,$3,$4,$5,$6,true,'verified',timestamptz '2026-01-05 12:00:00+00',date '2026-01-05',case when $6='cancelled' then date '2026-06-30' else null end,case when $6='cancelled' then timestamptz '2026-06-30 12:00:00+00' else null end,case when $6='cancelled' then 1200 else 0 end,$7,$8,$9::jsonb,$10,$11,true) returning id`,
          [organizationId, contractorId, service.id, price.id, service.inclusion_key, status, consent.evidenceReferenceId, consent.termsHash, JSON.stringify(consent.termsPayload), consent.termsCanonical, electionKey]
        )).rows[0]!.id;
      }
      if (legacyElectionId) {
        // Synthetic replay repair only: dependent non-financial simulation rows move to the
        // replacement lineage, while quarantined charges are cancelled and reissued. Charge
        // election lineage itself is immutable financial history and is never re-pointed.
        await db.query(
          `update tax_compliance_filings filing
              set contractor_service_election_id=$4,updated_at=now()
             from contractor_service_elections legacy
            where legacy.organization_id=$1 and legacy.id=filing.contractor_service_election_id
              and legacy.contractor_id=$2 and legacy.service_catalog_id=$3 and legacy.status='legacy_evidence_required'
              and filing.organization_id=$1`,
          [organizationId, contractorId, service.id, electionId]
        );
        await db.query(
          `update ancillary_insurance_coverage_details coverage
              set contractor_service_election_id=$4,updated_at=now()
             from contractor_service_elections legacy
            where legacy.organization_id=$1 and legacy.id=coverage.contractor_service_election_id
              and legacy.contractor_id=$2 and legacy.service_catalog_id=$3 and legacy.status='legacy_evidence_required'
              and coverage.organization_id=$1`,
          [organizationId, contractorId, service.id, electionId]
        );
        const reissueSuffix = electionKey!.replace(`${SIM}-election-${index}-${serviceKey}`, '');
        await db.query(
          `update ancillary_service_charge_events charge
              set status='cancelled',
                  dispute_reason=coalesce(charge.dispute_reason,'Synthetic consent evidence quarantined; charge cancelled for controlled reissue'),
                  updated_at=now()
             from contractor_service_elections legacy
            where legacy.organization_id=$1 and legacy.id=charge.contractor_service_election_id
              and legacy.contractor_id=$2 and legacy.service_catalog_id=$3 and legacy.status='legacy_evidence_required'
              and charge.organization_id=$1 and charge.source_reference like $4
              and charge.status in ('pending_authorization','authorized')
              and charge.settlement_line_id is null and charge.journal_entry_id is null and charge.reversal_journal_entry_id is null`,
          [organizationId, contractorId, service.id, `${SIM}-%`]
        );
        await db.query(
          `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,period_start,period_end,quantity,unit_charge_cents,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,commercial_revenue_cents,commission_revenue_cents,referral_revenue_cents,direct_cost_cents,incremental_administration_cost_cents,tax_collected_cents,discount_credit_cents,status,contractual_basis,supporting_document_id,source_reference,synthetic)
           select charge.organization_id,$4,charge.contractor_id,charge.service_catalog_id,charge.responsible_legal_entity_id,
                  charge.invoice_number || coalesce(nullif($5,''),'-reissued'),charge.service_date,charge.period_start,charge.period_end,charge.quantity,charge.unit_charge_cents,charge.contractor_charge_cents,
                  charge.government_fee_cents,charge.premium_reimbursement_cents,charge.commercial_revenue_cents,charge.commission_revenue_cents,charge.referral_revenue_cents,
                  charge.direct_cost_cents,charge.incremental_administration_cost_cents,charge.tax_collected_cents,charge.discount_credit_cents,
                  'pending_authorization',concat_ws(' ',charge.contractual_basis,'Reissued after synthetic consent quarantine cancellation.'),charge.supporting_document_id,
                  charge.source_reference || coalesce(nullif($5,''),'-reissued'),true
             from ancillary_service_charge_events charge
             join contractor_service_elections legacy
               on legacy.organization_id=charge.organization_id
              and legacy.id=charge.contractor_service_election_id
            where legacy.organization_id=$1 and legacy.contractor_id=$2 and legacy.service_catalog_id=$3 and legacy.status='legacy_evidence_required'
              and charge.organization_id=$1 and charge.source_reference like $6
              and charge.status='cancelled'
              and charge.dispute_reason in ('Synthetic consent evidence quarantined; charge cancelled for controlled reissue','Consent reconciliation artifact lacked independent approved lineage; charge cancelled before invoicing')
              and charge.settlement_line_id is null and charge.journal_entry_id is null and charge.reversal_journal_entry_id is null
              and exists (
                select 1
                  from contractor_service_elections replacement_election
                 where replacement_election.organization_id=charge.organization_id
                   and replacement_election.id=$4
                   and replacement_election.status='active'
              )
              and not exists (
                select 1
                  from ancillary_service_charge_events replacement
                 where replacement.organization_id=charge.organization_id
                   and replacement.contractor_service_election_id=$4
                   and replacement.source_reference=charge.source_reference || coalesce(nullif($5,''),'-reissued')
              )`,
          [organizationId, contractorId, service.id, electionId, reissueSuffix, `${SIM}-%`]
        );
      }
      await db.query(`update contractor_service_elections set eligibility_status='verified',eligibility_verified_at=coalesce(eligibility_verified_at,timestamptz '2026-01-05 12:00:00+00') where organization_id=$1 and id=$2`, [organizationId, electionId]);
      ancillaryElectionIds.set(index, electionId!);
      ancillaryElectionKeys.set(index, electionKey!);
      if (index === 3) {
        await db.query(`update contractor_service_elections set status='cancelled',cancelled_at=coalesce(cancelled_at,timestamptz '2026-06-30 12:00:00+00'),cancellation_refund_cents=greatest(cancellation_refund_cents,1200),effective_end=coalesce(effective_end,date '2026-06-30') where organization_id=$1 and id=$2`, [organizationId, electionId]);
        await db.query(
          `insert into ancillary_insurance_coverage_details(organization_id,contractor_service_election_id,contractor_id,coverage_type,policy_number,premium_cents,deductible_cents,compensation_scenario_percent,compensation_classification,insurer_approval_status,effective_from,renewal_date,cancelled_at,cancellation_refund_cents,synthetic)
           values($1,$2,$3,'occupational_accident',$4,18000,10000,15,'unapproved_modeling','pending',date '2026-01-05',date '2027-01-05',timestamptz '2026-06-30 12:00:00+00',1200,true)
           on conflict(organization_id,contractor_service_election_id) do update set cancelled_at=excluded.cancelled_at,cancellation_refund_cents=excluded.cancellation_refund_cents`,
          [organizationId, electionId, contractorId, `${SIM}-OA-POLICY-3`]
        );
      }
    }

    const permitElection = ancillaryElectionIds.get(1)!;
    const permitElectionKey = ancillaryElectionKeys.get(1)!;
    const permitLineageSuffix = permitElectionKey.replace(`${SIM}-election-1-oversize_overweight_permits`, '');
    const permitChargeSource = `${SIM}-permit-charge-1${permitLineageSuffix}`;
    const permitContext = await one<{ contractor_id: string; service_catalog_id: string; responsible_legal_entity_id: string }>(db, `select contractor_id,service_catalog_id,(select responsible_legal_entity_id from ancillary_service_catalog c where c.id=e.service_catalog_id and c.organization_id=e.organization_id) responsible_legal_entity_id from contractor_service_elections e where organization_id=$1 and id=$2`, [organizationId, permitElection]);
    const existingPermitCharge = await existingId(db, `select id from ancillary_service_charge_events where organization_id=$1 and contractor_service_election_id=$2 and source_reference like $3`, [organizationId, permitElection, `${SIM}-permit-charge-1%`]);
    if (!existingPermitCharge) {
      await db.query(
        `insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,quantity,unit_charge_cents,contractor_charge_cents,government_fee_cents,commercial_revenue_cents,direct_cost_cents,incremental_administration_cost_cents,status,contractual_basis,source_reference,synthetic)
         values($1,$2,$3,$4,$5,$6,date '2026-02-10',1,3000,3000,0,2000,1000,0,'pending_authorization','Synthetic permit election pending legal activation',$7,true)
         on conflict do nothing`,
        [organizationId, permitElection, permitContext.contractor_id, permitContext.service_catalog_id, permitContext.responsible_legal_entity_id, `${SIM}-PERMIT-INV-1${permitLineageSuffix}`, permitChargeSource]
      );
    }

    const filingRows = [
      [1, 'form_2290_filing', 'USDOT', 'form_2290', 2026, null, '2026-07-01', '2026-08-31', 'annual'],
      [2, 'ifta_administration', 'IFTA', 'ifta', 2026, 1, '2026-01-01', '2026-04-30', 'quarterly'],
      [3, null, 'NY', 'ny_hut', 2026, 1, '2026-01-01', '2026-04-30', 'quarterly'],
      [4, 'oversize_overweight_permits', 'IL', 'oversize_permit', null, null, '2026-02-10', '2026-02-10', 'per_transaction'],
      [5, null, 'OR', 'oregon_weight_mile', 2026, 1, '2026-01-01', '2026-04-30', 'quarterly']
    ] as const;
    for (const [index, serviceKey, jurisdiction, programType, year, quarter, periodStart, dueDate, frequency] of filingRows) {
      const contractorId = String(summaryByIndex.get(index)!.contractorId);
      const serviceId = serviceKey ? (await one<{ id: string; responsible_legal_entity_id: string }>(db, `select id,responsible_legal_entity_id from ancillary_service_catalog where organization_id=$1 and service_key=$2`, [organizationId, serviceKey])).id : null;
      const responsibleEntity = serviceId ? (await one<{ responsible_legal_entity_id: string }>(db, `select responsible_legal_entity_id from ancillary_service_catalog where organization_id=$1 and id=$2`, [organizationId, serviceId])).responsible_legal_entity_id : truckProvider.id;
      await db.query(
        `insert into tax_compliance_filings(organization_id,contractor_id,contractor_service_election_id,service_catalog_id,responsible_legal_entity_id,jurisdiction_code,program_type,period_year,period_quarter,period_start,period_end,filing_frequency,due_date,miles,tax_liability_cents,government_payment_cents,administration_fee_cents,applies_to_operations,contractor_allocation_permitted,allocation_legal_review_status,status,reconciliation_notes,synthetic)
         values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::date,$11::date,$12,$13::date,2500,0,0,case when $7='oversize_permit' then 1000 else 500 end,true,false,'pending','filed','Synthetic filing/permit transaction evidence only; no real filing or payment occurred',true)
         on conflict do nothing`,
        [organizationId, contractorId, ancillaryElectionIds.get(index) ?? null, serviceId, responsibleEntity, jurisdiction, programType, year, quarter, periodStart, periodStart, frequency, dueDate]
      );
    }

    const indianaInputs = {
      indiana_relocation_scenario_enabled: 0,
      indiana_liability_insurance_savings_percent: 0,
      indiana_physical_damage_savings_percent: 0,
      indiana_other_operating_savings_monthly: 0,
      indiana_relocation_one_time_cost: 0,
      indiana_contractor_premium_savings_annual: 0,
      indiana_registration_licensing_expense_annual: 0,
      indiana_recurring_operating_cost_increase_annual: 0,
      indiana_authorized_insurance_compensation_change_annual: 0
    };
    const indianaHash = crypto.createHash('sha256').update(JSON.stringify({ indianaInputs, simulation: SIM })).digest('hex');
    const indianaScenario = await existingId(db, `select id from financial_scenarios where organization_id=$1 and name=$2 and version=1`, [organizationId, `${SIM} Indiana relocation sensitivity (not used)`]);
    if (!indianaScenario) {
      const inserted = await db.query<{ id: string }>(
        `insert into financial_scenarios(organization_id,name,version,scenario_type,inputs,fleet_counts,scenario_hash,created_by) values($1,$2,1,'custom',$3,$4,$5,$6) returning id`,
        [organizationId, `${SIM} Indiana relocation sensitivity (not used)`, JSON.stringify(indianaInputs), JSON.stringify({ contractor_owned: 1, standard_rental: 2, newer_rental: 1, all_inclusive: 1 }), indianaHash, owner.id]
      );
      await db.query(`insert into financial_scenario_events(organization_id,financial_scenario_id,actor_user_id,event_type,event_payload) values($1,$2,$3,'saved',$4)`, [organizationId, inserted.rows[0]!.id, owner.id, JSON.stringify({ simulation: SIM, syntheticOnly: true })]);
    }

    await ensureTitleOutcome(1, addWeeks(START, specs[0]!.termWeeks));
    await ensureTitleOutcome(2, addWeeks(START, 21));
    await ensureTitleOutcome(5, addWeeks(START, specs[4]!.termWeeks));
    await db.query(`update contractors set status='completed' where organization_id=$1 and legal_name in ('Synthetic Contractor 1 LLC','Synthetic Contractor 2 LLC')`, [organizationId]);
    await db.query(`update contractors set status='post_title_retention' where organization_id=$1 and legal_name='Synthetic Contractor 5 LLC'`, [organizationId]);
    const contractor5 = String(summaryByIndex.get(5)!.contractorId);
    await ensureLifecycleEvent(db, organizationId, contractor5, owner.id, 'post_title_retention_6m_verified', addWeeks(START, specs[4]!.termWeeks + 26), { stillOperating: true, syntheticOnly: true });
    await ensureLifecycleEvent(db, organizationId, contractor5, owner.id, 'post_title_retention_12m_verified', addWeeks(START, specs[4]!.termWeeks + 52), { stillOperating: true, syntheticOnly: true });

    const contractor3 = String(summaryByIndex.get(3)!.contractorId);
    const schedule3 = String(summaryByIndex.get(3)!.purchaseScheduleId);
    await db.query(`update contractors set status='terminated' where organization_id=$1 and id=$2`, [organizationId, contractor3]);
    await db.query(`update purchase_schedules set status='terminated',title_transfer_status='not_in_process',contract_outcome_type='voluntary_exit',outcome_recorded_at=date '2026-07-06' where organization_id=$1 and id=$2`, [organizationId, schedule3]);
    const delinquencyExists = await existingId(db, `select id from equipment_financing_delinquency_events where organization_id=$1 and purchase_schedule_id=$2 and event_type='default' and event_date=date '2026-07-06'`, [organizationId, schedule3]);
    if (!delinquencyExists) {
      await db.query(
        `insert into equipment_financing_delinquency_events(organization_id,purchase_schedule_id,event_type,event_date,amount_due_cents,days_past_due,cure_deadline,status,notes,synthetic)
         values($1,$2,'default',date '2026-07-06',75000,30,date '2026-07-20','defaulted','Synthetic early-exit default workflow; lawful cure/repossession rights require counsel approval',true)`,
        [organizationId, schedule3]
      );
    }
    const recoveryExists = await existingId(db, `select id from equipment_repossession_recovery_events where organization_id=$1 and purchase_schedule_id=$2 and event_type='legal_review' and event_date=date '2026-07-07'`, [organizationId, schedule3]);
    if (!recoveryExists) {
      await db.query(
        `insert into equipment_repossession_recovery_events(organization_id,purchase_schedule_id,equipment_acquisition_record_id,event_type,event_date,cost_cents,recovery_value_cents,outstanding_balance_cents,status,legal_review_status,notes,synthetic)
         select $1,ps.id,ps.equipment_acquisition_record_id,'legal_review',date '2026-07-07',0,0,ps.agreed_equipment_value_cents-coalesce((select sum(principal_cents) from purchase_payment_events where purchase_schedule_id=ps.id and organization_id=ps.organization_id),0),'open','counsel_review_required','Synthetic lawful-recovery review placeholder; no repossession action approved or executed',true
           from purchase_schedules ps where ps.organization_id=$1 and ps.id=$2`,
        [organizationId, schedule3]
      );
    }
    const eclExists = await existingId(db, `select id from equipment_credit_loss_assessments where organization_id=$1 and purchase_schedule_id=$2 and assessment_date=date '2026-07-06'`, [organizationId, schedule3]);
    if (!eclExists) {
      await db.query(
        `insert into equipment_credit_loss_assessments(organization_id,purchase_schedule_id,assessment_date,outstanding_principal_cents,expected_credit_loss_cents,probability_of_default_percent,loss_given_default_percent,methodology,accounting_approval_status,synthetic)
         select $1,ps.id,date '2026-07-06',greatest(0,ps.agreed_equipment_value_cents-coalesce((select sum(principal_cents) from purchase_payment_events where purchase_schedule_id=ps.id and organization_id=ps.organization_id),0)),150000,100,25,'Synthetic lifecycle conservative default assessment; accounting approval required before operational reporting','accounting_review_required',true
           from purchase_schedules ps where ps.organization_id=$1 and ps.id=$2`,
        [organizationId, schedule3]
      );
    }
    await ensureLifecycleEvent(db, organizationId, contractor3, owner.id, 'early_termination_processed', '2026-07-06', { reason: 'synthetic voluntary early termination', finalAccountingRequired: true });

    const contractor4 = String(summaryByIndex.get(4)!.contractorId);
    const tractor4 = String(summaryByIndex.get(4)!.tractorId);
    const originalAssignment = await one<{ id: string }>(db, `select id from equipment_assignments where organization_id=$1 and equipment_unit_id=$2 and contractor_id=$3 order by assigned_at,id limit 1`, [organizationId, tractor4, contractor4]);
    await db.query(`update equipment_assignments set status='ended',ended_at=$4::timestamptz where organization_id=$1 and equipment_unit_id=$2 and contractor_id=$3 and status in ('active','pending')`, [organizationId, tractor4, contractor4, isoTime('2026-03-01')]);
    await db.query(`update equipment_units set status='available',updated_at=now() where organization_id=$1 and id=$2`, [organizationId, tractor4]);
    const replacementTractorId = (await db.query<{ id: string }>(
      `insert into equipment_units(organization_id,owner_legal_entity_id,unit_type,unit_number,vin,model_year,make,model,status,condition_status,title_status,synthetic)
       values($1,$2,'tractor','TR-SYN-SUB-4','SYNTRACTORSUB0004',2022,'Synthetic Motors','Replacement Day Cab','assigned','serviceable','held_by_lessor',true)
       on conflict(organization_id,unit_number) do update set status='assigned' returning id`,
      [organizationId, equipmentEntity.id]
    )).rows[0]!.id;
    const replacementAssignmentExists = await existingId(db, `select id from equipment_assignments where organization_id=$1 and equipment_unit_id=$2 and contractor_id=$3 and status in ('pending','active')`, [organizationId, replacementTractorId, contractor4]);
    if (!replacementAssignmentExists) {
      await db.query(
        `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,assigned_at,substitution_of_id,assignment_reason)
         values($1,$2,$3,'active',$4::timestamptz,$5,$6)`,
        [organizationId, replacementTractorId, contractor4, isoTime('2026-03-01'), originalAssignment.id, `${SIM} authorized equipment substitution after maintenance downtime`]
      );
    }
    for (const [equipmentId, eventType, date, cost] of [
      [tractor4, 'maintenance', '2026-02-28', 18500],
      [replacementTractorId, 'lease', '2026-03-01', null]
    ] as const) {
      const exists = await existingId(db, `select id from equipment_history_events where organization_id=$1 and equipment_unit_id=$2 and event_type=$3 and occurred_at=$4::timestamptz`, [organizationId, equipmentId, eventType, isoTime(date)]);
      if (!exists) {
        await db.query(
          `insert into equipment_history_events(organization_id,equipment_unit_id,contractor_id,actor_user_id,event_type,occurred_at,cost_cents,payload,notes,synthetic)
           values($1,$2,$3,$4,$5,$6::timestamptz,$7,$8::jsonb,$9,true)`,
          [organizationId, equipmentId, contractor4, owner.id, eventType, isoTime(date), cost, JSON.stringify({ simulation: SIM, substitution: true }), eventType === 'maintenance' ? 'Synthetic downtime triggering authorized substitution' : 'Synthetic substitution assignment']
        );
      }
    }
    await ensureLifecycleEvent(db, organizationId, contractor4, owner.id, 'equipment_substitution_completed', '2026-03-01', { originalEquipment: 'TR-SYN-4', replacementEquipment: 'TR-SYN-SUB-4' });

    const originalSchedule4 = String(summaryByIndex.get(4)!.purchaseScheduleId);
    const contract4 = String(summaryByIndex.get(4)!.contractId);
    await db.query(`update purchase_schedules set contract_outcome_type='refinancing',outcome_recorded_at=date '2026-03-01' where organization_id=$1 and id=$2`, [organizationId, originalSchedule4]);
    const replacementScheduleExists = await existingId(db, `select id from purchase_schedules where organization_id=$1 and contract_instance_id=$2 and equipment_unit_id=$3`, [organizationId, contract4, replacementTractorId]);
    if (!replacementScheduleExists) {
      await db.query(
        `insert into purchase_schedules(organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,initial_payment_cents,weekly_payment_cents,term_weeks,deferred_payment_weeks,financing_charge_cents,purchase_option_cents,residual_obligation_cents,prepayment_penalty_cents,status,transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,title_transfer_status,original_purchase_schedule_id,synthetic)
         select organization_id,contract_instance_id,$3,agreed_equipment_value_cents,initial_payment_cents,weekly_payment_cents,term_weeks,deferred_payment_weeks,financing_charge_cents,purchase_option_cents,residual_obligation_cents,prepayment_penalty_cents,'active',transaction_structure,legal_characterization_status,contractual_maturity_date,projected_ownership_date,title_transfer_status,id,true
         from purchase_schedules where organization_id=$1 and id=$2`,
        [organizationId, originalSchedule4, replacementTractorId]
      );
    }

    const negativeSettlement = await existingId(db, `select id from settlement_statements where organization_id=$1 and contractor_id=$2 and net_settlement_cents<0 and source_reference like $3`, [organizationId, contractor4, `${SIM}-settlement-4-week-6%`]);
    const disputeDocId = negativeSettlement ? await ensureDocument(db, {
      organizationId,
      contractorId: contractor4,
      ownerType: 'settlement',
      ownerId: negativeSettlement,
      filename: `${SIM}-negative-settlement-resolution-4.txt`,
      text: 'Synthetic negative settlement review and resolution evidence. No punitive automatic action was taken.',
      immutableGenerated: true,
      uploadedBy: owner.id
    }) : null;
    if (disputeDocId) documentIds.push(disputeDocId);
    const disputeExists = await existingId(db, `select id from contractor_disputes where organization_id=$1 and contractor_id=$2 and subject=$3`, [organizationId, contractor4, `${SIM} negative settlement review`]);
    if (!disputeExists && negativeSettlement) {
      await db.query(
        `insert into contractor_disputes(organization_id,contractor_id,category,subject,description,status,priority,confidential,assigned_to,resolution_summary,resolution_document_id,created_at,updated_at,resolved_at)
         values($1,$2,'settlement',$3,'Synthetic contractor dispute concerning negative settlement calculation and supporting deductions.','resolved','high',true,$4,'Review confirmed documented inputs; receivable tracked without automatic punitive action.',$5,$6::timestamptz,$7::timestamptz,$7::timestamptz)`,
        [organizationId, contractor4, `${SIM} negative settlement review`, owner.id, disputeDocId, isoTime('2026-02-18'), isoTime('2026-02-23')]
      );
    }
    await ensureLifecycleEvent(db, organizationId, contractor4, owner.id, 'settlement_dispute_resolved', '2026-02-23', { settlementId: negativeSettlement, automaticPunitiveAction: false });

    const reserve4 = (await one<{ id: string }>(db, `select id from escrow_accounts where organization_id=$1 and contractor_id=$2 and account_type='maintenance_reserve'`, [organizationId, contractor4])).id;
    const partialRefundDocId = await ensureDocument(db, {
      organizationId,
      contractorId: contractor4,
      ownerType: 'escrow',
      ownerId: reserve4,
      filename: `${SIM}-partial-escrow-refund-4.txt`,
      text: 'Synthetic partial escrow refund evidence. This intentionally remains incomplete and overdue for KPI control testing.',
      immutableGenerated: true,
      uploadedBy: owner.id
    });
    documentIds.push(partialRefundDocId);
    const partialRefundSource = `${SIM}-partial-refund-4`;
    if (!(await existingId(db, `select id from escrow_transactions where organization_id=$1 and source_reference=$2`, [organizationId, partialRefundSource]))) {
      const seq = Number((await one<{ next: string }>(db, `select coalesce(max(sequence_number),0)+1 next from escrow_transactions where organization_id=$1 and escrow_account_id=$2`, [organizationId, reserve4])).next);
      await db.query(
        `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,supporting_document_id,authorized_by,approved_by,source_reference,synthetic)
         values($1,$2,date '2026-04-05',$3,'refund',5000,-5000,0,'Synthetic partial escrow refund; account intentionally remains open',$4,$5,$6,$7,true)`,
        [organizationId, reserve4, seq, partialRefundDocId, controller.id, owner.id, partialRefundSource]
      );
      journalEntryIds.push(await postJournal(db, {
        organizationId,
        legalEntityId: truckProvider.id,
        date: '2026-04-05',
        sourceType: 'escrow_refund',
        sourceReference: `${partialRefundSource}-journal`,
        memo: 'Synthetic partial escrow refund; not final completion',
        preparedBy: accountingPreparer.id,
        approvedBy: controller.id,
        postedBy: poster.id,
        lines: [
          { accountCode: '2120', contractorId: contractor4, debitCents: 5000, memo: 'Reduce contractor-owned reserve principal liability' },
          { accountCode: '1000', contractorId: contractor4, creditCents: 5000, memo: 'Synthetic partial refund cash evidence only' }
        ]
      }));
    }
    await db.query(`update escrow_accounts set status='closing',termination_date=date '2026-04-01',internal_refund_due_date=date '2026-04-10',legal_refund_due_date=date '2026-04-16',refund_status='pending',final_accounting_document_id=$3 where organization_id=$1 and id=$2`, [organizationId, reserve4, partialRefundDocId]);

    const maintenanceAccount4 = (await one<{ id: string }>(db, `select id from escrow_accounts where organization_id=$1 and contractor_id=$2 and account_type='maintenance_reserve'`, [organizationId, contractor4])).id;
    const maintenanceDocId = await ensureDocument(db, {
      organizationId,
      contractorId: contractor4,
      ownerType: 'other',
      ownerId: tractor4,
      filename: `${SIM}-maintenance-invoice-4.txt`,
      text: 'Synthetic maintenance invoice supporting authorized reserve disbursement. No real vendor payment occurred.',
      immutableGenerated: true,
      uploadedBy: owner.id
    });
    documentIds.push(maintenanceDocId);
    const maintenanceSource = `${SIM}-maintenance-disbursement-4`;
    if (!(await existingId(db, `select id from escrow_transactions where organization_id=$1 and source_reference=$2`, [organizationId, maintenanceSource]))) {
      const seq = Number((await one<{ next: string }>(db, `select coalesce(max(sequence_number),0)+1 next from escrow_transactions where organization_id=$1 and escrow_account_id=$2`, [organizationId, maintenanceAccount4])).next);
      const transactionId = (await db.query<{ id: string }>(
        `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,supporting_document_id,authorized_by,approved_by,source_reference,synthetic)
         values($1,$2,date '2026-03-15',$3,'maintenance_disbursement',15000,-15000,0,'Synthetic authorized maintenance reserve disbursement',$4,$5,$6,$7,true) returning id`,
        [organizationId, maintenanceAccount4, seq, maintenanceDocId, controller.id, owner.id, maintenanceSource]
      )).rows[0]!.id;
      journalEntryIds.push(await postJournal(db, {
        organizationId,
        legalEntityId: truckProvider.id,
        date: '2026-03-15',
        sourceType: 'maintenance_reserve_disbursement',
        sourceReference: `${maintenanceSource}-journal`,
        memo: 'Synthetic maintenance reserve disbursement; no real payment',
        preparedBy: accountingPreparer.id,
        approvedBy: controller.id,
        postedBy: poster.id,
        lines: [
          { accountCode: '2120', contractorId: contractor4, debitCents: 15000, memo: 'Reduce contractor-owned maintenance reserve liability' },
          { accountCode: '1000', contractorId: contractor4, creditCents: 15000, memo: 'Synthetic cash disbursement evidence only' }
        ]
      }));
      await ensureLifecycleEvent(db, organizationId, contractor4, owner.id, 'maintenance_expense_authorized', '2026-03-15', { escrowTransactionId: transactionId, amountCents: 15000 });
    }

    async function ensureTreasuryRate(auctionDate: string) {
      const sourceId = `SIM-TREASURY-${auctionDate}`;
      return (await db.query<{ id: string }>(
        `insert into treasury_rate_records(organization_id,auction_date,security_term,yield_percent,source_record_identifier,source_url,retrieval_date,synthetic)
         values($1,$2::date,'13-week Treasury bill',$3,$4,'https://home.treasury.gov/resource-center/data-chart-center/interest-rates',current_date,true)
         on conflict(organization_id,source_record_identifier) do update set yield_percent=excluded.yield_percent returning id`,
        [organizationId, auctionDate, RATE, sourceId]
      )).rows[0]!.id;
    }

    const quarterStarts = ['2026-01-01', '2026-04-01', '2026-07-01', '2026-10-01', '2027-01-01', '2027-04-01', '2027-07-01', '2027-10-01', '2028-01-01', '2028-04-01'];
    for (const plan of escrowPlans) {
      for (let quarterIndex = 0; quarterIndex < quarterStarts.length - 1; quarterIndex += 1) {
        const periodStart = quarterStarts[quarterIndex]!;
        if (periodStart >= plan.endDate) continue;
        const nextQuarter = quarterStarts[quarterIndex + 1]!;
        const periodEnd = nextQuarter < plan.endDate ? nextQuarter : plan.endDate;
        if (periodEnd <= periodStart) continue;
        const existingPeriod = await existingId(db, `select id from escrow_interest_periods where organization_id=$1 and escrow_account_id=$2 and period_start=$3::date and period_end=$4::date`, [organizationId, plan.reserveAccountId, periodStart, periodEnd]);
        if (existingPeriod) continue;
        const overlappingPeriod = await existingId(db, `select id from escrow_interest_periods where organization_id=$1 and escrow_account_id=$2 and period_range && daterange($3::date,$4::date,'[)') limit 1`, [organizationId, plan.reserveAccountId, periodStart, periodEnd]);
        if (overlappingPeriod) {
          skippedInterestPeriods.push({ contractorIndex: plan.spec.index, periodStart, periodEnd, reason: 'pre-existing escrow interest period in synthetic database' });
          continue;
        }
        const transactions = await db.query<{ transaction_date: string; principal_effect_cents: string }>(
          `select transaction_date::text,principal_effect_cents::text from escrow_transactions where organization_id=$1 and escrow_account_id=$2 and transaction_date<$3::date order by transaction_date,sequence_number`,
          [organizationId, plan.reserveAccountId, periodEnd]
        );
        const daily = calculateDailyPrincipalBalances(transactions.rows, periodStart, periodEnd);
        const interest = calculateExactSimpleInterestCents(daily, RATE);
        const treasuryRecordId = await ensureTreasuryRate(addDaysIso(periodStart, -7));
        const interestPeriodId = (await db.query<{ id: string }>(
          `insert into escrow_interest_periods(organization_id,escrow_account_id,period_start,period_end,treasury_rate_record_id,treasury_rate_percent,applicable_rate_percent,day_count_convention,interest_convention,methodology_status,interest_cents,principal_day_cents,calculation_evidence,verified_by,verified_at)
           values($1,$2,$3::date,$4::date,$5,$6,$6,'actual/actual leap-year aware, end-exclusive','simple','provisional',$7,$8,$9::jsonb,$10,now()) returning id`,
          [organizationId, plan.reserveAccountId, periodStart, periodEnd, treasuryRecordId, RATE, interest.interestCents.toString(), interest.principalDayCents.toString(), JSON.stringify({ simulation: SIM, roundingRule: interest.roundingRule, dailyRows: daily.length, syntheticOnly: true }), owner.id]
        )).rows[0]!.id;
        if (interest.interestCents > 0n) {
          const sourceReference = `${SIM}-interest-${plan.spec.index}-${periodStart}-${periodEnd}`;
          const seq = Number((await one<{ next: string }>(db, `select coalesce(max(sequence_number),0)+1 next from escrow_transactions where organization_id=$1 and escrow_account_id=$2`, [organizationId, plan.reserveAccountId])).next);
          const amount = Number(interest.interestCents);
          const transactionId = (await db.query<{ id: string }>(
            `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,authorized_by,approved_by,source_reference,synthetic)
             values($1,$2,$3::date,$4,'interest_accrual',$5,0,$5,'Synthetic exact daily-principal Treasury-based interest accrual',$6,$7,$8,true) returning id`,
            [organizationId, plan.reserveAccountId, periodEnd, seq, amount, controller.id, owner.id, sourceReference]
          )).rows[0]!.id;
          await db.query(`insert into escrow_interest_postings(organization_id,escrow_interest_period_id,escrow_transaction_id,posting_type,amount_cents) values($1,$2,$3,'accrual',$4) on conflict do nothing`, [organizationId, interestPeriodId, transactionId, amount]);
          journalEntryIds.push(await postJournal(db, {
            organizationId,
            legalEntityId: truckProvider.id,
            date: periodEnd,
            sourceType: 'escrow_interest_accrual',
            sourceReference: `${sourceReference}-journal`,
            memo: 'Synthetic escrow interest accrual using exact daily principal',
            preparedBy: accountingPreparer.id,
            approvedBy: controller.id,
            postedBy: poster.id,
            lines: [
              { accountCode: '6000', debitCents: amount, memo: 'Synthetic escrow interest expense' },
              { accountCode: '2110', contractorId: plan.contractorId, creditCents: amount, memo: 'Contractor-owned escrow interest payable' }
            ]
          }));
        }
      }
    }

    const reserve3 = (await one<{ id: string }>(db, `select id from escrow_accounts where organization_id=$1 and contractor_id=$2 and account_type='maintenance_reserve'`, [organizationId, contractor3])).id;
    const finalAccountingDocId = await ensureDocument(db, {
      organizationId,
      contractorId: contractor3,
      ownerType: 'escrow',
      ownerId: reserve3,
      filename: `${SIM}-final-escrow-accounting-3.txt`,
      text: 'Synthetic final escrow accounting and refund evidence. No real escrow funds moved.',
      immutableGenerated: true,
      uploadedBy: owner.id
    });
    documentIds.push(finalAccountingDocId);
    const refundSource = `${SIM}-final-refund-3`;
    if (!(await existingId(db, `select id from escrow_transactions where organization_id=$1 and source_reference=$2`, [organizationId, refundSource]))) {
      const balances = await one<{ principal: string; interest: string }>(db, `select coalesce(sum(principal_effect_cents),0)::text principal,coalesce(sum(interest_effect_cents),0)::text interest from escrow_transactions where organization_id=$1 and escrow_account_id=$2`, [organizationId, reserve3]);
      let seq = Number((await one<{ next: string }>(db, `select coalesce(max(sequence_number),0)+1 next from escrow_transactions where organization_id=$1 and escrow_account_id=$2`, [organizationId, reserve3])).next);
      const interestBalance = Number(balances.interest);
      if (interestBalance > 0) {
        await db.query(
          `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,approved_by,source_reference,synthetic)
           values($1,$2,date '2026-07-15',$3,'interest_payment',$4,0,$5,'Synthetic final interest payment before principal refund',$6,$7,true)`,
          [organizationId, reserve3, seq, interestBalance, -interestBalance, owner.id, `${refundSource}-interest-payment`]
        );
        journalEntryIds.push(await postJournal(db, {
          organizationId,
          legalEntityId: truckProvider.id,
          date: '2026-07-15',
          sourceType: 'escrow_interest_payment',
          sourceReference: `${refundSource}-interest-journal`,
          memo: 'Synthetic final escrow interest payment; no real funds moved',
          preparedBy: accountingPreparer.id,
          approvedBy: controller.id,
          postedBy: poster.id,
          lines: [
            { accountCode: '2110', contractorId: contractor3, debitCents: interestBalance, memo: 'Reduce contractor-owned interest payable' },
            { accountCode: '1000', contractorId: contractor3, creditCents: interestBalance, memo: 'Synthetic interest cash payment evidence only' }
          ]
        }));
        seq += 1;
      }
      const principalBalance = Number(balances.principal);
      if (principalBalance <= 0) throw new Error('termination refund simulation requires positive principal balance');
      await db.query(
        `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,supporting_document_id,authorized_by,approved_by,source_reference,synthetic)
         values($1,$2,date '2026-07-15',$3,'refund',$4,$5,0,'Synthetic final escrow principal refund within 15 days',$6,$7,$8,$9,true)`,
        [organizationId, reserve3, seq, principalBalance, -principalBalance, finalAccountingDocId, controller.id, owner.id, refundSource]
      );
      journalEntryIds.push(await postJournal(db, {
        organizationId,
        legalEntityId: truckProvider.id,
        date: '2026-07-15',
        sourceType: 'escrow_refund',
        sourceReference: `${refundSource}-journal`,
        memo: 'Synthetic final escrow principal refund; no real funds moved',
        preparedBy: accountingPreparer.id,
        approvedBy: controller.id,
        postedBy: poster.id,
        lines: [
          { accountCode: '2120', contractorId: contractor3, debitCents: principalBalance, memo: 'Reduce contractor-owned reserve principal liability' },
          { accountCode: '1000', contractorId: contractor3, creditCents: principalBalance, memo: 'Synthetic refund cash evidence only' }
        ]
      }));
      await db.query(
        `update escrow_accounts set status='closing',termination_date=date '2026-07-06',internal_refund_due_date=date '2026-07-13',legal_refund_due_date=date '2026-07-21',refund_status='pending',final_accounting_document_id=$3 where organization_id=$1 and id=$2`,
        [organizationId, reserve3, finalAccountingDocId]
      );
      await db.query(
        `update escrow_accounts set status='closed',closed_at=now(),refund_status='paid' where organization_id=$1 and id=$2`,
        [organizationId, reserve3]
      );
      await ensureLifecycleEvent(db, organizationId, contractor3, owner.id, 'final_escrow_refund_completed', '2026-07-15', { principalCents: principalBalance, interestCents: interestBalance, refundWithinDays: 9 });
    }

    for (const [code, contractorId, trigger, closedDate] of [
      ['negative_settlement', contractor4, `${SIM} negative settlement review workflow`, '2026-02-23'],
      ['equipment_assignment', contractor4, `${SIM} equipment substitution workflow`, '2026-03-01'],
      ['early_payoff', String(summaryByIndex.get(2)!.contractorId), `${SIM} zero-penalty early payoff workflow`, '2027-06-01'],
      ['escrow_refund', contractor3, `${SIM} final escrow accounting workflow`, '2026-07-15'],
      ['lease_completion', String(summaryByIndex.get(1)!.contractorId), `${SIM} scheduled completion workflow`, '2027-07-12']
    ] as const) {
      const definition = await one<{ id: string }>(db, `select id from workflow_definitions where organization_id=$1 and code=$2`, [organizationId, code]);
      const exists = await existingId(db, `select id from workflow_instances where organization_id=$1 and workflow_definition_id=$2 and contractor_id=$3 and trigger_description=$4`, [organizationId, definition.id, contractorId, trigger]);
      if (!exists) {
        await db.query(
          `insert into workflow_instances(organization_id,workflow_definition_id,owner_user_id,contractor_id,status,deadline_at,closed_at,trigger_description,evidence_document_id,approved_by_user_id,approved_at)
           values($1,$2,$3,$4,'completed',$5::timestamptz,$5::timestamptz,$6,$7,$8,$5::timestamptz)`,
          [organizationId, definition.id, owner.id, contractorId, isoTime(closedDate), trigger, documentIds[0] ?? null, owner.id]
        );
      }
    }

    const equipmentPortfolioSnapshot = await ensureEquipmentFinancingPortfolioSnapshot(db, { organizationId });
    const datatruckImport = await ensureSyntheticDatatruckImportLifecycle(db, { organizationId, ownerId: owner.id });

    const kpis = await computeAndStoreKpis(db, organizationId, owner.id, '2026-01-01', '2029-01-31', 'selected_date_range', null);
    const ownershipControl = await existingId(db, `select id from governance_controls where organization_id=$1 and control_type='ownership_outcome_tracking' limit 1`, [organizationId]);
    if (ownershipControl) {
      const exists = await existingId(db, `select id from governance_control_events where organization_id=$1 and governance_control_id=$2 and event_type='synthetic_lifecycle_review'`, [organizationId, ownershipControl]);
      if (!exists) {
        await db.query(
          `insert into governance_control_events(organization_id,governance_control_id,actor_user_id,event_type,payload)
           values($1,$2,$3,'synthetic_lifecycle_review',$4::jsonb)`,
          [organizationId, ownershipControl, owner.id, JSON.stringify({ simulation: SIM, reviewedAt: '2029-01-31', outcomes: specs.map((spec) => spec.outcome), syntheticOnly: true })]
        );
      }
    }

    const counts = async (sql: string, params: unknown[] = []) => Number((await one<{ count: string }>(db, sql, params)).count);
    const sum = async (sql: string, params: unknown[] = []) => Number((await one<{ total: string | null }>(db, sql, params)).total ?? 0);

    const journalImbalanceCount = await counts(
      `select count(*)::text count from (
         select je.id from journal_entries je
         join journal_lines jl on jl.journal_entry_id=je.id and jl.organization_id=je.organization_id
         where je.organization_id=$1 and je.status='posted'
         group by je.id having coalesce(sum(jl.debit_cents),0)<>coalesce(sum(jl.credit_cents),0)
       ) x`,
      [organizationId]
    );
    const simulationJournalImbalanceCount = await counts(
      `select count(*)::text count from (
         select je.id from journal_entries je
         join posting_batches pb on pb.id=je.posting_batch_id and pb.organization_id=je.organization_id
         join journal_lines jl on jl.journal_entry_id=je.id and jl.organization_id=je.organization_id
         where je.organization_id=$1 and je.status='posted' and (pb.source_reference like $2 or pb.source_reference like $3)
         group by je.id having coalesce(sum(jl.debit_cents),0)<>coalesce(sum(jl.credit_cents),0)
       ) x`,
      [organizationId, `%${SIM}%`, `settlement-%`]
    );
    const settlementMismatchCount = await counts(
      `select count(*)::text count from settlement_statements ss
        where ss.organization_id=$1 and ss.source_reference like $2
          and (
            ss.contractor_compensation_cents is null or ss.total_deductions_cents is null or ss.net_settlement_cents is null
            or ss.net_settlement_cents <> ss.contractor_compensation_cents - ss.total_deductions_cents
          )`,
      [organizationId, `${SIM}-settlement-%`]
    );
    const freightMismatchCount = await counts(
      `select count(*)::text count from settlement_statements ss
        where ss.organization_id=$1 and ss.source_reference like $2
          and (ss.source_linehaul_control_cents<>ss.gross_linehaul_cents or ss.source_accessorial_control_cents<>ss.accessorial_pass_through_cents)`,
      [organizationId, `${SIM}-settlement-%`]
    );
    const reserveMismatchCount = await counts(
      `select count(*)::text count from (
         select sl.id from settlement_lines sl
         join settlement_statements ss on ss.id=sl.settlement_statement_id and ss.organization_id=sl.organization_id
         left join escrow_transactions et on et.settlement_line_id=sl.id and et.organization_id=sl.organization_id
         where sl.organization_id=$1 and ss.source_reference like $2 and sl.line_type in ('maintenance_reserve_contribution','tire_reserve_contribution')
         group by sl.id,sl.amount_cents having coalesce(sum(et.amount_cents),0) <> -sl.amount_cents
       ) x`,
      [organizationId, `${SIM}-settlement-%`]
    );
    const paymentMismatchCount = await counts(
      `select count(*)::text count from purchase_schedule_installments psi
        join purchase_schedules ps on ps.id=psi.purchase_schedule_id and ps.organization_id=psi.organization_id
        join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id
        where psi.organization_id=$1 and ci.input_hash like $2 and psi.scheduled_amount_cents <> psi.principal_cents + psi.financing_charge_cents + psi.fee_cents`,
      [organizationId, `${SIM}-contract-%`]
    );
    const documentHashMismatchCount = await (async () => {
      const docs = await db.query<{ id: string; storage_key: string; sha256: string }>(
        `select id,storage_key,sha256 from document_objects where organization_id=$1 and original_filename like $2`,
        [organizationId, `${SIM}-%`]
      );
      let mismatches = 0;
      for (const doc of docs.rows) {
        const bytes = await readDocumentBytes(doc.storage_key);
        if (crypto.createHash('sha256').update(bytes).digest('hex') !== doc.sha256) mismatches += 1;
      }
      return mismatches;
    })();

    const refund = await db.query<{ transaction_date: string; termination_date: string }>(
      `select t.transaction_date::text,a.termination_date::text from escrow_transactions t join escrow_accounts a on a.id=t.escrow_account_id and a.organization_id=t.organization_id
        where t.organization_id=$1 and t.source_reference=$2`,
      [organizationId, refundSource]
    );
    const refundCycleDays = refund.rows[0] ? Math.round((Date.parse(String(refund.rows[0].transaction_date).slice(0, 10)) - Date.parse(String(refund.rows[0].termination_date).slice(0, 10))) / 86400000) : null;

    const persistedJournalEntries = await db.query<{ id: string }>(
      `select distinct je.id
         from journal_entries je
         join posting_batches pb on pb.id=je.posting_batch_id and pb.organization_id=je.organization_id
        where je.organization_id=$1
          and je.status='posted'
          and (
            pb.source_reference like $2
            or exists(
              select 1 from settlement_statements ss
               where ss.organization_id=je.organization_id
                 and ss.journal_entry_id=je.id
                 and ss.source_reference like $2
            )
          )
        order by je.id`,
      [organizationId, `${SIM}-%`]
    );
    const evidencedJournalEntryIds = Array.from(new Set([...journalEntryIds, ...persistedJournalEntries.rows.map((row) => row.id)]));

    const invariants = {
      fiveSyntheticContractors: (await counts(`select count(*)::text count from contractors c join contract_instances ci on ci.contractor_id=c.id and ci.organization_id=c.organization_id where c.organization_id=$1 and ci.input_hash like $2`, [organizationId, `${SIM}-contract-%`])) === 5,
      fourProgramStructuresCovered: (await counts(`select count(distinct program_option_code)::text count from contract_instances where organization_id=$1 and input_hash like $2`, [organizationId, `${SIM}-contract-%`])) === 4,
      allContractsSyntheticNonExecutable: (await counts(`select count(*)::text count from contract_instances where organization_id=$1 and input_hash like $2 and (synthetic<>true or executable<>false)`, [organizationId, `${SIM}-contract-%`])) === 0,
      settlementCount: await counts(`select count(*)::text count from settlement_statements where organization_id=$1 and source_reference like $2`, [organizationId, `${SIM}-settlement-%`]),
      negativeSettlementCount: await counts(`select count(*)::text count from settlement_statements where organization_id=$1 and source_reference like $2 and net_settlement_cents<0`, [organizationId, `${SIM}-settlement-%`]),
      postedSettlementCount: await counts(`select count(*)::text count from settlement_statements where organization_id=$1 and source_reference like $2 and status='posted' and journal_entry_id is not null`, [organizationId, `${SIM}-settlement-%`]),
      journalImbalanceCount,
      simulationJournalImbalanceCount,
      settlementMismatchCount,
      freightMismatchCount,
      reserveMismatchCount,
      paymentMismatchCount,
      documentHashMismatchCount,
      completedSchedules: await counts(`select count(*)::text count from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ps.organization_id=$1 and ci.input_hash like $2 and ps.status='completed'`, [organizationId, `${SIM}-contract-%`]),
      terminatedSchedules: await counts(`select count(*)::text count from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ps.organization_id=$1 and ci.input_hash like $2 and ps.status='terminated'`, [organizationId, `${SIM}-contract-%`]),
      transferredTitles: await counts(`select count(*)::text count from title_transfer_events t join purchase_schedules ps on ps.id=t.purchase_schedule_id and ps.organization_id=t.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where t.organization_id=$1 and ci.input_hash like $2 and t.event_type='title_transfer_completed' and t.status='completed'`, [organizationId, `${SIM}-contract-%`]),
      escrowRefundCount: await counts(`select count(*)::text count from escrow_transactions where organization_id=$1 and source_reference=$2`, [organizationId, refundSource]),
      refundCycleDays,
      interestAccrualCount: await counts(`select count(*)::text count from escrow_transactions where organization_id=$1 and source_reference like $2`, [organizationId, `${SIM}-interest-%`]),
      maintenanceDisbursementCount: await counts(`select count(*)::text count from escrow_transactions where organization_id=$1 and source_reference=$2`, [organizationId, maintenanceSource]),
      equipmentSubstitutionCount: await counts(`select count(*)::text count from equipment_assignments where organization_id=$1 and substitution_of_id is not null and assignment_reason like $2`, [organizationId, `${SIM}%`]),
      resolvedDisputeCount: await counts(`select count(*)::text count from contractor_disputes where organization_id=$1 and subject=$2 and status='resolved'`, [organizationId, `${SIM} negative settlement review`]),
      postTitleRetentionEvents: await counts(`select count(*)::text count from contractor_lifecycle_events where organization_id=$1 and event_type in ('post_title_retention_6m_verified','post_title_retention_12m_verified')`, [organizationId]),
      operatingWeeklyRecordCount: await counts(`select count(*)::text count from contractor_weekly_operating_records wr join contract_instances ci on ci.contractor_id=wr.contractor_id and ci.organization_id=wr.organization_id where wr.organization_id=$1 and ci.input_hash like $2 and wr.week_start >= date '2026-01-05'`, [organizationId, `${SIM}-contract-%`]),
      activeOperatingWeekCount: await counts(`select count(*)::text count from contractor_weekly_operating_records wr join contract_instances ci on ci.contractor_id=wr.contractor_id and ci.organization_id=wr.organization_id where wr.organization_id=$1 and ci.input_hash like $2 and wr.week_start >= date '2026-01-05' and wr.active=true`, [organizationId, `${SIM}-contract-%`]),
      mileageQualifiedEarningsWeekCount: await counts(`select count(*)::text count from contractor_weekly_operating_records wr join contract_instances ci on ci.contractor_id=wr.contractor_id and ci.organization_id=wr.organization_id where wr.organization_id=$1 and ci.input_hash like $2 and wr.week_start >= date '2026-01-05' and wr.active=true and wr.expense_record_complete=true and wr.settlement_cash_cents is not null and wr.outside_business_expense_cents is not null and wr.financing_principal_cents is not null and wr.financing_expense_cents is not null and wr.refundable_reserve_contribution_cents is not null and wr.depreciation_expense_cents is not null and wr.other_current_payment_obligation_cents is not null and wr.qualified_miles between 2400 and 2700`, [organizationId, `${SIM}-contract-%`]),
      freightOfferRecordCount: await counts(`select count(*)::text count from freight_offer_records where organization_id=$1`, [organizationId]),
      validFreightOfferCount: await counts(`select count(*)::text count from freight_offer_records where organization_id=$1 and validity_status='valid'`, [organizationId]),
      validDeclinedFreightOfferCount: await counts(`select count(*)::text count from freight_offer_records where organization_id=$1 and validity_status='valid' and outcome='declined'`, [organizationId]),
      maintenanceProjectionCount: await counts(`select count(*)::text count from maintenance_projected_obligations where organization_id=$1 and obligation_key like $2`, [organizationId, `${SIM}-maintenance-projection-%`]),
      refinancedOriginalScheduleCount: await counts(`select count(*)::text count from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ps.organization_id=$1 and ci.input_hash like $2 and ps.contract_outcome_type='refinancing'`, [organizationId, `${SIM}-contract-%`]),
      equipmentAcquisitionRecordCount: await counts(`select count(*)::text count from equipment_acquisition_records where organization_id=$1 and auction_source='synthetic auction source'`, [organizationId]),
      inHouseFinancingScheduleCount: await counts(`select count(*)::text count from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ps.organization_id=$1 and ci.input_hash like $2 and ps.in_house_financing=true`, [organizationId, `${SIM}-contract-%`]),
      equipmentFinancingJournalCount: await counts(`select count(*)::text count from posting_batches where organization_id=$1 and source_type like $2`, [organizationId, `equipment_group_in_house_financing%`]),
      // Delinquency, credit-loss and recovery evidence is lifecycle-cohort scoped: atom fixtures
      // legitimately arrange enforcement-measurement rows in the seed organization before CI reaches this simulation.
      equipmentDelinquencyEventCount: await counts(`select count(*)::text count from equipment_financing_delinquency_events de join purchase_schedules ps on ps.id=de.purchase_schedule_id and ps.organization_id=de.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where de.organization_id=$1 and ci.input_hash like $2`, [organizationId, `${SIM}-contract-%`]),
      equipmentCreditLossAssessmentCount: await counts(`select count(*)::text count from equipment_credit_loss_assessments cla join purchase_schedules ps on ps.id=cla.purchase_schedule_id and ps.organization_id=cla.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where cla.organization_id=$1 and ci.input_hash like $2`, [organizationId, `${SIM}-contract-%`]),
      equipmentRecoveryWorkflowCount: await counts(`select count(*)::text count from equipment_repossession_recovery_events re join purchase_schedules ps on ps.id=re.purchase_schedule_id and ps.organization_id=re.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where re.organization_id=$1 and ci.input_hash like $2`, [organizationId, `${SIM}-contract-%`]),
      equipmentPortfolioSnapshotCount: await counts(`select count(*)::text count from equipment_financing_portfolio_snapshots where organization_id=$1 and snapshot_month=$2::date and assumptions_hash=$3`, [organizationId, equipmentPortfolioSnapshot.snapshotMonth, equipmentPortfolioSnapshot.assumptionsHash]),
      equipmentPortfolioSnapshotScheduleCount: equipmentPortfolioSnapshot.scheduleCount,
      equipmentPortfolioSnapshotReconciled: equipmentPortfolioSnapshot.reconciled,
      replacementCohortScheduleCount: await counts(`select count(*)::text count from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ps.organization_id=$1 and ci.input_hash like $2 and ps.original_purchase_schedule_id is not null`, [organizationId, `${SIM}-contract-%`]),
      partialEscrowRefundCount: await counts(`select count(*)::text count from escrow_transactions where organization_id=$1 and source_reference=$2`, [organizationId, `${SIM}-partial-refund-4`]),
      overdueOpenEscrowAccountCount: await counts(`select count(*)::text count from escrow_accounts where organization_id=$1 and termination_date is not null and refund_status='pending' and legal_refund_due_date < date '2029-01-31'`, [organizationId]),
      ancillaryLifecycleElectionCount: await counts(`select count(distinct e.id)::text count from contractor_service_elections e join contract_instances ci on ci.contractor_id=e.contractor_id and ci.organization_id=e.organization_id where e.organization_id=$1 and ci.input_hash like $2 and e.effective_start=date '2026-01-05' and e.eligibility_status='verified' and e.status <> 'legacy_evidence_required'`, [organizationId, `${SIM}-contract-%`]),
      ancillaryCancelledInsuranceCount: await counts(`select count(*)::text count from ancillary_insurance_coverage_details where organization_id=$1 and policy_number=$2 and cancelled_at is not null and cancellation_refund_cents=1200`, [organizationId, `${SIM}-OA-POLICY-3`]),
      ancillaryPermitPendingChargeCount: await counts(`select count(*)::text count from ancillary_service_charge_events where organization_id=$1 and source_reference=$2 and status='pending_authorization'`, [organizationId, permitChargeSource]),
      ancillaryLegacyLinkedDependentCount: await counts(`select ((select count(*) from ancillary_service_charge_events ce join contractor_service_elections e on e.id=ce.contractor_service_election_id and e.organization_id=ce.organization_id where ce.organization_id=$1 and ce.source_reference like $2 and ce.status <> 'cancelled' and e.status='legacy_evidence_required') + (select count(*) from tax_compliance_filings f join contractor_service_elections e on e.id=f.contractor_service_election_id and e.organization_id=f.organization_id where f.organization_id=$1 and e.status='legacy_evidence_required'))::text count`, [organizationId, `${SIM}-permit-charge-1%`]),
      ancillaryTaxFilingCount: await counts(`select count(*)::text count from tax_compliance_filings f join contractor_service_elections e on e.id=f.contractor_service_election_id and e.organization_id=f.organization_id join contract_instances ci on ci.contractor_id=f.contractor_id and ci.organization_id=f.organization_id where f.organization_id=$1 and ci.input_hash like $2`, [organizationId, `${SIM}-contract-%`]),
      indianaScenarioCount: await counts(`select count(*)::text count from financial_scenarios where organization_id=$1 and name=$2 and inputs->>'indiana_relocation_scenario_enabled'='0'`, [organizationId, `${SIM} Indiana relocation sensitivity (not used)`]),
      datatruckImportBatchCount: await counts(`select count(*)::text count from integration_import_batches where organization_id=$1 and batch_reference=$2 and status='approved' and approved_at is not null`, [organizationId, datatruckImport.batchReference]),
      datatruckImportLinkedRowCount: await counts(`select count(*)::text count from integration_import_rows where organization_id=$1 and batch_id=$2 and validation_status='imported_linked'`, [organizationId, datatruckImport.batchId]),
      datatruckImportMappingCount: await counts(`select count(*)::text count from integration_import_rows r join integration_entity_mappings m on m.organization_id=r.organization_id and m.provider=r.provider and m.environment=r.environment and m.entity_type=r.entity_type and m.external_record_id=r.external_record_id and m.revision_identifier=r.revision_identifier where r.organization_id=$1 and r.batch_id=$2 and m.mapping_status='active' and m.approved_at is not null`, [organizationId, datatruckImport.batchId]),
      datatruckImportedFreightCount: await counts(`select count(*)::text count from integration_import_rows r join freight_transactions ft on ft.organization_id=r.organization_id and ft.provider=r.provider and ft.external_record_id=r.external_record_id and ft.revision_identifier=r.revision_identifier where r.organization_id=$1 and r.batch_id=$2 and r.entity_type='freight_transaction' and ft.status='approved_for_settlement'`, [organizationId, datatruckImport.batchId]),
      datatruckDeliveryEvidenceCount: await counts(`select count(distinct er.id)::text count from integration_import_rows r join evidence_references er on er.organization_id=r.organization_id and er.source_system='datatruck_csv' and er.external_reference=r.external_record_id and er.revision_identifier=r.revision_identifier where r.organization_id=$1 and r.batch_id=$2 and r.entity_type='delivery_document' and er.evidence_type='delivery_document' and er.document_object_id is not null`, [organizationId, datatruckImport.batchId]),
      datatruckActiveAssignmentCount: await counts(`select count(*)::text count from integration_import_rows r join integration_entity_mappings m on m.organization_id=r.organization_id and m.provider=r.provider and m.environment=r.environment and m.entity_type=r.entity_type and m.external_record_id=r.external_record_id and m.revision_identifier=r.revision_identifier join equipment_assignments ea on ea.id=m.internal_equipment_assignment_id and ea.organization_id=m.organization_id where r.organization_id=$1 and r.batch_id=$2 and r.entity_type='equipment_assignment' and ea.status='active'`, [organizationId, datatruckImport.batchId]),
      datatruckIndependentApprovalChainCount: await counts(`select count(distinct ft.id)::text count from integration_import_rows r join freight_transactions ft on ft.organization_id=r.organization_id and ft.provider=r.provider and ft.external_record_id=r.external_record_id and ft.revision_identifier=r.revision_identifier where r.organization_id=$1 and r.batch_id=$2 and r.entity_type='freight_transaction' and exists(select 1 from approval_events s where s.organization_id=ft.organization_id and s.subject_type='freight_transaction' and s.subject_id=ft.id and s.approval_scope='evidence' and s.event_type='submitted') and exists(select 1 from approval_events s join approval_events rev on rev.prior_event_id=s.id and rev.organization_id=s.organization_id join approval_events app on app.prior_event_id=rev.id and app.organization_id=rev.organization_id where s.organization_id=ft.organization_id and s.subject_type='freight_transaction' and s.subject_id=ft.id and s.approval_scope='evidence' and s.event_type='submitted' and rev.subject_type='freight_transaction' and rev.subject_id=ft.id and rev.approval_scope='evidence' and rev.event_type='reviewed' and rev.actor_user_id<>s.actor_user_id and app.subject_type='freight_transaction' and app.subject_id=ft.id and app.approval_scope='evidence' and app.event_type='approved' and app.actor_user_id<>rev.actor_user_id and app.actor_user_id<>s.actor_user_id and app.evidence_reference_id is not null)`, [organizationId, datatruckImport.batchId]),
      kpiSnapshotCount: await counts(`select count(*)::text count from kpi_snapshots where organization_id=$1 and period_start=date '2026-01-01' and period_end=date '2029-01-31'`, [organizationId]),
      journalEntryEvidenceCount: evidencedJournalEntryIds.length,
      productionContractExecutionGateApproved: (await db.query<{ approved: boolean }>(`select launch_gate_approved($1,'contract_execution') approved`, [organizationId])).rows[0]!.approved
    };

    const failures = [
      ['five synthetic contractors', invariants.fiveSyntheticContractors],
      ['four program structures', invariants.fourProgramStructuresCovered],
      ['contracts synthetic/non-executable', invariants.allContractsSyntheticNonExecutable],
      ['40 lifecycle settlements', invariants.settlementCount === 40],
      ['all lifecycle settlements posted', invariants.postedSettlementCount === 40],
      ['one negative settlement', invariants.negativeSettlementCount === 1],
      ['no journal imbalance in simulation entries', invariants.simulationJournalImbalanceCount === 0],
      ['no settlement arithmetic mismatch', invariants.settlementMismatchCount === 0],
      ['no freight control mismatch', invariants.freightMismatchCount === 0],
      ['no reserve linkage mismatch', invariants.reserveMismatchCount === 0],
      ['no installment allocation mismatch', invariants.paymentMismatchCount === 0],
      ['no document hash mismatch', invariants.documentHashMismatchCount === 0],
      ['three completed schedules', invariants.completedSchedules === 3],
      ['one terminated schedule', invariants.terminatedSchedules === 1],
      ['three transferred titles', invariants.transferredTitles === 3],
      ['one final escrow refund', invariants.escrowRefundCount === 1],
      ['refund within 15 days', invariants.refundCycleDays !== null && invariants.refundCycleDays <= 15],
      ['interest accruals recorded', invariants.interestAccrualCount > 0],
      ['maintenance disbursement recorded', invariants.maintenanceDisbursementCount === 1],
      ['equipment substitution recorded', invariants.equipmentSubstitutionCount === 1],
      ['dispute resolved', invariants.resolvedDisputeCount === 1],
      ['post-title retention observed', invariants.postTitleRetentionEvents === 2],
      ['expanded active/inactive weekly operating records', invariants.operatingWeeklyRecordCount === 246 && invariants.activeOperatingWeekCount === 229],
      ['complete mileage-qualified contractor expense records', invariants.mileageQualifiedEarningsWeekCount === 228],
      ['valid and invalid freight offer source records', invariants.freightOfferRecordCount === 436 && invariants.validFreightOfferCount === 410 && invariants.validDeclinedFreightOfferCount === 49],
      ['projected maintenance obligations', invariants.maintenanceProjectionCount === 15],
      ['refinanced contractor original cohort and replacement schedule', invariants.refinancedOriginalScheduleCount === 1 && invariants.replacementCohortScheduleCount === 1],
      ['Equipment Group acquisitions financing ledger and credit workflow', invariants.equipmentAcquisitionRecordCount >= 5 && invariants.inHouseFinancingScheduleCount >= 5 && invariants.equipmentFinancingJournalCount >= 228 && invariants.equipmentDelinquencyEventCount === 1 && invariants.equipmentCreditLossAssessmentCount === 1 && invariants.equipmentRecoveryWorkflowCount === 1],
      ['Equipment Group financing portfolio snapshot reconciled', invariants.equipmentPortfolioSnapshotCount === 1 && invariants.equipmentPortfolioSnapshotScheduleCount === 5 && invariants.equipmentPortfolioSnapshotReconciled],
      ['partial and overdue escrow refund control records', invariants.partialEscrowRefundCount === 1 && invariants.overdueOpenEscrowAccountCount >= 1],
      ['ancillary elections insurance cancellation permit transaction tax filings and dormant Indiana not-used scenario', invariants.ancillaryLifecycleElectionCount === 5 && invariants.ancillaryLegacyLinkedDependentCount === 0 && invariants.ancillaryCancelledInsuranceCount === 1 && invariants.ancillaryPermitPendingChargeCount === 1 && invariants.ancillaryTaxFilingCount === 5 && invariants.indianaScenarioCount === 1],
      ['Datatruck application-path import lifecycle evidence linked', invariants.datatruckImportBatchCount === 1 && invariants.datatruckImportLinkedRowCount === datatruckImport.rowCount && invariants.datatruckImportMappingCount === datatruckImport.rowCount && invariants.datatruckImportedFreightCount === datatruckImport.freightCount && invariants.datatruckDeliveryEvidenceCount === datatruckImport.freightCount && invariants.datatruckActiveAssignmentCount === 1 && invariants.datatruckIndependentApprovalChainCount === datatruckImport.freightCount],
      ['KPI snapshots computed', invariants.kpiSnapshotCount > 0],
      ['journal evidence includes lifecycle postings', invariants.journalEntryEvidenceCount >= 40],
      ['production execution gate remains unapproved', !invariants.productionContractExecutionGateApproved]
    ].filter(([, passed]) => !passed).map(([name]) => name);

    const financialTotals = {
      grossLinehaulCents: await sum(`select coalesce(sum(gross_linehaul_cents),0)::text total from settlement_statements where organization_id=$1 and source_reference like $2`, [organizationId, `${SIM}-settlement-%`]),
      contractorCompensationCents: await sum(`select coalesce(sum(contractor_compensation_cents),0)::text total from settlement_statements where organization_id=$1 and source_reference like $2`, [organizationId, `${SIM}-settlement-%`]),
      totalDeductionsCents: await sum(`select coalesce(sum(total_deductions_cents),0)::text total from settlement_statements where organization_id=$1 and source_reference like $2`, [organizationId, `${SIM}-settlement-%`]),
      netSettlementCents: await sum(`select coalesce(sum(net_settlement_cents),0)::text total from settlement_statements where organization_id=$1 and source_reference like $2`, [organizationId, `${SIM}-settlement-%`]),
      purchasePrincipalPaidCents: await sum(`select coalesce(sum(ppe.principal_cents),0)::text total from purchase_payment_events ppe join purchase_schedules ps on ps.id=ppe.purchase_schedule_id and ps.organization_id=ppe.organization_id join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ppe.organization_id=$1 and ci.input_hash like $2`, [organizationId, `${SIM}-contract-%`]),
      escrowPrincipalBalanceCents: await sum(`select coalesce(sum(t.principal_effect_cents),0)::text total from escrow_transactions t join escrow_accounts a on a.id=t.escrow_account_id and a.organization_id=t.organization_id join contract_instances ci on ci.contractor_id=a.contractor_id and ci.organization_id=a.organization_id where t.organization_id=$1 and ci.input_hash like $2`, [organizationId, `${SIM}-contract-%`]),
      escrowInterestPayableCents: await sum(`select coalesce(sum(t.interest_effect_cents),0)::text total from escrow_transactions t join escrow_accounts a on a.id=t.escrow_account_id and a.organization_id=t.organization_id join contract_instances ci on ci.contractor_id=a.contractor_id and ci.organization_id=a.organization_id where t.organization_id=$1 and ci.input_hash like $2`, [organizationId, `${SIM}-contract-%`])
    };

    const evidence = {
      simulation: SIM,
      generatedAt: new Date().toISOString(),
      syntheticOnly: true,
      noRealAgreementsPaymentsTitlesOrEscrowMovements: true,
      organization: { id: organizationId, legalName: organization.legal_name },
      configurationVersion: config.version,
      programOutcomes: contractorSummaries,
      kpis,
      invariants,
      financialTotals,
      datatruckImport,
      failures,
      skippedInterestPeriods,
      settlementIds,
      journalEntryIds: evidencedJournalEntryIds,
      documentIds
    };
    evidence.configurationVersion = config.version;
    const evidenceHash = crypto.createHash('sha256').update(JSON.stringify({ ...evidence, evidenceHash: undefined })).digest('hex');
    const finalEvidence = { ...evidence, evidenceHash };
    const directory = path.resolve('.simulation-evidence');
    await fs.mkdir(directory, { recursive: true, mode: 0o700 });
    await fs.writeFile(path.join(directory, 'synthetic-lifecycle-evidence.json'), `${JSON.stringify(finalEvidence, null, 2)}\n`, { mode: 0o600 });
    const publicEvidenceDirectory = path.resolve('docs/evidence');
    await fs.mkdir(publicEvidenceDirectory, { recursive: true });
    await fs.writeFile(path.join(publicEvidenceDirectory, 'synthetic-lifecycle-evidence.json'), `${JSON.stringify(finalEvidence, null, 2)}\n`, { mode: 0o644 });

    await auditLog({
      organizationId,
      actorUserId: owner.id,
      actorType: 'system',
      action: 'simulation.lifecycle_completed',
      entityType: 'synthetic_lifecycle_simulation',
      entityId: null,
      afterHash: objectHash({ evidenceHash, failures, counts: { settlements: invariants.settlementCount, contractors: 5 } }),
      afterReference: { simulation: SIM, evidenceHash, failures },
      businessConfigVersionId: config.id
    }, db);

    if (failures.length) throw new Error(`synthetic lifecycle reconciliation failures: ${failures.join(', ')}`);
    return finalEvidence;
  }, migrationDatabaseUrl());

  console.log(`synthetic lifecycle simulation passed: ${output.invariants.settlementCount} settlements, ${output.invariants.transferredTitles} title transfers, evidence hash ${output.evidenceHash}`);
}

main().then(() => process.exit(0)).catch((error) => {
  console.error(error);
  process.exit(1);
});
