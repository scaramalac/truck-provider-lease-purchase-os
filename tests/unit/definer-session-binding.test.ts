import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser } from './helpers';

// Wave-2B tranche-1 execution-proven atoms: the definer session-binding conversion.
// Negative-control lineage: pre-repair, a bare contractor-lane connection with zero
// context read 59102 cents of cross-tenant recovery posture through
// settlement_negative_balance_outstanding (PAT delta-734) and committed a fully
// synthetic enforcement-flash row naming an arbitrary victim user (PAT delta-738).
// The conversion binds organization context and actor attribution to the server-side
// session binding; these atoms verify every polarity at injection depth.

async function arrangeSession(organizationId: string, userId: string, tokenHash: string) {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
}

describe('definer session-binding conversion (wave-2B tranche 1)', () => {
  it('refuses the zero-context cross-tenant pivot through settlement_negative_balance_outstanding at injection depth', async () => {
    const target = await migrationFixtureDb(async (db) => db.query<{ organization_id: string; id: string }>(
      `select organization_id, id from settlement_negative_balances order by created_at limit 1`
    ));
    expect(target.rows.length).toBeGreaterThan(0);
    const { organization_id: organizationId, id: balanceId } = target.rows[0]!;

    // Bare contractor lane, zero context: the exact delta-734 pivot shape.
    await expect(
      withDbContext({ actorType: 'contractor' }, async (db) =>
        db.query('select settlement_negative_balance_outstanding($1,$2)', [organizationId, balanceId])
      )
    ).rejects.toThrow(/requires a session-bound organization context/);

    // Bare anonymous lane refuses one plane earlier — the registry carries no anonymous
    // execute grant for the derivation oracle at all, so the grant plane itself refuses.
    await expect(
      withDbContext({ actorType: 'anonymous' }, async (db) =>
        db.query('select settlement_negative_balance_outstanding($1,$2)', [organizationId, balanceId])
      )
    ).rejects.toThrow(/permission denied/);

    // A garbage token is not a session binding.
    await expect(
      withDbContext({ actorType: 'contractor', sessionTokenHash: 'not-a-real-token' }, async (db) =>
        db.query('select settlement_negative_balance_outstanding($1,$2)', [organizationId, balanceId])
      )
    ).rejects.toThrow(/requires a session-bound organization context/);
  });

  it('passes the session-bound lane for the bound organization and refuses a foreign organization', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const tokenHash = `tranche1-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    const target = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `select id from settlement_negative_balances where organization_id=$1 order by created_at limit 1`,
      [organizationId]
    ));
    expect(target.rows.length).toBeGreaterThan(0);

    const bound = await withDbContext({ actorType: 'contractor', sessionTokenHash: tokenHash, organizationId }, async (db) =>
      db.query<{ settlement_negative_balance_outstanding: number }>(
        'select settlement_negative_balance_outstanding($1,$2)', [organizationId, target.rows[0]!.id]
      )
    );
    expect(typeof bound.rows[0]!.settlement_negative_balance_outstanding).toBe('number');

    await expect(
      withDbContext({ actorType: 'contractor', sessionTokenHash: tokenHash }, async (db) =>
        db.query('select settlement_negative_balance_outstanding($1,$2)', ['00000000-0000-0000-0000-000000000001', target.rows[0]!.id])
      )
    ).rejects.toThrow(/does not match the session-bound organization/);
  });

  it('closes the enforcement-flash forge primitive: zero-context write refuses and attribution binds to the session user, never the asserted GUC', async () => {
    const organizationId = await firstOrganization();
    const userId = await firstUser();
    const otherUser = await migrationFixtureDb(async (db) => db.query<{ id: string }>(
      `select id from users where id <> $1 and status='active' order by created_at limit 1`, [userId]
    ));
    const tokenHash = `tranche1-flash-${Math.random().toString(36).slice(2)}`;
    await arrangeSession(organizationId, userId, tokenHash);

    // Bare contractor lane forge attempt: victim org, self-asserted victim user context.
    await expect(
      withDbContext({ actorType: 'contractor', userId: otherUser.rows[0]?.id ?? null }, async (db) =>
        db.query('select public.record_enforcement_flash($1,$2,$3) as id', [organizationId, '/victim-surface', 'forged control message'])
      )
    ).rejects.toThrow(/requires a session-bound organization context/);

    // Session-bound write: even with a DIFFERENT user asserted in the GUC, attribution is the session user.
    const minted = await withDbContext(
      { actorType: 'management', sessionTokenHash: tokenHash, organizationId, userId: otherUser.rows[0]?.id ?? null },
      async (db) => db.query<{ id: string }>('select public.record_enforcement_flash($1,$2,$3) as id', [organizationId, '/tranche1-atom', 'session-bound attribution atom'])
    );
    const attribution = await migrationFixtureDb(async (db) => db.query<{ actor_user_id: string }>(
      `select actor_user_id::text from enforcement_flashes where id=$1`, [minted.rows[0]!.id]
    ));
    expect(attribution.rows[0]!.actor_user_id).toBe(userId);
  });

  it('preserves system-lane continuity for server-internal machinery without any session', async () => {
    const target = await migrationFixtureDb(async (db) => db.query<{ organization_id: string; id: string }>(
      `select organization_id, id from settlement_negative_balances order by created_at limit 1`
    ));
    const result = await systemDb(async (db) =>
      db.query<{ settlement_negative_balance_outstanding: number }>(
        'select settlement_negative_balance_outstanding($1,$2)', [target.rows[0]!.organization_id, target.rows[0]!.id]
      )
    );
    expect(typeof result.rows[0]!.settlement_negative_balance_outstanding).toBe('number');
  });
});
