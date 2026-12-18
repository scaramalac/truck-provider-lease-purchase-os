import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, suffix } from './helpers';

describe('controlled settlement-dispute lifecycle evidence write', () => {
  it('permits the narrow governed contractor function while denying direct contractor lifecycle inserts', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    const fixture = await migrationFixtureDb(async (db) => {
      const contractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,status,synthetic)
         values($1,$2,'active',true) returning id`,
        [organizationId, `Controlled Dispute Contractor ${tag}`]
      );
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required)
         values($1,$2,'active',false) returning id`,
        [`controlled-dispute-${tag}@example.invalid`, `Controlled Dispute Contractor ${tag}`]
      );
      await db.query(
        `insert into contractor_users(organization_id,contractor_id,user_id,portal_status)
         values($1,$2,$3,'active')`,
        [organizationId, contractor.rows[0]!.id, user.rows[0]!.id]
      );
      return { contractor_id: contractor.rows[0]!.id, user_id: user.rows[0]!.id };
    });

    const result = await withDbContext({ actorType: 'contractor', organizationId, contractorId: fixture.contractor_id, userId: fixture.user_id }, async (db) => {
      const dispute = await db.query<{ id: string }>(
        `insert into contractor_disputes(organization_id,contractor_id,category,subject,description,priority,confidential,submitted_by)
         values($1,$2,'settlement',$3,$4,'normal',true,$5) returning id`,
        [organizationId, fixture.contractor_id, `controlled dispute probe ${tag}`, `controlled dispute probe description ${tag}`, fixture.user_id]
      );
      const disputeId = dispute.rows[0]!.id;
      const lifecycle = await db.query<{ id: string }>(
        `select public.contractor_record_settlement_dispute_lifecycle_event($1,$2,$3,$4) id`,
        [organizationId, fixture.contractor_id, fixture.user_id, disputeId]
      );
      await db.query('savepoint mismatched_actor_lifecycle_write_probe');
      let mismatchedActorError = '';
      try {
        await db.query<{ id: string }>(
          `select public.contractor_record_settlement_dispute_lifecycle_event($1,$2,$3,$4) id`,
          [organizationId, fixture.contractor_id, '00000000-0000-0000-0000-000000000000', disputeId]
        );
      } catch (error) {
        mismatchedActorError = error instanceof Error ? error.message : String(error);
        await db.query('rollback to savepoint mismatched_actor_lifecycle_write_probe');
      }
      if (!/actor scope/.test(mismatchedActorError)) throw new Error(`mismatched actor probe did not fail closed: ${mismatchedActorError || 'unexpected success'}`);
      let directInsertError = '';
      await db.query('savepoint direct_lifecycle_write_probe');
      try {
        await db.query(
          `insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload)
           values($1,$2,$3,'settlement_dispute','{}'::jsonb)`,
          [organizationId, fixture.contractor_id, fixture.user_id]
        );
      } catch (error) {
        directInsertError = error instanceof Error ? error.message : String(error);
        await db.query('rollback to savepoint direct_lifecycle_write_probe');
      }
      if (!directInsertError) throw new Error('direct contractor lifecycle insert unexpectedly succeeded');
      const persisted = await db.query<{ count: string; dispute_linked: boolean | null }>(
        `select count(*)::text count,bool_or(payload->>'disputeId'=$3::text) dispute_linked
           from contractor_lifecycle_events
          where organization_id=$1 and contractor_id=$2 and event_type='settlement_dispute' and payload->>'disputeId'=$3::text`,
        [organizationId, fixture.contractor_id, disputeId]
      );
      return { lifecycleEventId: lifecycle.rows[0]!.id, directInsertError, persisted: persisted.rows[0]! };
    });

    expect(result.lifecycleEventId).toBeTruthy();
    expect(result.persisted).toEqual({ count: '1', dispute_linked: true });
    expect(result.directInsertError.length).toBeGreaterThan(0);
  });
});
