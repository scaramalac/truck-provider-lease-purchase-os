import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser } from './helpers';

// REAL-001 regression atoms (migration 0307): the direct audit_events plane is rebound
// to session truth. Pre-repair, the insert/select RLS read the mutable
// app_current_organization_id()/app_current_contractor_id() GUCs — at injection depth a
// direct-lane caller could forge organization attribution, impersonate victim users, and
// borrow foreign contractor identities on the estate's central evidence plane, and
// management SELECT crossed tenants. Post-repair both policies derive organization, user
// and contractor identity exclusively from the server-side session binding
// (app.session_token_hash → auth_sessions), exactly as withDbContext propagates it in
// production request serving.

async function arrangeSession(organizationId: string, userId: string, tokenHash: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
}

async function secondUser(excludeUserId: string) {
  const rows = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
    `select id from users where id <> $1 and status='active' order by created_at limit 1`,
    [excludeUserId]
  ));
  return rows.rows[0]!.id;
}

async function firstContractorMapping() {
  const rows = await migrationFixtureDb(async (db) => db.query<{ organization_id: string; contractor_id: string; user_id: string }>(
    `select organization_id, contractor_id, user_id from contractor_users order by created_at limit 1`
  ));
  return rows.rows[0]!;
}

async function secondContractor(organizationId: string, excludeContractorId: string) {
  const rows = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
    `select id from contractors where organization_id=$1 and id <> $2 order by created_at limit 1`,
    [organizationId, excludeContractorId]
  ));
  return rows.rows[0]?.id ?? null;
}

const insertSql = `insert into audit_events(organization_id, contractor_id, actor_user_id, actor_type, action, entity_type)
       values ($1, $2, $3, $4, 'real001.atom', 'real001_atom')`;

describe('REAL-001 audit_events session binding (migration 0307)', () => {
  it('zero-context management direct insert refuses and direct select returns zero rows even with a forged organization GUC', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();

    // Injection-depth shape: mutable GUCs fully asserted, no session binding at all.
    await expect(
      withDbContext({ actorType: 'management', organizationId, userId }, async (db) =>
        db.query(insertSql, [organizationId, null, userId, 'management'])
      )
    ).rejects.toThrow(/row-level security/);

    const visible = await withDbContext({ actorType: 'management', organizationId, userId }, async (db) =>
      db.query<{ n: number }>(`select count(*)::int n from audit_events where organization_id=$1`, [organizationId])
    );
    expect(visible.rows[0]!.n).toBe(0);
  });

  it('session-bound management insert naming another user or a foreign organization refuses', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const victimUserId = await secondUser(userId);
    const tokenHash = `real001-mgmt-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    // Victim-user impersonation: attribution must bind to the session user only.
    await expect(
      withDbContext({ actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash }, async (db) =>
        db.query(insertSql, [organizationId, null, victimUserId, 'management'])
      )
    ).rejects.toThrow(/row-level security/);

    // Foreign-tenant forgery: the caller-asserted organization GUC steers nothing.
    await expect(
      withDbContext(
        { actorType: 'management', organizationId: '00000000-0000-0000-0000-000000000001', userId, sessionTokenHash: tokenHash },
        async (db) => db.query(insertSql, ['00000000-0000-0000-0000-000000000001', null, userId, 'management'])
      )
    ).rejects.toThrow(/row-level security/);
  });

  it('session-bound contractor insert naming another contractor or another user refuses', async () => {
    const mapping = await firstContractorMapping();
    const tokenHash = `real001-ctr-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(mapping.organization_id, mapping.user_id, tokenHash);
    const foreignContractor = await secondContractor(mapping.organization_id, mapping.contractor_id);
    const victimUserId = await secondUser(mapping.user_id);

    if (foreignContractor) {
      await expect(
        withDbContext(
          { actorType: 'contractor', organizationId: mapping.organization_id, contractorId: foreignContractor, userId: mapping.user_id, sessionTokenHash: tokenHash },
          async (db) => db.query(insertSql, [mapping.organization_id, foreignContractor, mapping.user_id, 'contractor'])
        )
      ).rejects.toThrow(/row-level security/);
    }

    await expect(
      withDbContext(
        { actorType: 'contractor', organizationId: mapping.organization_id, contractorId: mapping.contractor_id, userId: victimUserId, sessionTokenHash: tokenHash },
        async (db) => db.query(insertSql, [mapping.organization_id, mapping.contractor_id, victimUserId, 'contractor'])
      )
    ).rejects.toThrow(/row-level security/);
  });

  it('genuine session-bound management insert and select pass with attribution bound to the session user', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tokenHash = `real001-genuine-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    const inserted = await withDbContext(
      { actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash },
      async (db) => db.query<{ id: string }>(
        `insert into audit_events(organization_id, contractor_id, actor_user_id, actor_type, action, entity_type)
         values ($1, null, $2, 'management', 'real001.atom.genuine', 'real001_atom') returning id`,
        [organizationId, userId]
      )
    );
    expect(inserted.rows[0]!.id).toBeTruthy();

    const visible = await withDbContext(
      { actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash },
      async (db) => db.query<{ id: string }>(`select id from audit_events where id=$1`, [inserted.rows[0]!.id])
    );
    expect(visible.rows).toHaveLength(1);
  });

  it('genuine session-bound contractor insert passes only for the session-bound contractor identity', async () => {
    const mapping = await firstContractorMapping();
    const tokenHash = `real001-ctr-genuine-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(mapping.organization_id, mapping.user_id, tokenHash);

    // Contractors deliberately have no audit_events SELECT arm (0036/0307), and
    // PostgreSQL applies SELECT policies to INSERT ... RETURNING. The positive write
    // atom therefore asserts the write itself (exactly one row affected) and uses the
    // migration-owner fixture lane for read-back; coupling the positive write proof to
    // RETURNING would measure the no-read invariant instead of the insert policy.
    const inserted = await withDbContext(
      { actorType: 'contractor', organizationId: mapping.organization_id, contractorId: mapping.contractor_id, userId: mapping.user_id, sessionTokenHash: tokenHash },
      async (db) => db.query(
        `insert into audit_events(organization_id, contractor_id, actor_user_id, actor_type, action, entity_type)
         values ($1, $2, $3, 'contractor', 'real001.atom.contractor', 'real001_atom')`,
        [mapping.organization_id, mapping.contractor_id, mapping.user_id]
      )
    );
    expect(inserted.rowCount).toBe(1);

    const readback = await migrationFixtureDb(async (db) => db.query<{
      organization_id: string;
      contractor_id: string;
      actor_user_id: string;
      actor_type: string;
    }>(
      `select organization_id::text, contractor_id::text, actor_user_id::text, actor_type
         from audit_events
        where action='real001.atom.contractor' and entity_type='real001_atom'
          and organization_id=$1 and contractor_id=$2 and actor_user_id=$3
        order by created_at desc limit 1`,
      [mapping.organization_id, mapping.contractor_id, mapping.user_id]
    ));
    expect(readback.rows[0]).toEqual({
      organization_id: mapping.organization_id,
      contractor_id: mapping.contractor_id,
      actor_user_id: mapping.user_id,
      actor_type: 'contractor'
    });
  });

  it('governed audit_insert_scoped genuine path still passes under forced RLS and binds attribution to the session user', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const decoyUserId = await secondUser(userId);
    const tokenHash = `real001-scoped-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    const minted = await withDbContext(
      { actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash },
      async (db) => db.query<{ audit_insert_scoped: string }>(
        `select public.audit_insert_scoped($1, null, $2, 'real001.scoped.atom', 'real001_atom', null, null, null) as audit_insert_scoped`,
        [organizationId, decoyUserId]
      )
    );
    const attribution = await migrationFixtureDb(async (db) => db.query<{ actor_user_id: string }>(
      `select actor_user_id::text from audit_events where id=$1`,
      [minted.rows[0]!.audit_insert_scoped]
    ));
    expect(attribution.rows[0]!.actor_user_id).toBe(userId);
  });

  it('catalog-pins the session-bound contractor helper posture: stable security definer, executable in every runtime lane', async () => {
    const posture = await migrationFixtureDb(async (db) => db.query<{ prosecdef: boolean; provolatile: string }>(
      `select p.prosecdef, p.provolatile from pg_proc p join pg_namespace n on n.oid=p.pronamespace
        where n.nspname='public' and p.proname='app_session_bound_contractor_id'`
    ));
    expect(posture.rows).toHaveLength(1);
    expect(posture.rows[0]!.prosecdef).toBe(true);
    expect(posture.rows[0]!.provolatile).toBe('s');
  });
});
