import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { withDbContext, systemDb } from '@/lib/db';
import { firstOrganization } from './helpers';

// P1-SEC-4 regression pin: contractor matrix-artifact reads must be contract-scoped,
// never organization-wide. Two contractors in one organization — contractor A must not
// read the matrix artifact belonging to contractor B's contract. Written because the
// 0255 truncation phantom demonstrated that matrix tests passed WITHOUT probing the
// narrowing semantics — this suite exists so the policy cannot silently revert.

describe('P1-SEC-4: contractor matrix-artifact isolation', () => {
  it('contractor reads are confined to own contracts; horizontal reads return nothing', async () => {
    const fixture = await migrationFixtureDb(async (db) => {
      const orgId = await firstOrganization();
      const cA = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`, [orgId, `SEC4 Contractor A ${Date.now()}`]);
      const cB = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`, [orgId, `SEC4 Contractor B ${Date.now()}`]);
      const source = await db.query<{ id: string; config_version_id: string }>(`select id, config_version_id from contract_instances where organization_id=$1 order by created_at limit 1`, [orgId]);
      if (!source.rows[0]!) throw new Error('seed contract instance required for shape reference');
      // contract instances for each contractor, cloned shape from seed
      const seedRow = await db.query<{ config_version_id: string; contract_package_version: string }>(`select config_version_id, contract_package_version from contract_instances where organization_id=$1 and id=$2`, [orgId, source.rows[0]!.id]);
      const ciA = await db.query<{ id: string }>(
        `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,synthetic) values($1,$2,$3,$4,true) returning id`,
        [orgId, cA.rows[0]!.id, seedRow.rows[0]!.config_version_id, seedRow.rows[0]!.contract_package_version]
      );
      const ciB = await db.query<{ id: string }>(
        `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,synthetic) values($1,$2,$3,$4,true) returning id`,
        [orgId, cB.rows[0]!.id, seedRow.rows[0]!.config_version_id, seedRow.rows[0]!.contract_package_version]
      );
      // artifact on B's contract
      const hash = 'a'.repeat(64);
      await db.query(
        `insert into transaction_related_party_matrix_artifacts(organization_id,contract_instance_id,version,canonical_json,content_sha256,synthetic)
         values($1,$2,1,'{"probe":true}',$3,true)`,
        [orgId, ciB.rows[0]!.id, hash]
      );
      return { orgId, contractorAId: cA.rows[0]!.id, contractorBId: cB.rows[0]!.id, contractAId: ciA.rows[0]!.id, contractBId: ciB.rows[0]!.id };
    });
    const { orgId, contractorAId, contractorBId } = fixture;
    try {
      // contractor A's lane: B's artifact invisible
      const aView = await withDbContext({ actorType: 'contractor', organizationId: orgId, contractorId: contractorAId }, async (db) =>
        db.query<{ count: string }>(`select count(*)::text count from transaction_related_party_matrix_artifacts where organization_id=$1`, [orgId])
      );
      expect(aView.rows[0]!?.count, 'contractor A must not see contractor B matrix artifacts — horizontal read regression').toBe('0');
      // contractor B's lane: own artifact visible (read access usefully present, not uselessly locked)
      const bView = await withDbContext({ actorType: 'contractor', organizationId: orgId, contractorId: contractorBId }, async (db) =>
        db.query<{ count: string }>(`select count(*)::text count from transaction_related_party_matrix_artifacts where organization_id=$1`, [orgId])
      );
      expect(bView.rows[0]!?.count, 'contractor B must see own contract matrix artifacts').toBe('1');
      // management lane: org-wide visibility retained (management is the review actor)
      const mView = await withDbContext({ actorType: 'management', organizationId: orgId }, async (db) =>
        db.query<{ count: string }>(`select count(*)::text count from transaction_related_party_matrix_artifacts where organization_id=$1`, [orgId])
      );
      expect(Number(mView.rows[0]!?.count ?? '0'), 'management org-scope visibility retained').toBeGreaterThanOrEqual(1);
    } finally {
      await systemDb(async (db) => {
        await db.query(`delete from transaction_related_party_matrix_artifacts where organization_id=$1 and contract_instance_id=$2`, [fixture.orgId, fixture.contractBId]).catch(() => {});
      });
      await migrationFixtureDb(async (db) => {
        await db.query(`delete from transaction_related_party_matrix_artifacts where organization_id=$1`, [fixture.orgId]).catch(() => {});
        await db.query(`delete from contract_instances where organization_id=$1 and id in ($2,$3)`, [fixture.orgId, fixture.contractAId, fixture.contractBId]).catch(() => {});
        await db.query(`delete from contractors where organization_id=$1 and id in ($2,$3)`, [fixture.orgId, fixture.contractorAId, fixture.contractorBId]).catch(() => {});
      });
    }
  });
});
