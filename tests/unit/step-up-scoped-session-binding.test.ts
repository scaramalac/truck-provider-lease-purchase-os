import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser } from './helpers';

// Wave-2B tranche-1c execution-proven atoms: step-up scoped ceremony functions session-binding
// conversion (migration 0300). Pre-conversion both functions validated organization only against
// the caller-controlled app.organization_id GUC and pinned the actor against
// app_current_user_id() — itself a bare read of the caller-asserted app.user_id GUC. At injection
// depth a bare management-lane connection could write attempt evidence rows for any user in any
// tenant: forging failure series to trigger victim throttle lockouts, or forging success rows to
// reset genuine consecutive-failure series. These atoms verify every polarity post-conversion.

async function arrangeSession(organizationId: string, userId: string, tokenHash: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
}

describe('step-up scoped session-binding conversion (wave-2B tranche 1c)', () => {
  it('refuses the zero-context pivot even with perfectly consistent GUC arrangement', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();

    await expect(
      withDbContext({ actorType: 'management', organizationId, userId }, async (db) =>
        db.query('select public.step_up_record_attempt_scoped($1,$2,$3,$4,$5,$6) as id', [
          organizationId, userId, 'financial_approval', false, false, 'probe'
        ])
      )
    ).rejects.toThrow(/requires a session-bound organization context/);

    await expect(
      withDbContext({ actorType: 'management', organizationId, userId, sessionTokenHash: 'not-a-real-token' }, async (db) =>
        db.query('select public.step_up_recent_failure_count_scoped($1,$2,$3,$4) as n', [
          organizationId, userId, 'financial_approval', 15
        ])
      )
    ).rejects.toThrow(/requires a session-bound organization context/);
  });

  it('refuses attribution forgery: a valid session cannot record attempts for a different user', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const otherUser = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `select id from users where id <> $1 and status='active' order by created_at limit 1`, [userId]
    ));
    expect(otherUser.rows.length).toBeGreaterThan(0);
    const victimId = otherUser.rows[0]!.id;
    const tokenHash = `tranche1c-stepup-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    // The DoS/reset primitive: session holder forging failure or success rows onto a victim.
    await expect(
      withDbContext({ actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash }, async (db) =>
        db.query('select public.step_up_record_attempt_scoped($1,$2,$3,$4,$5,$6) as id', [
          organizationId, victimId, 'financial_approval', false, false, 'forged'
        ])
      )
    ).rejects.toThrow(/does not match the session-bound user/);

    await expect(
      withDbContext({ actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash }, async (db) =>
        db.query('select public.step_up_recent_failure_count_scoped($1,$2,$3,$4) as n', [
          organizationId, victimId, 'financial_approval', 15
        ])
      )
    ).rejects.toThrow(/does not match the session-bound user/);
  });

  it('mints session-bound attempt rows for the session user and the count oracle observes them exactly', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tokenHash = `tranche1c-mint-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);
    const species = 'invalid_code';

    const before = await withDbContext(
      { actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash },
      async (db) => db.query<{ step_up_recent_failure_count_scoped: number }>(
        'select public.step_up_recent_failure_count_scoped($1,$2,$3,$4)', [organizationId, userId, 'financial_approval', 15]
      )
    );
    const baseline = Number(before.rows[0]!.step_up_recent_failure_count_scoped);

    const minted = await withDbContext(
      { actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash },
      async (db) => db.query<{ id: string }>(
        'select public.step_up_record_attempt_scoped($1,$2,$3,$4,$5,$6) as id',
        [organizationId, userId, 'financial_approval', false, false, species]
      )
    );
    expect(minted.rows[0]!.id).toBeTruthy();

    const row = await migrationFixtureDb(async (db) => db.query<{ user_id: string; organization_id: string; failure_species: string }>(
      `select user_id::text, organization_id::text, failure_species from auth_step_up_attempts where id=$1`, [minted.rows[0]!.id]
    ));
    expect(row.rows[0]!.user_id).toBe(userId);
    expect(row.rows[0]!.organization_id).toBe(organizationId);
    expect(row.rows[0]!.failure_species).toBe(species);

    const after = await withDbContext(
      { actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash },
      async (db) => db.query<{ step_up_recent_failure_count_scoped: number }>(
        'select public.step_up_recent_failure_count_scoped($1,$2,$3,$4)', [organizationId, userId, 'financial_approval', 15]
      )
    );
    expect(Number(after.rows[0]!.step_up_recent_failure_count_scoped)).toBe(baseline + 1);
  });

  it('refuses foreign-tenant scope even when the asserted organization matches transaction context', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const foreignOrg = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `select id from organizations where id <> $1 order by created_at limit 1`, [organizationId]
    ));
    if (foreignOrg.rows.length === 0) {
      // Single-tenant seed: the polarity is exercised by atom one through the null binding instead.
      return;
    }
    const tokenHash = `tranche1c-foreign-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    // Session bound to organizationId; transaction context and assertion both carry the foreign
    // tenant — consistent GUC theater with a mismatched session binding.
    await expect(
      withDbContext({ actorType: 'management', organizationId: foreignOrg.rows[0]!.id, userId, sessionTokenHash: tokenHash }, async (db) =>
        db.query('select public.step_up_record_attempt_scoped($1,$2,$3,$4,$5,$6) as id', [
          foreignOrg.rows[0]!.id, userId, 'financial_approval', false, false, 'probe'
        ])
      )
    ).rejects.toThrow(/does not match the session-bound organization|session-bound organization context/);
  });
});
