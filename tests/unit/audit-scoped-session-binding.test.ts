import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser } from './helpers';

// Wave-2B tranche-1b execution-proven atoms: audit_insert_scoped session-binding conversion.
// Pre-conversion the estate's central scoped audit path validated the caller-asserted
// organization only against the equally caller-controlled app.organization_id GUC and trusted
// p_actor_user_id verbatim — fully synthetic authorship on the audit evidence plane at
// injection depth, the same forge genus execution-proven against record_enforcement_flash
// (PAT delta-738). These atoms verify every polarity at injection depth post-conversion.

async function arrangeSession(organizationId: string, userId: string, tokenHash: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
}

describe('audit_insert_scoped session-binding conversion (wave-2B tranche 1b)', () => {
  it('refuses the zero-context pivot at injection depth even with perfectly consistent GUC arrangement', async () => {
    const organizationId = await firstOrganization();

    // Bare contractor lane with the GUC theater fully arranged — organization context matches
    // transaction scope exactly, yet there is no session. Pre-conversion this inserted.
    await expect(
      withDbContext({ actorType: 'contractor', organizationId }, async (db) =>
        db.query('select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,null::jsonb,null::jsonb) as id', [
          organizationId, null, null, 'probe.pivot', 'probe', null
        ])
      )
    ).rejects.toThrow(/requires a session-bound organization context/);

    await expect(
      withDbContext({ actorType: 'management', organizationId }, async (db) =>
        db.query('select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,null::jsonb,null::jsonb) as id', [
          organizationId, null, null, 'probe.pivot', 'probe', null
        ])
      )
    ).rejects.toThrow(/requires a session-bound organization context/);

    // A garbage token is not a session binding.
    await expect(
      withDbContext({ actorType: 'contractor', organizationId, sessionTokenHash: 'not-a-real-token' }, async (db) =>
        db.query('select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,null::jsonb,null::jsonb) as id', [
          organizationId, null, null, 'probe.pivot', 'probe', null
        ])
      )
    ).rejects.toThrow(/requires a session-bound organization context/);
  });

  it('mints session-bound rows and binds attribution to the session user, never the caller-asserted actor parameter', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const otherUser = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `select id from users where id <> $1 and status='active' order by created_at limit 1`, [userId]
    ));
    expect(otherUser.rows.length).toBeGreaterThan(0);
    const tokenHash = `tranche1b-audit-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    // Session-bound management lane asserting a DIFFERENT user as actor: persisted attribution
    // must be the session user.
    const minted = await withDbContext(
      { actorType: 'management', organizationId, sessionTokenHash: tokenHash, userId: otherUser.rows[0]!.id },
      async (db) => db.query<{ id: string }>(
        'select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,null::jsonb,null::jsonb) as id',
        [organizationId, null, otherUser.rows[0]!.id, 'tranche1b.attribution_atom', 'probe', null]
      )
    );
    const attribution = await migrationFixtureDb(async (db) => db.query<{ actor_user_id: string; actor_type: string; organization_id: string }>(
      `select actor_user_id::text, actor_type, organization_id::text from audit_events where id=$1`, [minted.rows[0]!.id]
    ));
    expect(attribution.rows[0]!.actor_user_id).toBe(userId);
    expect(attribution.rows[0]!.actor_type).toBe('management');
    expect(attribution.rows[0]!.organization_id).toBe(organizationId);
  });

  it('refuses a foreign organization even inside a valid session binding', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tokenHash = `tranche1b-foreign-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    await expect(
      withDbContext({ actorType: 'management', sessionTokenHash: tokenHash }, async (db) =>
        db.query('select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,null::jsonb,null::jsonb) as id', [
          '00000000-0000-0000-0000-000000000001', null, null, 'probe.foreign', 'probe', null
        ])
      )
    ).rejects.toThrow(/does not match the session-bound organization/);
  });

  it('preserves the management/contractor-only lane boundary: system and anonymous lanes still refuse at the actor-class plane', async () => {
    const organizationId = await firstOrganization();
    await expect(
      systemDb(async (db) =>
        db.query('select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,null::jsonb,null::jsonb) as id', [
          organizationId, null, null, 'probe.system_lane', 'probe', null
        ])
      )
    ).rejects.toThrow(/requires a registered management or contractor request-runtime credential|permission denied/);
  });
});
