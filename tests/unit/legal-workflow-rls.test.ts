import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { syncLegalWorkflowChecklist } from '@/lib/legal-workflow/persistence';
import { createIsolatedContractorRecord, firstOrganization, suffix } from './helpers';

describe('Phase 11 legal workflow contractor RLS isolation', () => {
  it('hides internal-only manifest/checklist rows and other contractors workflow records at database level', async () => {
    const organizationId = await firstOrganization();
    const tag = `legal-workflow-rls-${suffix()}`;
    const [contractorId, otherContractorId] = await systemDb(async (db) => [
      (await createIsolatedContractorRecord(db, organizationId, `${tag}-own`, { label: 'legal workflow RLS owner' })).id,
      (await createIsolatedContractorRecord(db, organizationId, `${tag}-other`, { label: 'legal workflow RLS other' })).id
    ]);

    await systemDb(async (db) => syncLegalWorkflowChecklist(db, {
      organizationId,
      contractorId,
      facts: {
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
        optionalServiceSlugs: [],
        triggerEvents: []
      }
    }));

    const visible = await withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) => {
      const internalManifest = await db.query<{ count: string }>(
        `select count(*)::text count from legal_document_manifest_entries where organization_id=$1 and required_status='internal_only'`,
        [organizationId]
      );
      const internalRequired = await db.query<{ count: string }>(
        `select count(*)::text count from legal_required_document_instances where organization_id=$1 and contractor_id=$2 and requirement_status='internal_only'`,
        [organizationId, contractorId]
      );
      const ownWorkflows = await db.query<{ count: string; wrongContractor: string }>(
        `select count(*)::text count,count(*) filter(where contractor_id <> $2)::text "wrongContractor" from legal_workflow_instances where organization_id=$1`,
        [organizationId, contractorId]
      );
      const otherWorkflows = await db.query<{ count: string }>(
        `select count(*)::text count from legal_workflow_instances where organization_id=$1 and contractor_id=$2`,
        [organizationId, otherContractorId]
      );
      const otherDocuments = await db.query<{ count: string }>(
        `select count(*)::text count from legal_required_document_instances where organization_id=$1 and contractor_id=$2`,
        [organizationId, otherContractorId]
      );
      return { internalManifest: Number(internalManifest.rows[0]!.count), internalRequired: Number(internalRequired.rows[0]!.count), ownWorkflows: Number(ownWorkflows.rows[0]!.count), wrongContractor: Number(ownWorkflows.rows[0]!.wrongContractor), otherWorkflows: Number(otherWorkflows.rows[0]!.count), otherDocuments: Number(otherDocuments.rows[0]!.count) };
    });

    expect(visible.internalManifest).toBe(0);
    expect(visible.internalRequired).toBe(0);
    expect(visible.ownWorkflows).toBeGreaterThan(0);
    expect(visible.wrongContractor).toBe(0);
    expect(visible.otherWorkflows).toBe(0);
    expect(visible.otherDocuments).toBe(0);

    await expect(withDbContext({ actorType: 'contractor', organizationId, contractorId }, async (db) => {
      await db.query(`insert into legal_workflow_events(organization_id,event_type,actor_type) values($1,'contractor_direct_database_write_attempt','contractor')`, [organizationId]);
    })).rejects.toThrow();
  });
});
