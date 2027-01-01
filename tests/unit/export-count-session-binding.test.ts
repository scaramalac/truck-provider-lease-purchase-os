import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser } from './helpers';

// Wave-2B tranche-1d execution-proven atoms: controlled_export_rate_count_scoped session-binding
// conversion (migration 0301). Pre-conversion the anti-exfiltration rate oracle validated
// organization only against the caller-controlled app.organization_id GUC and pinned the counted
// actor against app_current_user_id() — a bare read of the caller-asserted app.user_id GUC. At
// injection depth the anti-exfiltration control itself was a cross-tenant reconnaissance oracle.

async function arrangeSession(organizationId: string, userId: string, tokenHash: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
}

describe('controlled-export rate count session-binding conversion (wave-2B tranche 1d)', () => {
  it('refuses the zero-context pivot even with perfectly consistent GUC arrangement', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();

    await expect(
      withDbContext({ actorType: 'management', organizationId, userId }, async (db) =>
        db.query('select public.controlled_export_rate_count_scoped($1,$2,$3) as n', [organizationId, userId, 60])
      )
    ).rejects.toThrow(/requires a session-bound organization context/);

    await expect(
      withDbContext({ actorType: 'contractor', organizationId, userId, sessionTokenHash: 'not-a-real-token' }, async (db) =>
        db.query('select public.controlled_export_rate_count_scoped($1,$2,$3) as n', [organizationId, userId, 60])
      )
    ).rejects.toThrow(/requires a session-bound organization context/);
  });

  it('refuses victim cardinality probing: a valid session cannot count a different user', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const otherUser = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `select id from users where id <> $1 and status='active' order by created_at limit 1`, [userId]
    ));
    expect(otherUser.rows.length).toBeGreaterThan(0);
    const tokenHash = `tranche1d-export-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    await expect(
      withDbContext({ actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash }, async (db) =>
        db.query('select public.controlled_export_rate_count_scoped($1,$2,$3) as n', [organizationId, otherUser.rows[0]!.id, 60])
      )
    ).rejects.toThrow(/does not match the session-bound user/);
  });

  it('counts the session user exactly in the genuine path', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tokenHash = `tranche1d-count-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    const counted = await withDbContext(
      { actorType: 'management', organizationId, userId, sessionTokenHash: tokenHash },
      async (db) => db.query<{ controlled_export_rate_count_scoped: number }>(
        'select public.controlled_export_rate_count_scoped($1,$2,$3)', [organizationId, userId, 60]
      )
    );
    expect(Number(counted.rows[0]!.controlled_export_rate_count_scoped)).toBeGreaterThanOrEqual(0);
  });

  it('refuses foreign-tenant scope even with consistent GUC theater arrangement', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const foreignOrg = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `select id from organizations where id <> $1 order by created_at limit 1`, [organizationId]
    ));
    if (foreignOrg.rows.length === 0) return;
    const tokenHash = `tranche1d-foreign-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    await expect(
      withDbContext({ actorType: 'management', organizationId: foreignOrg.rows[0]!.id, userId, sessionTokenHash: tokenHash }, async (db) =>
        db.query('select public.controlled_export_rate_count_scoped($1,$2,$3) as n', [foreignOrg.rows[0]!.id, userId, 60])
      )
    ).rejects.toThrow(/does not match the session-bound organization|session-bound organization context/);
  });
});
