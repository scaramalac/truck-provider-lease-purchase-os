import '../load-env-helper';
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { syncLegalWorkflowChecklist, syncLegalWorkflowChecklistFromAuthoritativeFacts, upsertLegalWorkflowFoundation } from '@/lib/legal-workflow/persistence';
import type { LegalTransactionFacts } from '@/lib/legal-workflow/rules-engine';
import { firstOrganization } from './helpers';

const manifestDocumentCount = (JSON.parse(fs.readFileSync('legal-package/phase11-legal-document-manifest.json', 'utf8')) as { documents: unknown[] }).documents.length;
const internalOnlyDocumentCount = (JSON.parse(fs.readFileSync('legal-package/phase11-legal-document-manifest.json', 'utf8')) as { documents: { requiredStatus: string }[] }).documents.filter((document) => document.requiredStatus === 'internal_only').length;

const facts: LegalTransactionFacts = {
  contractorType: 'independent_contractor',
  contractorEntityType: 'business_entity',
  driverStructure: 'single_driver',
  programCode: 'B_STANDARD',
  jurisdiction: 'Illinois',
  equipmentTransactionPresent: true,
  equipmentOwnershipStructure: 'equipment_group_financed_tractor',
  equipmentTransactionType: 'financed_purchase',
  ownershipPath: 'accelerated_lease_purchase',
  walkawaySelected: false,
  maintenanceReserveRequired: true,
  tireReserveRequired: false,
  securityEscrowRequired: true,
  optionalServiceSlugs: [],
  triggerEvents: []
};

async function firstContractor(organizationId: string) {
  return systemDb(async (db) => {
    const contractor = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 order by created_at limit 1`, [organizationId]);
    const contract = await db.query<{ id: string }>(`select id from contract_instances where organization_id=$1 and contractor_id=$2 order by created_at limit 1`, [organizationId, contractor.rows[0]!.id]);
    return { contractorId: contractor.rows[0]!.id, contractInstanceId: contract.rows[0]?.id ?? null };
  });
}

describe('Phase 11 legal workflow persistence', () => {
  it('loads the complete manifest into relational workflow foundation exactly once per version', async () => {
    const organizationId = await firstOrganization();
    const first = await systemDb(async (db) => upsertLegalWorkflowFoundation(db, organizationId));
    const second = await systemDb(async (db) => upsertLegalWorkflowFoundation(db, organizationId));
    expect(second.workflowVersionId).toBe(first.workflowVersionId);
    const counts = await systemDb(async (db) => db.query<{ entries: string; dependencies: string; versions: string }>(
      `select
        (select count(*)::text from legal_document_manifest_entries where organization_id=$1) entries,
        (select count(*)::text from legal_document_dependency_rules where organization_id=$1) dependencies,
        (select count(*)::text from legal_workflow_versions where organization_id=$1 and immutable=true) versions`,
      [organizationId]
    ));
    expect(Number(counts.rows[0]!.entries)).toBe(manifestDocumentCount);
    expect(Number(counts.rows[0]!.dependencies)).toBeGreaterThan(40);
    expect(Number(counts.rows[0]!.versions)).toBeGreaterThanOrEqual(1);
  });

  it('persists deterministic contractor-specific checklists with not-applicable reasons and blockers', async () => {
    const organizationId = await firstOrganization();
    const { contractorId, contractInstanceId } = await firstContractor(organizationId);
    const result = await systemDb(async (db) => syncLegalWorkflowChecklist(db, { organizationId, contractorId, contractInstanceId, facts }));
    expect(result.upsertedDocuments).toBe(manifestDocumentCount);
    expect(result.resolution.workflowBlockers).toHaveLength(5);

    const counts = await systemDb(async (db) => db.query<{ required: string; conditional: string; notApplicable: string; notYetApplicable: string; internalOnly: string; blocked: string; hashCount: string }>(
      `select
        count(*) filter(where requirement_status='required')::text required,
        count(*) filter(where requirement_status='conditionally_required')::text conditional,
        count(*) filter(where requirement_status='not_applicable')::text "notApplicable",
        count(*) filter(where requirement_status='not_yet_applicable')::text "notYetApplicable",
        count(*) filter(where requirement_status='internal_only')::text "internalOnly",
        count(*) filter(where execution_blocked=true)::text blocked,
        count(distinct resolution_hash)::text "hashCount"
       from legal_required_document_instances where organization_id=$1 and workflow_instance_id=$2`,
      [organizationId, result.workflowInstanceId]
    ));
    expect(Number(counts.rows[0]!.required)).toBeGreaterThan(0);
    expect(Number(counts.rows[0]!.conditional)).toBeGreaterThan(0);
    expect(Number(counts.rows[0]!.notApplicable)).toBeGreaterThan(0);
    expect(Number(counts.rows[0]!.notYetApplicable)).toBeGreaterThan(0);
    expect(Number(counts.rows[0]!.internalOnly)).toBe(internalOnlyDocumentCount - 2);
    expect(Number(counts.rows[0]!.blocked)).toBeGreaterThan(30);

    const repeat = await systemDb(async (db) => syncLegalWorkflowChecklist(db, { organizationId, contractorId, contractInstanceId, facts }));
    expect(repeat.workflowInstanceId).toBe(result.workflowInstanceId);
    const events = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from legal_workflow_events where organization_id=$1 and workflow_instance_id=$2 and event_type='checklist_resolved'`,
      [organizationId, result.workflowInstanceId]
    ));
    expect(Number(events.rows[0]!.count)).toBeGreaterThanOrEqual(1);
  });

  it('re-resolves rather than mutating legal templates when authoritative facts change', async () => {
    const organizationId = await firstOrganization();
    const { contractorId, contractInstanceId } = await firstContractor(organizationId);
    const initial = await systemDb(async (db) => syncLegalWorkflowChecklist(db, { organizationId, contractorId, contractInstanceId, facts }));
    const changed = await systemDb(async (db) => syncLegalWorkflowChecklist(db, { organizationId, contractorId, contractInstanceId, facts: { ...facts, programCode: 'A_OWNER' } }));
    expect(changed.resolution.resolutionHash).not.toBe(initial.resolution.resolutionHash);
    const trailer = await systemDb(async (db) => db.query<{ requirement_status: string; not_applicable_reason: string | null }>(
      `select rdi.requirement_status,rdi.not_applicable_reason
         from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
        where rdi.organization_id=$1 and rdi.workflow_instance_id=$2 and me.document_identifier='TP-LP-013'`,
      [organizationId, initial.workflowInstanceId]
    ));
    expect(trailer.rows[0]!.requirement_status).toBe('not_applicable');
    expect(trailer.rows[0]!.not_applicable_reason).toContain('trailer_program_or_interchange_selected');
  });


  it('derives transaction facts with provenance instead of trusting caller-supplied facts', async () => {
    const organizationId = await firstOrganization();
    const { contractorId, contractInstanceId } = await firstContractor(organizationId);
    const result = await systemDb(async (db) => syncLegalWorkflowChecklistFromAuthoritativeFacts(db, { organizationId, contractorId, contractInstanceId }));
    expect(result.derived.provenance.length).toBeGreaterThan(0);
    const persisted = await systemDb(async (db) => db.query<{ provenance_count: string; missing_count: string }>(
      `select jsonb_array_length(fact_provenance)::text provenance_count,jsonb_array_length(missing_fact_sources)::text missing_count from legal_workflow_instances where organization_id=$1 and id=$2`,
      [organizationId, result.workflowInstanceId]
    ));
    expect(Number(persisted.rows[0]!.provenance_count)).toBeGreaterThan(0);
    expect(Number(persisted.rows[0]!.missing_count)).toBeGreaterThanOrEqual(0);
  });

  it('preserves lifecycle execution state when deterministic facts are re-resolved', async () => {
    const organizationId = await firstOrganization();
    const { contractorId, contractInstanceId } = await firstContractor(organizationId);
    const workflow = await systemDb(async (db) => syncLegalWorkflowChecklist(db, { organizationId, contractorId, contractInstanceId, facts }));
    const document = await systemDb(async (db) => db.query<{ id: string }>(
      `select rdi.id from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
        where rdi.organization_id=$1 and rdi.workflow_instance_id=$2 and me.document_identifier='TP-LP-001'`,
      [organizationId, workflow.workflowInstanceId]
    ));
    await systemDb(async (db) => db.query(`update legal_required_document_instances set state='ready_for_signature' where organization_id=$1 and id=$2`, [organizationId, document.rows[0]!.id]));
    await systemDb(async (db) => syncLegalWorkflowChecklist(db, { organizationId, contractorId, contractInstanceId, facts }));
    const after = await systemDb(async (db) => db.query<{ state: string }>(`select state from legal_required_document_instances where organization_id=$1 and id=$2`, [organizationId, document.rows[0]!.id]));
    expect(after.rows[0]!.state).toBe('ready_for_signature');
  });

  it('blocks production signature requests and nonbinding-false executed artifacts at the database layer', async () => {
    const organizationId = await firstOrganization();
    const { contractorId, contractInstanceId } = await firstContractor(organizationId);
    const workflow = await systemDb(async (db) => syncLegalWorkflowChecklist(db, { organizationId, contractorId, contractInstanceId, facts }));
    await expect(systemDb(async (db) => db.query(
      `insert into signature_requests(organization_id,workflow_instance_id,request_type,idempotency_key) values($1,$2,'production',$3)`,
      [organizationId, workflow.workflowInstanceId, `production-block-${Date.now()}`]
    ))).rejects.toThrow(/production|violates check constraint/);

    const documentInstance = await systemDb(async (db) => db.query<{ id: string }>(`select id from legal_required_document_instances where organization_id=$1 and workflow_instance_id=$2 limit 1`, [organizationId, workflow.workflowInstanceId]));
    await expect(systemDb(async (db) => db.query(
      `insert into executed_legal_documents(organization_id,workflow_instance_id,required_document_instance_id,execution_method,executed_pdf_sha256,execution_evidence,fully_executed_at,nonbinding_synthetic)
       values($1,$2,$3,'electronic',repeat('a',64),'{}'::jsonb,now(),false)`,
      [organizationId, workflow.workflowInstanceId, documentInstance.rows[0]!.id]
    ))).rejects.toThrow(/nonbinding|violates check constraint/);
  });

  it('prevents contractor database-context mutation of authoritative checklist state', async () => {
    const organizationId = await firstOrganization();
    const { contractorId, contractInstanceId } = await firstContractor(organizationId);
    const workflow = await systemDb(async (db) => syncLegalWorkflowChecklist(db, { organizationId, contractorId, contractInstanceId, facts }));
    const before = await systemDb(async (db) => db.query<{ state: string }>(`select state from legal_required_document_instances where organization_id=$1 and workflow_instance_id=$2 limit 1`, [organizationId, workflow.workflowInstanceId]));
    await expect(withDbContext({ organizationId, contractorId, actorType: 'contractor' }, async (db) => {
      await db.query(`update legal_required_document_instances set state='fully_executed' where organization_id=$1 and workflow_instance_id=$2`, [organizationId, workflow.workflowInstanceId]);
    })).rejects.toThrow(/permission denied|row-level security|cannot write signing tables directly/i);
    const after = await systemDb(async (db) => db.query<{ state: string }>(`select state from legal_required_document_instances where organization_id=$1 and workflow_instance_id=$2 limit 1`, [organizationId, workflow.workflowInstanceId]));
    expect(after.rows[0]!.state).toBe(before.rows[0]!.state);
  });

  it('keeps workflow audit events append-only', async () => {
    const organizationId = await firstOrganization();
    const event = await systemDb(async (db) => db.query<{ id: string }>(`select id from legal_workflow_events where organization_id=$1 limit 1`, [organizationId]));
    expect(event.rows[0]).toBeDefined();
    await expect(systemDb(async (db) => db.query(`update legal_workflow_events set event_type='tampered' where organization_id=$1 and id=$2`, [organizationId, event.rows[0]!.id]))).rejects.toThrow(/cannot be updated|append-only|prevent|permission denied for table legal_workflow_events/i);
  });
});
