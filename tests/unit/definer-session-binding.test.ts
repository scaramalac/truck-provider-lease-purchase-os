import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, firstUser, suffix } from './helpers';

// Harness-completion arrangement (2027-03): the wave-2B atoms exercise injection-depth
// access control over the negative-balance plane, so a negative-balance row must exist
// for the pivot target to be meaningful. The seed estate carries none — production rows
// originate exclusively from posted negative net settlements — so the suite arranges the
// row directly, generation-faithful in shape (posted origin statement, positive original
// amount), never weakening any control under test.
async function arrangeNegativeBalance(organizationId: string): Promise<{ id: string; organizationId: string }> {
  return migrationFixtureDb(async (db) => {
    const contractor = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 order by created_at limit 1`, [organizationId]);
    if (!contractor.rows[0]) throw new Error('seed contractor missing');
    const contractorId = contractor.rows[0]!.id;
    const tag = suffix();
    const dayOffset = (parseInt(tag, 16) % 20000) + 30;
    const periodStart = new Date(Date.UTC(1950, 0, 2 + dayOffset)).toISOString().slice(0, 10);
    const statement = await db.query<{ id: string }>(
      `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,synthetic)
       values($1,$2,$3::date,$3::date,'posted',$4,true) returning id`,
      [organizationId, contractorId, periodStart, `tranche1-balance-origin-${tag}`]
    );
    const balance = await db.query<{ id: string }>(
      `insert into settlement_negative_balances(organization_id,contractor_id,origin_settlement_statement_id,negative_handling,original_amount_cents,source_reference,synthetic)
       values($1,$2,$3,'carrier_receivable',5000,$4,true) returning id`,
      [organizationId, contractorId, statement.rows[0]!.id, `tranche1-balance-${tag}`]
    );
    return { id: balance.rows[0]!.id, organizationId };
  });
}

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
    const organization = await firstOrganization();
    const arranged = await arrangeNegativeBalance(organization);
    const { organizationId, id: balanceId } = arranged;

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

    const target = await arrangeNegativeBalance(organizationId);

    const bound = await withDbContext({ actorType: 'contractor', sessionTokenHash: tokenHash, organizationId }, async (db) =>
      db.query<{ settlement_negative_balance_outstanding: number }>(
        'select settlement_negative_balance_outstanding($1,$2)', [organizationId, target.id]
      )
    );
    expect(typeof bound.rows[0]!.settlement_negative_balance_outstanding).toBe('number');

    await expect(
      withDbContext({ actorType: 'contractor', sessionTokenHash: tokenHash }, async (db) =>
        db.query('select settlement_negative_balance_outstanding($1,$2)', ['00000000-0000-0000-0000-000000000001', target.id])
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
    const organization = await firstOrganization();
    const target = await arrangeNegativeBalance(organization);
    const result = await systemDb(async (db) =>
      db.query<{ settlement_negative_balance_outstanding: number }>(
        'select settlement_negative_balance_outstanding($1,$2)', [target.organizationId, target.id]
      )
    );
    expect(typeof result.rows[0]!.settlement_negative_balance_outstanding).toBe('number');
  });
});
