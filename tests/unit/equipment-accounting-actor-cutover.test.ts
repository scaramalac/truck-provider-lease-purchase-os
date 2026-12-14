import '../load-env-helper';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { hashToken, randomToken } from '@/lib/crypto';
import { postEquipmentGroupJournal } from '@/lib/finance/equipment-group-accounting';
import { suffix } from './helpers';

async function createIsolatedLedgerOrganization(db: PoolClient, tag: string) {
  const organization = await db.query<{ id: string }>(
    `insert into organizations(legal_name,organization_type,status) values($1,'operating_company','active') returning id`,
    [`Synthetic Equipment Actor Organization ${tag}`]
  );
  const organizationId = organization.rows[0]!.id;
  const entity = await db.query<{ id: string }>(
    `insert into legal_entities(organization_id,legal_name,entity_type) values($1,'Equipment Group LLC','equipment_provider_or_financing_party_unverified') returning id`,
    [organizationId]
  );
  const legalEntityId = entity.rows[0]!.id;
  for (const [code, name] of [['1000', 'Cash'], ['1300', 'Equipment inventory']] as const) {
    const chart = await db.query<{ id: string }>(
      `insert into chart_of_accounts(organization_id,legal_entity_id,code,name,account_type,normal_balance) values($1,$2,$3,$4,'asset','debit') returning id`,
      [organizationId, legalEntityId, code, name]
    );
    await db.query(
      `insert into ledger_accounts(organization_id,chart_account_id,legal_entity_id,name) values($1,$2,$3,$4)`,
      [organizationId, chart.rows[0]!.id, legalEntityId, name]
    );
  }
  await db.query(
    `insert into accounting_periods(organization_id,legal_entity_id,period_start,period_end,status) values($1,$2,date '2026-01-01',date '2026-01-31','open')`,
    [organizationId, legalEntityId]
  );
  return { organizationId, legalEntityId };
}

async function insertActor(db: PoolClient, input: { organizationId: string; tag: string; label: string; roleCode: string; createdAt: string; status?: string; revoked?: boolean; scopeType?: 'organization' | 'contractor' | 'equipment' | 'legal_entity'; scopeId?: string | null }) {
  const user = await db.query<{ id: string }>(
    `insert into users(email,full_name,status,mfa_required,created_at,updated_at)
     values($1,$2,$3,false,$4::timestamptz,$4::timestamptz) returning id`,
    [`synthetic.equipment.actor.${input.label}.${input.tag}@example.invalid`, `Synthetic equipment actor ${input.label} ${input.tag}`, input.status ?? 'active', input.createdAt]
  );
  const userId = user.rows[0]!.id;
  await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`, [input.organizationId, userId]);
  const scopeType = input.scopeType ?? 'organization';
  await db.query(
    `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id,revoked_at) values($1,$2,$3,$4,$5,$6)`,
    [input.organizationId, userId, input.roleCode, scopeType, scopeType === 'organization' ? (input.scopeId === undefined ? input.organizationId : input.scopeId) : input.scopeId ?? null, input.revoked ? new Date().toISOString() : null]
  );
  return userId;
}

function journalInput(input: { organizationId: string; actorUserId: string; sourceReference: string; sessionTokenHash?: string | null }) {
  return {
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    sessionTokenHash: input.sessionTokenHash ?? null,
    entryDate: '2026-01-15',
    sourceReference: input.sourceReference,
    memo: 'Synthetic equipment actor projection conformance posting',
    lines: [
      { accountCode: '1300', debitCents: 100, memo: 'Equipment inventory conformance debit' },
      { accountCode: '1000', creditCents: 100, memo: 'Cash conformance credit' }
    ]
  };
}

describe('equipment accounting actor authority cutover', () => {
  it('resolves deterministic permissioned surrogate actors through the governed projection in an exact system organization context', async () => {
    const tag = suffix();
    const fixture = await systemDb(async (db) => {
      const ledgerOrganization = await createIsolatedLedgerOrganization(db, tag);
      const organizationId = ledgerOrganization.organizationId;
      const baseTime = Date.UTC(2019, 0, 1) + (Number.parseInt(tag, 16) % 1_000_000) * 1000;
      const timestamp = (offsetSeconds: number) => new Date(baseTime + offsetSeconds * 1000).toISOString();
      const scopedOlderId = await insertActor(db, { organizationId, tag, label: 'scopedolder', roleCode: 'accounting', createdAt: timestamp(0), scopeType: 'legal_entity', scopeId: ledgerOrganization.legalEntityId });
      const revokedOlderId = await insertActor(db, { organizationId, tag, label: 'revokedolder', roleCode: 'accounting', createdAt: timestamp(10), revoked: true });
      const inactiveOlderId = await insertActor(db, { organizationId, tag, label: 'inactiveolder', roleCode: 'accounting', createdAt: timestamp(20), status: 'suspended' });
      const preparerId = await insertActor(db, { organizationId, tag, label: 'preparer', roleCode: 'accounting', createdAt: timestamp(30) });
      const posterId = await insertActor(db, { organizationId, tag, label: 'poster', roleCode: 'accounting', createdAt: timestamp(40) });
      const initiatorId = await insertActor(db, { organizationId, tag, label: 'initiator', roleCode: 'financial_controller', createdAt: timestamp(50) });
      return { organizationId, scopedOlderId, revokedOlderId, inactiveOlderId, preparerId, posterId, initiatorId };
    }, process.env.MIGRATION_DATABASE_URL);

    const organizationId = fixture.organizationId;
    const sourceReference = `equipment-actor-projection-${tag}`;
    const journalEntryId = await withDbContext({ actorType: 'system', organizationId }, async (db) => postEquipmentGroupJournal(db, journalInput({ organizationId, actorUserId: fixture.initiatorId, sourceReference })));
    expect(journalEntryId).toBeTruthy();

    const posted = await systemDb(async (db) => db.query<{ prepared_by: string; approved_by: string; posted_by: string; synthetic_actor_assignment: boolean }>(
      `select pb.prepared_by,pb.approved_by,je.posted_by,pb.synthetic_actor_assignment
         from posting_batches pb
         join journal_entries je on je.posting_batch_id=pb.id and je.organization_id=pb.organization_id
        where pb.organization_id=$1 and pb.source_reference=$2`,
      [organizationId, sourceReference]
    ));
    expect(posted.rows[0]).toMatchObject({
      prepared_by: fixture.preparerId,
      approved_by: fixture.initiatorId,
      posted_by: fixture.posterId,
      synthetic_actor_assignment: true
    });
    expect([fixture.scopedOlderId, fixture.revokedOlderId, fixture.inactiveOlderId]).not.toContain(posted.rows[0]!.prepared_by);
    expect([fixture.scopedOlderId, fixture.revokedOlderId, fixture.inactiveOlderId]).not.toContain(posted.rows[0]!.posted_by);
  });

  it('uses the explicit management session token hash and rejects a wrong hash before mutation', async () => {
    const tag = suffix();
    const fixture = await systemDb(async (db) => {
      const organizationId = (await createIsolatedLedgerOrganization(db, tag)).organizationId;
      const preparerId = await insertActor(db, { organizationId, tag, label: 'mgmtpreparer', roleCode: 'accounting', createdAt: '2020-01-01T00:00:00Z' });
      const posterId = await insertActor(db, { organizationId, tag, label: 'mgmtposter', roleCode: 'accounting', createdAt: '2020-01-02T00:00:00Z' });
      const initiatorId = await insertActor(db, { organizationId, tag, label: 'mgmtinitiator', roleCode: 'financial_controller', createdAt: '2020-01-03T00:00:00Z' });
      const token = randomToken(32);
      await db.query(
        `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
         values($1,$2,true,now()+interval '2 hours',$3)`,
        [initiatorId, hashToken(token), organizationId]
      );
      return { organizationId, preparerId, posterId, initiatorId, token };
    }, process.env.MIGRATION_DATABASE_URL);

    const sourceReference = `equipment-actor-management-${tag}`;
    await withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) => postEquipmentGroupJournal(db, journalInput({
      organizationId: fixture.organizationId,
      actorUserId: fixture.initiatorId,
      sourceReference,
      sessionTokenHash: hashToken(fixture.token)
    })));
    const posted = await systemDb(async (db) => db.query<{ prepared_by: string; posted_by: string }>(
      `select pb.prepared_by,je.posted_by
         from posting_batches pb
         join journal_entries je on je.posting_batch_id=pb.id and je.organization_id=pb.organization_id
        where pb.organization_id=$1 and pb.source_reference=$2`,
      [fixture.organizationId, sourceReference]
    ));
    expect(posted.rows[0]).toMatchObject({ prepared_by: fixture.preparerId, posted_by: fixture.posterId });

    const wrongSourceReference = `equipment-actor-wrong-token-${tag}`;
    await expect(
      withDbContext({ actorType: 'management', organizationId: fixture.organizationId }, async (db) => postEquipmentGroupJournal(db, journalInput({
        organizationId: fixture.organizationId,
        actorUserId: fixture.initiatorId,
        sourceReference: wrongSourceReference,
        sessionTokenHash: hashToken(randomToken(32))
      })))
    ).rejects.toThrow(/actor separation unavailable/);
    const mutations = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from posting_batches where organization_id=$1 and source_reference=$2`,
      [fixture.organizationId, wrongSourceReference]
    ));
    expect(mutations.rows[0]!.count).toBe('0');
  });

  it('fails closed before mutation when the controlled-system lane is not exactly organization-scoped', async () => {
    const tag = suffix();
    const { organizationId, actorUserId } = await systemDb(async (db) => {
      const organizationId = (await createIsolatedLedgerOrganization(db, tag)).organizationId;
      const actorUserId = await insertActor(db, { organizationId, tag, label: 'unscopedinitiator', roleCode: 'financial_controller', createdAt: '2020-01-01T00:00:00Z' });
      return { organizationId, actorUserId };
    }, process.env.MIGRATION_DATABASE_URL);
    const sourceReference = `equipment-actor-unscoped-${tag}`;

    await expect(
      withDbContext({ actorType: 'system' }, async (db) => postEquipmentGroupJournal(db, journalInput({ organizationId, actorUserId, sourceReference })))
    ).rejects.toThrow(/actor separation unavailable/);

    const mutations = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from posting_batches where organization_id=$1 and source_reference=$2`,
      [organizationId, sourceReference]
    ));
    expect(mutations.rows[0]!.count).toBe('0');
  });
});
