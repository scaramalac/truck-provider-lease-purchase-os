import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb, migrationOwnerDbClient } from '@/scripts/fixture-db';
import { approveReconciliationExceptionAction, approveSettlementAction } from '@/lib/actions/settlements';
import { arrangeAndActivateActorSession, firstOrganization, firstUser, suffix } from './helpers';

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requirePermission: mocks.requirePermission
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

// 0307-genus harness completion: the actions under test write audit_events through
// production-correct paths whose post-0307 insert policy derives actor identity from the
// server-side session binding. The guard mock fabricates the in-process session object,
// but the DB derivation infrastructure is real — so the suite arranges exactly what
// production login provides: a real auth_sessions row plus the served cookie token.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

function mockManagementContext(organizationId: string, userId: string) {
  mocks.requirePermission.mockImplementation(async () => ({
    session: { userId },
    organizationId,
    permissions: new Set(['settlement.approve']),
    roles: ['financial_controller'],
    contractorIds: []
  }));
}

async function createFixture(tag: string, reconciliationStatus: 'open' | 'exception' | 'matched') {
  const organizationId = await firstOrganization();
  const actorUserId = await firstUser();
  // P1-SEC-1 cascade: arrangement on the migration-owner fixture lane — runtime lanes
  // hold no evidence-insert authority post-repair.
  const seedStepUp = migrationFixtureDb(async (fdb) => {
    for (const actionClass of ['financial_approval', 'legal_execution', 'administrative_configuration']) {
      await fdb.query('insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,$3,$4)', [organizationId, actorUserId, actionClass, 'totp']);
    }
  });
  await seedStepUp;
  // 0307-genus harness completion: real server-side session binding for the actor,
  // exactly as production login provides, activated in the harness cookie jar.
  await arrangeAndActivateActorSession(organizationId, actorUserId);
  return systemDb(async (db) => {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [organizationId, `Synthetic Reconciliation Approval ${tag}`]
    );
    const contractorId = contractor.rows[0]!.id;
    const legalEntity = await db.query<{ id: string }>(
      `select id from legal_entities where organization_id=$1 order by created_at limit 1`,
      [organizationId]
    );
    if (!legalEntity.rows[0]) throw new Error('seed legal entity missing');
    const statement = await db.query<{ id: string }>(
      `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,gross_linehaul_cents,accessorial_pass_through_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents,source_type,source_reference,synthetic)
       values($1,$2,date '2026-04-01',date '2026-04-07','draft',100000,0,77000,0,77000,'synthetic_test',$3,true) returning id`,
      [organizationId, contractorId, `${tag}-settlement`]
    );
    const statementId = statement.rows[0]!.id;
    const reconciliation = await db.query<{ id: string }>(
      `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,settlement_statement_id,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status)
       values($1,$2,'settlement_source_to_statement',$3,date '2026-04-01',date '2026-04-07',100000,99500,$4) returning id`,
      [organizationId, legalEntity.rows[0]!.id, statementId, reconciliationStatus]
    );
    return { organizationId, actorUserId, contractorId, legalEntityId: legalEntity.rows[0]!.id, statementId, reconciliationId: reconciliation.rows[0]!.id };
  });
}

async function reconciliationState(fixture: { organizationId: string; reconciliationId: string }) {
  return systemDb(async (db) => db.query<{
    status: string;
    approved_by: string | null;
    approved_exception_reason: string | null;
    approved_exception_at: string | null;
  }>(
    `select status,approved_by::text,approved_exception_reason,approved_exception_at::text
       from reconciliation_records where organization_id=$1 and id=$2`,
    [fixture.organizationId, fixture.reconciliationId]
  )).then((result) => result.rows[0]);
}

async function settlementStatus(fixture: { organizationId: string; statementId: string }) {
  return systemDb(async (db) => db.query<{ status: string; approved_by: string | null }>(
    `select status,approved_by::text from settlement_statements where organization_id=$1 and id=$2`,
    [fixture.organizationId, fixture.statementId]
  )).then((result) => result.rows[0]);
}

describe('settlement approval reconciliation hard-block', () => {
  beforeEach(() => {
    mocks.requirePermission.mockReset();
  });

  it.each(['open', 'exception'] as const)('hard-blocks approval while a linked reconciliation row is %s and permits a machine-matched row', async (status) => {
    const tag = suffix();
    const fixture = await createFixture(tag, status);
    mockManagementContext(fixture.organizationId, fixture.actorUserId);

    await expect(approveSettlementAction(form({ settlementId: fixture.statementId }))).rejects.toThrow('redirect:/settlements?error=reconciliation-unresolved');
    expect(await settlementStatus(fixture)).toEqual({ status: 'draft', approved_by: null });

    const matchedFixture = await createFixture(`${tag}-matched`, 'matched');
    mockManagementContext(matchedFixture.organizationId, matchedFixture.actorUserId);
    await expect(approveSettlementAction(form({ settlementId: matchedFixture.statementId }))).rejects.toThrow(/redirect:\/settlements\?approved=[0-9a-f-]{36}/);
    expect(await settlementStatus(matchedFixture)).toEqual({ status: 'approved', approved_by: matchedFixture.actorUserId });
  });

  it('stores mandatory attributed exception disposition, audits it, and then permits settlement approval', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag, 'exception');
    mockManagementContext(fixture.organizationId, fixture.actorUserId);
    const dispositionReason = `Human review ${tag}: source fuel import arrived late; ledger total verified against carrier control sheet`;

    await expect(approveReconciliationExceptionAction(form({
      reconciliationId: fixture.reconciliationId,
      dispositionReason
    }))).rejects.toThrow(/redirect:\/settlements\?reconciliationException=[0-9a-f-]{36}/);

    const disposition = await reconciliationState(fixture);
    expect(disposition).toMatchObject({
      status: 'approved_exception',
      approved_by: fixture.actorUserId,
      approved_exception_reason: dispositionReason
    });
    expect(disposition?.approved_exception_at).toBeTruthy();

    const audit = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from audit_events
        where organization_id=$1 and entity_type='reconciliation_record' and entity_id=$2 and action='settlement.reconciliation_exception_approved' and actor_user_id=$3`,
      [fixture.organizationId, fixture.reconciliationId, fixture.actorUserId]
    ));
    expect(audit.rows[0]?.count).toBe('1');

    await expect(approveSettlementAction(form({ settlementId: fixture.statementId }))).rejects.toThrow(/redirect:\/settlements\?approved=[0-9a-f-]{36}/);
    expect(await settlementStatus(fixture)).toEqual({ status: 'approved', approved_by: fixture.actorUserId });
  });

  it('rejects a reason-less exception disposition without mutation or audit evidence', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag, 'exception');
    mockManagementContext(fixture.organizationId, fixture.actorUserId);

    await expect(approveReconciliationExceptionAction(form({
      reconciliationId: fixture.reconciliationId,
      dispositionReason: '   '
    }))).rejects.toThrow('redirect:/settlements?error=reconciliation-disposition-reason-required');

    expect(await reconciliationState(fixture)).toMatchObject({
      status: 'exception',
      approved_by: null,
      approved_exception_reason: null,
      approved_exception_at: null
    });
    const audit = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from audit_events
        where organization_id=$1 and entity_type='reconciliation_record' and entity_id=$2 and action='settlement.reconciliation_exception_approved'`,
      [fixture.organizationId, fixture.reconciliationId]
    ));
    expect(audit.rows[0]?.count).toBe('0');
  });

  it('database controls reject missing reasons and forged actor identity and make accepted dispositions immutable', async () => {
    const tag = suffix();
    const fixture = await createFixture(tag, 'exception');
    const reason = `Direct database control ${tag}: reconciled late source import`;

    await expect(withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.actorUserId }, async (db) => db.query(
      `update reconciliation_records
          set status='approved_exception',approved_by=$1,approved_exception_at=now()
        where organization_id=$2 and id=$3`,
      [fixture.actorUserId, fixture.organizationId, fixture.reconciliationId]
    ))).rejects.toThrow(/require reason, actor, and timestamp|approved_exception_disposition_ck/);

    await expect(withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: randomUUID() }, async (db) => db.query(
      `update reconciliation_records
          set status='approved_exception',approved_by=$1,approved_exception_reason=$2,approved_exception_at=now()
        where organization_id=$3 and id=$4`,
      [fixture.actorUserId, reason, fixture.organizationId, fixture.reconciliationId]
    ))).rejects.toThrow(/must match authenticated user context/);

    await withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.actorUserId }, async (db) => db.query(
      `update reconciliation_records
          set status='approved_exception',approved_by=$1,approved_exception_reason=$2,approved_exception_at=now()
        where organization_id=$3 and id=$4`,
      [fixture.actorUserId, reason, fixture.organizationId, fixture.reconciliationId]
    ));
    expect(await reconciliationState(fixture)).toMatchObject({
      status: 'approved_exception',
      approved_by: fixture.actorUserId,
      approved_exception_reason: reason
    });

    await expect(systemDb(async (db) => db.query(
      `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,settlement_statement_id,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status,approved_by,approved_exception_reason,approved_exception_at)
       values($1,$2,'settlement_source_to_statement',$3,date '2026-04-01',date '2026-04-07',100000,100000,'approved_exception',$4,$5,now())`,
      [fixture.organizationId, fixture.legalEntityId, fixture.statementId, fixture.actorUserId, `${reason} system-forge`]
    ))).rejects.toThrow(/require management actor context/);

    await migrationOwnerDbClient(async (db) => {
      await db.query('begin');
      try {
        const restored = await db.query<{ id: string }>(
          `insert into reconciliation_records(organization_id,legal_entity_id,reconciliation_type,settlement_statement_id,period_start,period_end,source_control_total_cents,ledger_control_total_cents,status,approved_by,approved_exception_reason,approved_exception_at)
           values($1,$2,'settlement_source_to_statement',$3,date '2026-04-01',date '2026-04-07',100000,100000,'approved_exception',$4,$5,now()) returning id`,
          [fixture.organizationId, fixture.legalEntityId, fixture.statementId, fixture.actorUserId, `${reason} migration-restore`]
        );
        expect(restored.rows).toHaveLength(1);
      } finally {
        await db.query('rollback');
      }
    });

    await expect(withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.actorUserId }, async (db) => db.query(
      `update reconciliation_records set approved_exception_reason=$1 where organization_id=$2 and id=$3`,
      [`${reason} mutated`, fixture.organizationId, fixture.reconciliationId]
    ))).rejects.toThrow(/immutable/);

    await expect(withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.actorUserId }, async (db) => db.query(
      `update reconciliation_records set settlement_statement_id=null where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.reconciliationId]
    ))).rejects.toThrow(/control evidence is immutable/);

    await expect(withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.actorUserId }, async (db) => db.query(
      `delete from reconciliation_records where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.reconciliationId]
    ))).rejects.toThrow(/append-only control evidence/);
  });
});
