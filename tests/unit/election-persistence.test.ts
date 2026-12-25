import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { suffix } from './helpers';
import { firstOrganization } from './helpers';
import { persistFinancingElection, loadActiveFinancingElection } from '@/lib/contracts/election-persistence';
import type { FinancingElectionContent } from '@/lib/contracts/financing-election';

function electionContent(contractInstanceId: string, contractorId: string, overrides: Partial<FinancingElectionContent> = {}): FinancingElectionContent {
  return {
    artifactType: 'tp_lp_040_financing_election',
    artifactTemplateVersion: 'tp-lp-040-financing-election-v1',
    contractInstanceId,
    contractorId,
    tractorEquipmentUnitId: null,
    trailerEquipmentUnitId: null,
    structure: 'independent_third_party_financing',
    providerLegalName: 'Synthetic Independent Equipment Lessor LLC',
    providerAddress: '100 Synthetic Lane, Indianapolis IN',
    providerEmail: 'lessor@example.invalid',
    affirmationText: 'I affirmatively elect independent third-party equipment financing.',
    affirmedAt: new Date().toISOString(),
    evidenceReference: 'ELECT-EV-1',
    ...overrides
  };
}

describe('financing election persistence (H0-R1)', () => {
  it('persists an affirmative election and resolves it as the active chain tip', async () => {
    const organizationId = await firstOrganization();
    const userId = await migrationFixtureDb(async (db) => {
      const u = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`, [`synthetic.election.${suffix()}@example.invalid`, 'Synthetic election user']);
      return u.rows[0]!.id;
    });
    await systemDb(async (db) => {
      // dedicated contract instance — reusing a shared one collides with election artifacts
      // created by generation-test fixtures (exactly-one-root invariant).
      const setup = await db.query<{ contractor_id: string; program_id: string; config_version_id: string }>(
        `select c.id contractor_id,po.id program_id,po.config_version_id
           from contractors c join program_options po on po.organization_id=c.organization_id
          where c.organization_id=$1 order by c.created_at limit 1`,
        [organizationId]
      );
      const ins = await db.query<{ id: string }>(
        `insert into contract_instances(organization_id,contractor_id,program_option_id,config_version_id,contract_package_version,transaction_type,status,input_hash,executable,synthetic)
         values($1,$2,$3,$4,'election-persistence-test','counsel_unresolved','draft',repeat('e',64),false,true) returning id`,
        [organizationId, setup.rows[0]!.contractor_id, setup.rows[0]!.program_id, setup.rows[0]!.config_version_id]
      );
      const contractInstanceId = ins.rows[0]!.id;
      const contractorId = setup.rows[0]!.contractor_id;
      const user = { rows: [{ id: userId }] };
      const saved = await persistFinancingElection(db, {
        organizationId,
        content: electionContent(contractInstanceId, contractorId),
        actorUserId: user.rows[0]!.id,
        sessionTokenHash: 'a'.repeat(64)
      });
      expect(saved.canonicalPayloadHash).toMatch(/^[0-9a-f]{64}$/);
      const active = await loadActiveFinancingElection(db, { organizationId, contractInstanceId });
      expect(active!.id).toBe(saved.id);
      expect(active!.structure).toBe('independent_third_party_financing');
      expect(active!.providerLegalName).toBe('Synthetic Independent Equipment Lessor LLC');

      // supersession: a correction becomes the new chain tip; the old row is superseded
      const corrected = await persistFinancingElection(db, {
        organizationId,
        content: electionContent(contractInstanceId, contractorId, { affirmationText: 'Corrected election affirmation.', evidenceReference: 'ELECT-EV-2' }),
        actorUserId: user.rows[0]!.id,
        sessionTokenHash: 'a'.repeat(64),
        supersedesId: saved.id
      });
      const tip = await loadActiveFinancingElection(db, { organizationId, contractInstanceId });
      expect(tip!.id).toBe(corrected.id);

      // a second root election is impossible (exactly-one invariant at the database layer)
      await expect(db.query(
        `insert into contractor_financing_election_artifacts(organization_id,contract_instance_id,contractor_id,structure,actor_user_id,session_token_hash,affirmation_text,artifact_template_version,canonical_payload_hash,evidence_reference)
         values($1,$2,$3,'contractor_owned',$4,'x','y','v',$5,'z')`,
        [organizationId, contractInstanceId, contractorId, user.rows[0]!.id, 'b'.repeat(64)]
      )).rejects.toThrow();
    });
  }, 30_000);

  it('rejects provider-inconsistent elections before write', async () => {
    const organizationId = await firstOrganization();
    const userId2 = await migrationFixtureDb(async (db) => {
      const u = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`, [`synthetic.election.${suffix()}@example.invalid`, 'Synthetic election user']);
      return u.rows[0]!.id;
    });
    await systemDb(async (db) => {
      const contract = await db.query<{ id: string; contractor_id: string }>(`select id,contractor_id from contract_instances where organization_id=$1 and synthetic=true and contractor_id is not null order by created_at desc limit 1`, [organizationId]);
      /* user created outside */
      await expect(persistFinancingElection(db, {
        organizationId,
        content: electionContent(contract.rows[0]!.id, contract.rows[0]!.contractor_id, { providerLegalName: 'Equipment Group LLC' }),
        actorUserId: userId2,
        sessionTokenHash: 'a'.repeat(64)
      })).rejects.toThrow('independent third-party financing cannot name Equipment Group');
    });
  }, 30_000);
});
