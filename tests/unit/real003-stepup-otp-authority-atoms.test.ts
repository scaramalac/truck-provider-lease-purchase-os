import '../load-env-helper';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { withDbContext, systemDb } from '@/lib/db';
import type { PoolClient } from 'pg';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization } from './helpers';

// REAL-003 interim narrowing regression atoms (lane real003-stepup-otp-authority-design,
// migration 0311). The core defect — caller-parametric OTP-step authority — is design-stratum
// and remains honestly open (docs/STEP_UP_OTP_AUTHORITY_DESIGN.md); these atoms pin only the
// byte-justified strictly-non-weakening narrowings: the temporal plausibility window, the
// confirmed-enrollment requirement, and the consumed-step audit strengthening. Arrangement is
// infrastructure only (probe users/memberships/roles/enrollments/sessions), same genus as the
// F1 genuine-execution pins — never evidence arrangement.

type Db = Pick<PoolClient, 'query'>;

async function managementDb<T>(work: (client: PoolClient) => Promise<T>, organizationId?: string): Promise<T> {
  return withDbContext({ actorType: 'management', organizationId: organizationId ?? null }, work);
}

function genuineStep() {
  return Math.floor(Date.now() / 30000);
}

async function fixtureActor(tag: string, confirmed: boolean) {
  return migrationFixtureDb(async (db) => {
    const orgId = await firstOrganization();
    const user = await db.query<{ id: string }>(
      `insert into users(email, full_name, status) values($1, 'R3 Probe', 'active') returning id`,
      [`r3-${tag}-${Date.now()}@probe.invalid`]
    );
    const userId = user.rows[0]!.id;
    await db.query(`insert into organization_memberships(organization_id, user_id) values($1,$2)`, [orgId, userId]);
    await db.query(`insert into user_roles(organization_id, user_id, role_code) values($1,$2,$3)`, [orgId, userId, 'company_owner']);
    if (confirmed) {
      await db.query(`insert into mfa_enrollments(user_id, secret_ciphertext, confirmed_at) values($1,'v1:r3-probe-secret', now())`, [userId]);
    } else {
      await db.query(`insert into mfa_enrollments(user_id, secret_ciphertext, confirmed_at) values($1,'v1:r3-probe-secret', null)`, [userId]);
    }
    const tokenHash = createHash('sha256').update(`r3-${tag}-${Date.now()}`).digest('hex');
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, expires_at, selected_organization_id) values($1,$2, now() + interval '1 hour', $3)`,
      [userId, tokenHash, orgId]
    );
    return { orgId, userId, tokenHash };
  });
}

describe('REAL-003 interim narrowing atoms (0311)', () => {
  it('R3-TEMPORAL-FUTURE: a far-future attacker-chosen step is refused even for a fully valid actor', async () => {
    const { orgId, tokenHash } = await fixtureActor('future', true);
    await managementDb(async (db) => {
      await expect(
        db.query('select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)', [tokenHash, orgId, 'financial_approval', genuineStep() + 1000, 'totp'])
      ).rejects.toThrow(/temporal plausibility/);
    });
  });

  it('R3-TEMPORAL-PAST: a far-past attacker-chosen step is refused on a fresh enrollment (watermark-independent)', async () => {
    const { orgId, tokenHash } = await fixtureActor('past', true);
    await managementDb(async (db) => {
      await expect(
        db.query('select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)', [tokenHash, orgId, 'financial_approval', genuineStep() - 1000, 'totp'])
      ).rejects.toThrow(/temporal plausibility/);
    });
  });

  it('R3-EXHAUSTION: the enrollment-poisoning step 2^60 is refused — permanent watermark poisoning is closed', async () => {
    const { orgId, tokenHash } = await fixtureActor('exhaustion', true);
    await managementDb(async (db) => {
      await expect(
        db.query('select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)', [tokenHash, orgId, 'financial_approval', '1152921504606846976', 'totp'])
      ).rejects.toThrow(/temporal plausibility/);
    });
  });

  it('R3-GENUINE: the current time step still completes the genuine ceremony and pins consumed_otp_step onto the evidence row', async () => {
    const { orgId, tokenHash } = await fixtureActor('genuine', true);
    const step = genuineStep();
    const evidenceId = await managementDb(async (db) => {
      const result = await db.query<{ record_privileged_step_up_ceremony: string }>(
        'select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)',
        [tokenHash, orgId, 'financial_approval', step, 'totp']
      );
      return result.rows[0]!.record_privileged_step_up_ceremony;
    });
    expect(evidenceId).toBeTruthy();
    const evidence = await managementDb(async (db) =>
      db.query<{ consumed_otp_step: string }>('select consumed_otp_step::text from privileged_step_up_verifications where id=$1 and organization_id=$2', [evidenceId, orgId])
    , orgId);
    expect(Number(evidence.rows[0]!.consumed_otp_step), 'consumed step must be pinned on the evidence row for defender cross-checking').toBe(step);
  });

  it('R3-REPLAY-CONTINUITY: a consumed step still refuses as replayed (monotonic consumption unchanged)', async () => {
    const { orgId, userId, tokenHash } = await fixtureActor('replay', true);
    const step = genuineStep();
    await managementDb(async (db) => {
      await db.query('select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)', [tokenHash, orgId, 'financial_approval', step, 'totp']);
    });
    const second = await migrationFixtureDb(async (db) => {
      const hash = createHash('sha256').update(`r3-replay-second-${Date.now()}`).digest('hex');
      await db.query(
        `insert into auth_sessions(user_id, session_token_hash, expires_at, selected_organization_id) values($1,$2, now() + interval '1 hour', $3)`,
        [userId, hash, orgId]
      );
      return hash;
    });
    await managementDb(async (db) => {
      await expect(
        db.query('select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)', [second, orgId, 'financial_approval', step, 'totp'])
      ).rejects.toThrow(/replayed/);
    });
  });

  it('R3-CONFIRMED-ENROLLMENT: an unconfirmed enrollment is refused — the ceremony is not an enrollment-confirmation path', async () => {
    const { orgId, tokenHash } = await fixtureActor('unconfirmed', false);
    await managementDb(async (db) => {
      await expect(
        db.query('select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)', [tokenHash, orgId, 'financial_approval', genuineStep(), 'totp'])
      ).rejects.toThrow(/replayed, consumed, or no active enrollment/);
    });
  });

  it('R3-STRUCTURE: catalog pin for the audit column, definer posture, and window texture', async () => {
    const structure = await systemDb(async (db) => db.query<{ column_present: boolean; prosecdef: boolean; windowed: boolean; self_confirms: boolean }>(
      `select exists(select 1 from information_schema.columns where table_schema='public' and table_name='privileged_step_up_verifications' and column_name='consumed_otp_step') column_present,
              p.prosecdef,
              p.prosrc like '%temporal plausibility%' windowed,
              p.prosrc like '%coalesce(confirmed_at%' self_confirms
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.proname = 'record_privileged_step_up_ceremony'`
    ));
    const row = structure.rows[0]!;
    expect(row.column_present, 'consumed_otp_step audit column must exist').toBe(true);
    expect(row.prosecdef, 'ceremony remains security definer').toBe(true);
    expect(row.windowed, 'ceremony must enforce the temporal plausibility window').toBe(true);
    expect(row.self_confirms, 'ceremony must never write enrollment confirmation state').toBe(false);
  });
});
