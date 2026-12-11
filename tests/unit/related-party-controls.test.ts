import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { firstOrganization } from './helpers';

describe('related-party financing control matrix', () => {
  it('keeps Equipment Group affiliation execution-blocking until complete evidence and counsel-approved controls exist', async () => {
    const organizationId = await firstOrganization();
    const row = await systemDb(async (db) => db.query<{
      id: string; execution_blocking: boolean; common_control: boolean | null; decision_independence: boolean | null; counsel_review_status: string;
    }>(
      `select id,execution_blocking,common_control,decision_independence,counsel_review_status from conflict_of_interest_register where organization_id=$1 and related_party='Equipment Group LLC' limit 1`,
      [organizationId]
    ));
    expect(row.rows[0]).toMatchObject({ execution_blocking: true, common_control: null, decision_independence: null, counsel_review_status: 'unreviewed' });
    await expect(systemDb(async (db) => db.query(
      `update conflict_of_interest_register set execution_blocking=false,counsel_review_status='approved_with_controls' where id=$1`,
      [row.rows[0]!.id]
    ))).rejects.toThrow(/conflict_related_party_unblock_requires_evidence/);
    const visible = await withDbContext({ actorType: 'management', organizationId }, async (db) => db.query(`select id from conflict_of_interest_register where id=$1`, [row.rows[0]!.id]));
    expect(visible.rows).toHaveLength(1);
    const contractorVisible = await withDbContext({ actorType: 'contractor', organizationId, contractorId: row.rows[0]!.id }, async (db) => db.query(`select id from conflict_of_interest_register where id=$1`, [row.rows[0]!.id]));
    expect(contractorVisible.rows).toHaveLength(0);
  });
});
