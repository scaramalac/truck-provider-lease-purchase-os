import { describe, expect, it } from 'vitest';
import { withDbContext } from '@/lib/db';
import { approveDatatruckImportBatch, processDatatruckImportBatch, reviewDatatruckImportBatch, uploadDatatruckCsvImport } from '@/lib/integrations/datatruck-import';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, suffix } from './helpers';

async function createManagementUser(organizationId: string, tag: string, label: string, roleCode: string) {
  return migrationFixtureDb(async (db) => {
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`,
      [`dt-${label}-${tag}@example.invalid`, `Synthetic Datatruck ${label} ${tag}`]
    );
    const userId = user.rows[0]!.id;
    await db.query('insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing', [organizationId, userId]);
    await db.query('insert into user_roles(organization_id,user_id,role_code) values($1,$2,$3) on conflict do nothing', [organizationId, userId, roleCode]);
    return userId;
  });
}

function managementContext(organizationId: string, userId: string) {
  return { actorType: 'management' as const, organizationId, userId };
}

describe('Datatruck import batch state machine', () => {
  it('rejects review and approval before processing, then permits processed master-data-only approval', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const uploaderId = await createManagementUser(organizationId, tag, 'uploader', 'company_owner');
    const reviewerId = await createManagementUser(organizationId, tag, 'reviewer', 'compliance');
    const approverId = await createManagementUser(organizationId, tag, 'approver', 'financial_controller');
    const csvText = [
      'entity_type,external_record_id,legal_name,email',
      `contractor,dt-edge-contractor-${tag},Synthetic Datatruck Edge Contractor ${tag},dt-edge-contractor-${tag}@example.invalid`,
      ''
    ].join('\n');

    const upload = await withDbContext(managementContext(organizationId, uploaderId), async (db) =>
      uploadDatatruckCsvImport(db, { organizationId, actorUserId: uploaderId, csvText })
    );
    expect(upload.status).toBe('created');
    expect(upload.invalidCount).toBe(0);

    await expect(withDbContext(managementContext(organizationId, reviewerId), async (db) =>
      reviewDatatruckImportBatch(db, { organizationId, actorUserId: reviewerId, batchId: upload.batchId })
    )).rejects.toThrow(/processed/);
    await expect(withDbContext(managementContext(organizationId, approverId), async (db) =>
      approveDatatruckImportBatch(db, { organizationId, actorUserId: approverId, batchId: upload.batchId })
    )).rejects.toThrow(/processed/);

    const processed = await withDbContext(managementContext(organizationId, uploaderId), async (db) =>
      processDatatruckImportBatch(db, { organizationId, actorUserId: uploaderId, batchId: upload.batchId })
    );
    expect(processed.status).toBe('processed');
    expect(processed.freightCount).toBe(0);

    const reviewed = await withDbContext(managementContext(organizationId, reviewerId), async (db) =>
      reviewDatatruckImportBatch(db, { organizationId, actorUserId: reviewerId, batchId: upload.batchId })
    );
    expect(reviewed.status).toBe('reviewed');
    expect(reviewed.freightCount).toBe(0);

    const approved = await withDbContext(managementContext(organizationId, approverId), async (db) =>
      approveDatatruckImportBatch(db, { organizationId, actorUserId: approverId, batchId: upload.batchId })
    );
    expect(approved.status).toBe('approved');
    expect(approved.freightCount).toBe(0);

    const replayedProcess = await withDbContext(managementContext(organizationId, uploaderId), async (db) =>
      processDatatruckImportBatch(db, { organizationId, actorUserId: uploaderId, batchId: upload.batchId })
    );
    expect(replayedProcess.status).toBe('duplicate');
  });

  it('rejects processing for validation-failed needs_review batches instead of vacuously importing them', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const uploaderId = await createManagementUser(organizationId, tag, 'invalid-uploader', 'company_owner');
    const csvText = [
      'entity_type,external_record_id,gross_amount_cents',
      `freight_transaction,dt-invalid-freight-${tag},10.50`,
      ''
    ].join('\n');

    const upload = await withDbContext(managementContext(organizationId, uploaderId), async (db) =>
      uploadDatatruckCsvImport(db, { organizationId, actorUserId: uploaderId, csvText })
    );
    expect(upload.status).toBe('created');
    expect(upload.invalidCount).toBeGreaterThan(0);

    await expect(withDbContext(managementContext(organizationId, uploaderId), async (db) =>
      processDatatruckImportBatch(db, { organizationId, actorUserId: uploaderId, batchId: upload.batchId })
    )).rejects.toThrow(/validation and duplicate exceptions/);

    const status = await migrationFixtureDb(async (db) => db.query<{ status: string; row_count: string }>(
      `select b.status,count(r.id)::text row_count from integration_import_batches b left join integration_import_rows r on r.batch_id=b.id and r.organization_id=b.organization_id where b.id=$1 group by b.status`,
      [upload.batchId]
    ));
    expect(status.rows[0]).toMatchObject({ status: 'needs_review', row_count: '0' });
  });
});
