import '../load-env-helper';
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { systemDb } from '@/lib/db';
import { getLegalReportRows, legalRowsToCsv, legalRowsToPdf, legalRowsToXlsx } from '@/lib/legal-workflow/reports';
import { syncLegalWorkflowChecklist, upsertLegalWorkflowFoundation } from '@/lib/legal-workflow/persistence';
import type { LegalTransactionFacts } from '@/lib/legal-workflow/rules-engine';
import { createMinimalContractFixture, suffix } from './helpers';

const inventoryDocumentCount = (JSON.parse(fs.readFileSync('legal-package/document-inventory.json', 'utf8')) as unknown[]).length;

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

async function createPrivateReportOrganization() {
  const tag = suffix();
  return systemDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name) values($1) returning id`,
      [`Synthetic legal report organization ${tag}`]
    );
    const organizationId = organization.rows[0]!.id;
    const config = await db.query<{ id: string }>(
      `insert into business_config_versions(organization_id,version,effective_from,status,terms,config_hash)
       values($1,$2,date '2026-01-01','approved_for_modeling','{}'::jsonb,repeat('a',64)) returning id`,
      [organizationId, `legal-report-${tag}`]
    );
    await db.query(
      `insert into program_options(organization_id,config_version_id,code,label,contractor_percent,gross_pool_percent,weekly_trailer_rent_cents,ordinary_trailer_tires_included,tractor_tires_included)
       values($1,$2,'B_STANDARD','Synthetic legal report program',77,23,35000,true,false)`,
      [organizationId, config.rows[0]!.id]
    );
    return organizationId;
  });
}

async function prepareReportOrganization(withWorkflow: boolean) {
  const organizationId = await createPrivateReportOrganization();
  await systemDb(async (db) => {
    await upsertLegalWorkflowFoundation(db, organizationId);
    if (withWorkflow) {
      const fixture = await createMinimalContractFixture(db, organizationId, `legal-report-${suffix()}`, { label: 'legal report export' });
      await syncLegalWorkflowChecklist(db, { organizationId, contractorId: fixture.contractorId, contractInstanceId: fixture.contractInstanceId, facts });
    }
  });
  return organizationId;
}

describe('Phase 11 controlled legal exports', () => {
  it('exports complete inventory and dependency rows with nonapproval boundaries', async () => {
    const organizationId = await prepareReportOrganization(false);
    await systemDb(async (db) => {
      const inventory = await getLegalReportRows(db, organizationId, 'inventory');
      const dependencies = await getLegalReportRows(db, organizationId, 'dependency_matrix');
      expect(inventory).toHaveLength(inventoryDocumentCount);
      expect(dependencies.length).toBeGreaterThan(40);
      expect(inventory[0]!.boundary).toContain('no legal approval');
      expect(dependencies[0]!.boundary).toContain('does not prove execution readiness');
    });
  });

  it('exports readiness and audit rows without silently omitting blocked states', async () => {
    const organizationId = await prepareReportOrganization(true);
    await systemDb(async (db) => {
      const readiness = await getLegalReportRows(db, organizationId, 'readiness');
      const audit = await getLegalReportRows(db, organizationId, 'audit');
      expect(readiness.length).toBeGreaterThan(0);
      expect(readiness.some((row) => row.execution_blocked === true)).toBe(true);
      expect(readiness.some((row) => row.requirement_status === 'not_yet_applicable')).toBe(true);
      expect(audit.length).toBeGreaterThan(0);
      expect(audit[0]!.boundary).toContain('does not prove legal approval');
    });
  });

  it('serializes CSV safely and produces valid XLSX/PDF artifacts', async () => {
    const rows = [{ document_identifier: 'TP-LP-001', title: '=HYPERLINK("https://evil.invalid","x")', state: 'ready_for_signature', boundary: 'synthetic test' }];
    const csv = legalRowsToCsv(rows);
    expect(csv).toContain('\'=HYPERLINK');
    expect(csv).toContain('ready_for_signature');
    const xlsx = await legalRowsToXlsx(rows, 'Legal export');
    expect(xlsx.subarray(0, 2).toString()).toBe('PK');
    const zip = await JSZip.loadAsync(xlsx);
    const sheet = await zip.file('xl/worksheets/sheet1.xml')!.async('string');
    expect(sheet).toContain('TP-LP-001');
    const pdf = await legalRowsToPdf(rows, 'inventory');
    expect(pdf.subarray(0, 4).toString()).toBe('%PDF');
  });
});
