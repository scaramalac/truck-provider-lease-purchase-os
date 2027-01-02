import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser, suffix } from './helpers';

// Tranche A regression atoms (migration 0320) for the execution-proven approval_events
// direct-write forgery in lane-evidence/cto/audit-direct-write-probe-2027-01-02.md.
// Pre-repair, mutable app.organization_id and app.user_id GUCs were sufficient to write
// victim-org approval evidence naming a victim user even while the real auth_sessions
// binding selected another organization/user. Post-repair the policy and controlled-actor
// trigger derive management organization/user identity from the server-side session.

const approvalPayloadHash = 'a'.repeat(64);
const evidenceHash = 'b'.repeat(64);
const evidencePayloadHash = 'c'.repeat(64);

async function arrangeSession(organizationId: string, userId: string, tokenHash: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
}

async function arrangeUserInOrganization(organizationId: string, label: string) {
  return migrationFixtureDb(async (db) => {
    const tag = suffix();
    const inserted = await db.query<{ id: string }>(
      `insert into users(email, full_name, status) values($1, $2, 'active') returning id`,
      [`tranche-a-${label}-${tag}@example.invalid`, `Tranche A ${label} ${tag}`]
    );
    const userId = inserted.rows[0]!.id;
    await db.query(
      `insert into organization_memberships(organization_id, user_id, membership_status) values($1, $2, 'active')`,
      [organizationId, userId]
    );
    return userId;
  });
}

async function arrangeMembership(organizationId: string, userId: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into organization_memberships(organization_id, user_id, membership_status) values($1, $2, 'active')
       on conflict (organization_id, user_id) do nothing`,
      [organizationId, userId]
    );
  });
}

// The cross-org atom must reach the RLS boundary rather than stopping at the unrelated
// lifecycle-permission trigger. Arranging the narrowest seeded role carrying
// ancillary.consent.prepare in the foreign tenant isolates tenancy as the axis under test.
async function arrangeForeignApprovalPermission(organizationId: string, userId: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into user_roles(organization_id, user_id, role_code, scope_type, scope_id)
       values($1, $2, 'compliance', 'organization', $1)
       on conflict (organization_id, user_id, role_code, scope_type, scope_id) do nothing`,
      [organizationId, userId]
    );
  });
}

async function secondOrganization(homeOrganizationId: string) {
  const rows = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
    `select id from organizations where id <> $1 order by created_at limit 1`,
    [homeOrganizationId]
  ));
  if (!rows.rows[0]) throw new Error('foreign seed organization missing');
  return rows.rows[0].id;
}

async function firstContractorMapping() {
  const rows = await migrationFixtureDb(async (db) => db.query<{ organization_id: string; contractor_id: string; user_id: string }>(
    `select organization_id, contractor_id, user_id from contractor_users order by created_at limit 1`
  ));
  return rows.rows[0]!;
}

async function insertPreparedApproval(
  db: { query: (sql: string, params?: unknown[]) => Promise<unknown> },
  organizationId: string,
  actorUserId: string,
  sourceReference: string
) {
  return db.query(
    `insert into approval_events(organization_id, subject_type, subject_id, approval_scope, event_type, actor_user_id, source_reference, event_payload_hash)
     values ($1, 'other', $2, 'evidence', 'prepared', $3, $4, $5)`,
    [organizationId, randomUUID(), actorUserId, sourceReference, approvalPayloadHash]
  );
}

describe('tranche A approval_events session binding (migration 0320)', () => {
  it('positive: a session-bound management prepared-event write succeeds and returns session-truth attribution', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tag = suffix();
    const tokenHash = `tranche-a-positive-${tag}`;
    await arrangeSession(organizationId, userId, tokenHash);

    const inserted = await withDbContext(
      { actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash },
      async (db) => db.query<{ id: string; organization_id: string; actor_user_id: string }>(
        `insert into approval_events(organization_id, subject_type, subject_id, approval_scope, event_type, actor_user_id, source_reference, event_payload_hash)
         values ($1, 'other', $2, 'evidence', 'prepared', $3, $4, $5)
         returning id, organization_id::text, actor_user_id::text`,
        [organizationId, randomUUID(), userId, `tranche-a-positive-${tag}`, approvalPayloadHash]
      )
    );

    expect(inserted.rowCount).toBe(1);
    expect(inserted.rows[0]!.organization_id).toBe(organizationId);
    expect(inserted.rows[0]!.actor_user_id).toBe(userId);
  });

  it('no-session refusal: fully asserted mutable org/user GUCs cannot write approval evidence without auth_sessions binding', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();

    await expect(
      withDbContext({ actorType: 'management', organizationId, userId }, async (db) =>
        insertPreparedApproval(db, organizationId, userId, `tranche-a-no-session-${suffix()}`)
      )
    ).rejects.toThrow(/controlled evidence actor|row-level security/);
  });

  it('cross-org refusal: a genuine org-A session cannot write org-B approval evidence even when org-B membership exists and the GUC asserts org-B', async () => {
    const organizationId = await firstOrganization();
    const foreignOrganizationId = await secondOrganization(organizationId);
    const userId = await firstUser();
    const tokenHash = `tranche-a-cross-${suffix()}`;
    await arrangeMembership(foreignOrganizationId, userId);
    await arrangeForeignApprovalPermission(foreignOrganizationId, userId);
    await arrangeSession(organizationId, userId, tokenHash);

    await expect(
      withDbContext(
        { actorType: 'management', organizationId: foreignOrganizationId, userId, sessionTokenHash: tokenHash },
        async (db) => insertPreparedApproval(db, foreignOrganizationId, userId, `tranche-a-cross-${suffix()}`)
      )
    ).rejects.toThrow(/row-level security/);
  });

  it('victim-user impersonation refusal: the forged mutable user GUC cannot satisfy controlled actor identity', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const victimUserId = await arrangeUserInOrganization(organizationId, 'victim');
    const tokenHash = `tranche-a-victim-${suffix()}`;
    await arrangeSession(organizationId, userId, tokenHash);

    await expect(
      withDbContext(
        { actorType: 'management', organizationId, userId: victimUserId, sessionTokenHash: tokenHash },
        async (db) => insertPreparedApproval(db, organizationId, victimUserId, `tranche-a-victim-${suffix()}`)
      )
    ).rejects.toThrow(/controlled evidence actor/);
  });

  it('system-arm regression: controlled system machinery can still append approval evidence without a request session', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const inserted = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into approval_events(organization_id, subject_type, subject_id, approval_scope, event_type, actor_user_id, source_reference, event_payload_hash)
       values ($1, 'other', $2, 'evidence', 'prepared', $3, $4, $5) returning id`,
      [organizationId, randomUUID(), userId, `tranche-a-system-${suffix()}`, approvalPayloadHash]
    ));
    expect(inserted.rowCount).toBe(1);
    expect(inserted.rows[0]!.id).toBeTruthy();
  });

  it('contractor regression: session-bound governed decision reads remain available while direct approval writes stay refused', async () => {
    const mapping = await firstContractorMapping();
    const tokenHash = `tranche-a-contractor-${suffix()}`;
    await arrangeSession(mapping.organization_id, mapping.user_id, tokenHash);

    const visible = await withDbContext(
      {
        actorType: 'contractor',
        organizationId: mapping.organization_id,
        contractorId: mapping.contractor_id,
        userId: mapping.user_id,
        sessionTokenHash: tokenHash
      },
      async (db) => db.query<{ n: number }>(`select count(*)::int n from public.contractor_visible_approval_decisions()`)
    );
    expect(visible.rows[0]!.n, 'contractor-visible decision-reason mediation must remain readable').toBeGreaterThanOrEqual(1);

    await expect(
      withDbContext(
        {
          actorType: 'contractor',
          organizationId: mapping.organization_id,
          contractorId: mapping.contractor_id,
          userId: mapping.user_id,
          sessionTokenHash: tokenHash
        },
        async (db) => insertPreparedApproval(db, mapping.organization_id, mapping.user_id, `tranche-a-contractor-write-${suffix()}`)
      )
    ).rejects.toThrow(/permission denied|row-level security/);
  });

  it('paired census conversion: evidence_references accepts the session user but refuses victim-submitter impersonation', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const victimUserId = await arrangeUserInOrganization(organizationId, 'evidence-victim');
    const tag = suffix();
    const tokenHash = `tranche-a-evidence-${tag}`;
    await arrangeSession(organizationId, userId, tokenHash);

    const positive = await withDbContext(
      { actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash },
      async (db) => db.query<{ id: string; submitted_by: string }>(
        `insert into evidence_references(organization_id, evidence_type, evidence_hash, evidence_payload_hash, purpose, external_reference, submitted_by)
         values ($1, 'other', $2, $3, 'tranche A paired evidence positive', $4, $5)
         returning id, submitted_by::text`,
        [organizationId, evidenceHash, evidencePayloadHash, `tranche-a-evidence-positive-${tag}`, userId]
      )
    );
    expect(positive.rowCount).toBe(1);
    expect(positive.rows[0]!.submitted_by).toBe(userId);

    await expect(
      withDbContext(
        { actorType: 'management', organizationId, userId: victimUserId, sessionTokenHash: tokenHash },
        async (db) => db.query(
          `insert into evidence_references(organization_id, evidence_type, evidence_hash, evidence_payload_hash, purpose, external_reference, submitted_by)
           values ($1, 'other', $2, $3, 'tranche A paired evidence impersonation probe', $4, $5)`,
          [organizationId, evidenceHash, evidencePayloadHash, `tranche-a-evidence-victim-${tag}`, victimUserId]
        )
      )
    ).rejects.toThrow(/controlled evidence actor/);
  });

  it('contractor evidence-write regression: the shared submitter conversion preserves a genuine session-bound contractor write', async () => {
    const mapping = await firstContractorMapping();
    const tag = suffix();
    const tokenHash = `tranche-a-contractor-evidence-${tag}`;
    await arrangeSession(mapping.organization_id, mapping.user_id, tokenHash);

    const inserted = await withDbContext(
      {
        actorType: 'contractor',
        organizationId: mapping.organization_id,
        contractorId: mapping.contractor_id,
        userId: mapping.user_id,
        sessionTokenHash: tokenHash
      },
      async (db) => db.query<{ id: string }>(
        `insert into evidence_references(organization_id, evidence_type, evidence_hash, evidence_payload_hash, purpose, contractor_id, external_reference, submitted_by)
         values ($1, 'other', $2, $3, 'tranche A contractor evidence positive', $4, $5, $6)
         returning id`,
        [mapping.organization_id, evidenceHash, evidencePayloadHash, mapping.contractor_id, `tranche-a-contractor-evidence-${tag}`, mapping.user_id]
      )
    );
    expect(inserted.rowCount).toBe(1);
    expect(inserted.rows[0]!.id).toBeTruthy();
  });

  it('catalog-pins the converted policy and trigger-function identity boundary', async () => {
    const policy = await systemDb(async (db) => db.query<{ using_definition: string | null; check_definition: string | null }>(
      `select pg_get_expr(polqual, polrelid) as using_definition,
              pg_get_expr(polwithcheck, polrelid) as check_definition
         from pg_policy
        where polname = 'approval_events_tenant_isolation'
          and polrelid = 'public.approval_events'::regclass`
    ));
    expect(policy.rows).toHaveLength(1);
    for (const definition of [policy.rows[0]!.using_definition, policy.rows[0]!.check_definition]) {
      expect(definition).toContain('app_session_bound_organization_id');
      expect(definition).not.toContain('app_current_organization_id');
      expect(definition).toContain('system');
      expect(definition).toContain('management');
    }

    const fn = await systemDb(async (db) => db.query<{ body: string }>(
      `select pg_get_functiondef(p.oid) as body
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.proname = 'validate_controlled_actor_identity' and p.pronargs = 0`
    ));
    expect(fn.rows).toHaveLength(1);
    expect(fn.rows[0]!.body).toContain('app_session_bound_user_id()');
    expect(fn.rows[0]!.body).not.toContain('app_current_user_id()');

    const evidenceValidation = await systemDb(async (db) => db.query<{ body: string }>(
      `select pg_get_functiondef(p.oid) as body
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.proname = 'validate_evidence_reference' and p.pronargs = 0`
    ));
    expect(evidenceValidation.rows).toHaveLength(1);
    expect(evidenceValidation.rows[0]!.body).toContain('app_session_bound_user_id()');
    expect(evidenceValidation.rows[0]!.body).toContain('app_session_bound_contractor_id()');
    expect(evidenceValidation.rows[0]!.body).not.toContain('app_current_user_id()');
    expect(evidenceValidation.rows[0]!.body).not.toContain('app_current_contractor_id()');
  });
});
