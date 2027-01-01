import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, suffix } from './helpers';

// SR-SU-1..5 verification atoms for the step-up ceremony audit-darkness repair
// (migration 0293 + lib/actions/step-up.ts rework) — CTO refusal-legibility
// estate doctrine, atoms pre-registered by security-reviewer 2026-12-29.
// The definer machinery is verified genuine-path through the real governed
// credential lanes; the app-tier ordering is byte-pinned (security's honest
// registration: this plane is app-tier, probe execution may be byte-only).

type Fixture = { organizationId: string; managementUserId: string; tokenHash: string };

// Wave-2B tranche-1c (0300) conversion texture: the scoped ceremony functions now bind
// organization and actor to the server-side session, so genuine-path atoms arrange exactly
// what production always provides — a real session row for the acting user — and carry the
// hash through the transaction context. Arrangement composition, not behavior change.
async function fixture(): Promise<Fixture> {
  const organizationId = await firstOrganization();
  const tag = suffix();
  return migrationFixtureDb(async (db) => {
    const mgmt = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`stepup-mgmt-${tag}@example.invalid`, `StepUp Probe Manager ${tag}`]);
    const tokenHash = `srsu-session-${tag}`;
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [mgmt.rows[0]!.id, tokenHash, organizationId]
    );
    return { organizationId, managementUserId: mgmt.rows[0]!.id, tokenHash };
  });
}

async function recordAttempt(fx: Fixture, input: { success: boolean; throttled: boolean; species: string | null; userId?: string; actionClass?: string }) {
  return withDbContext({ actorType: 'management', organizationId: fx.organizationId, userId: input.userId ?? fx.managementUserId, sessionTokenHash: fx.tokenHash }, async (db) => {
    await db.query(`select public.step_up_record_attempt_scoped($1,$2,$3,$4,$5,$6)`, [
      fx.organizationId, input.userId ?? fx.managementUserId, input.actionClass ?? 'financial_approval', input.success, input.throttled, input.species
    ]);
  });
}

async function failureCount(fx: Fixture, actionClass: string = 'financial_approval'): Promise<number> {
  return withDbContext({ actorType: 'management', organizationId: fx.organizationId, userId: fx.managementUserId, sessionTokenHash: fx.tokenHash }, async (db) => {
    const counted = await db.query<{ c: number }>(`select public.step_up_recent_failure_count_scoped($1,$2,$3,$4) as c`, [fx.organizationId, fx.managementUserId, actionClass, 15]);
    return Number(counted.rows[0]!.c);
  });
}

describe('step-up attempt visibility — SR-SU atoms (0293)', () => {
  it('SR-SU-1 byte-pin: failure evidence recording precedes every failure redirect in the action', () => {
    const source = readFileSync('lib/actions/step-up.ts', 'utf8');
    const nullStepRecord = source.indexOf("failureSpecies: 'invalid_code'");
    const nullStepRedirect = source.indexOf('if (step === null)');
    expect(nullStepRecord).toBeGreaterThan(-1);
    expect(nullStepRedirect).toBeGreaterThan(-1);
    // the recording call sits inside the null-step branch before the redirect
    const branch = source.slice(nullStepRedirect, nullStepRedirect + 700);
    expect(branch.indexOf('recordStepUpAttempt')).toBeLessThan(branch.indexOf('redirect('));
    // ceremony-rejection path records before redirecting as well
    expect(source).toContain("message.includes('replayed') ? 'replayed_or_consumed'");
    expect(source).toContain('auth.step_up_verified');
  });

  it('SR-SU-1 genuine: a recorded failure is occurrence-exact in the evidence table', async () => {
    const fx = await fixture();
    await recordAttempt(fx, { success: false, throttled: false, species: 'invalid_code' });
    // readback through the management lane — the intended defender consumer
    // (system holds append_only by design: evidence is never mutated, and the
    // organization-scoped RLS read is the legitimate inspection path).
    const rows = await withDbContext({ actorType: 'management', organizationId: fx.organizationId, userId: fx.managementUserId, sessionTokenHash: fx.tokenHash }, async (db) => db.query(
      `select success,throttled,failure_species,action_class from auth_step_up_attempts where organization_id=$1 and user_id=$2`,
      [fx.organizationId, fx.managementUserId]
    ));
    expect(rows.rows.length).toBe(1);
    expect(rows.rows[0]!.success).toBe(false);
    expect(rows.rows[0]!.throttled).toBe(false);
    expect(rows.rows[0]!.failure_species).toBe('invalid_code');
    expect(rows.rows[0]!.action_class).toBe('financial_approval');
  });

  it('SR-SU-2 genuine: the consecutive count reaches the throttle bound exactly at five failures', async () => {
    const fx = await fixture();
    for (let index = 0; index < 4; index += 1) {
      await recordAttempt(fx, { success: false, throttled: false, species: 'invalid_code' });
    }
    expect(await failureCount(fx)).toBe(4);
    await recordAttempt(fx, { success: false, throttled: false, species: 'invalid_code' });
    expect(await failureCount(fx)).toBe(5);
  });

  it('SR-SU-3 byte-pin + genuine: throttled rows never count toward re-anchoring', async () => {
    const fx = await fixture();
    for (let index = 0; index < 5; index += 1) {
      await recordAttempt(fx, { success: false, throttled: false, species: 'invalid_code' });
    }
    expect(await failureCount(fx)).toBe(5);
    // sustained throttled pressure: twenty throttled rows must not extend the count
    for (let index = 0; index < 20; index += 1) {
      await recordAttempt(fx, { success: false, throttled: true, species: null });
    }
    expect(await failureCount(fx)).toBe(5);
    const source = readFileSync('lib/actions/step-up.ts', 'utf8');
    // structural consumption-exclusion: the throttle gate redirects before verifyTotpStep
    expect(source.indexOf('recentFailures >= STEP_UP_FAILURE_THROTTLE_BOUND')).toBeLessThan(source.indexOf('verifyTotpStep('));
  });

  it('SR-SU-4 genuine: replay species is discriminable evidence, distinct from other refusals', async () => {
    const fx = await fixture();
    await recordAttempt(fx, { success: false, throttled: false, species: 'replayed_or_consumed' });
    await recordAttempt(fx, { success: false, throttled: false, species: 'ceremony_refused' });
    const rows = await withDbContext({ actorType: 'management', organizationId: fx.organizationId, userId: fx.managementUserId, sessionTokenHash: fx.tokenHash }, async (db) => db.query(
      `select failure_species from auth_step_up_attempts where organization_id=$1 and user_id=$2 order by created_at`,
      [fx.organizationId, fx.managementUserId]
    ));
    expect(rows.rows.map((row) => row.failure_species)).toEqual(['replayed_or_consumed', 'ceremony_refused']);
  });

  it('SR-SU-5 byte-pin + genuine: success evidence unchanged, success resets the consecutive series', async () => {
    const source = readFileSync('lib/actions/step-up.ts', 'utf8');
    expect(source).toContain("action: 'auth.step_up_verified', entityType: 'user', entityId: session.userId");
    const fx = await fixture();
    for (let index = 0; index < 5; index += 1) {
      await recordAttempt(fx, { success: false, throttled: false, species: 'invalid_code' });
    }
    expect(await failureCount(fx)).toBe(5);
    await recordAttempt(fx, { success: true, throttled: false, species: null });
    expect(await failureCount(fx)).toBe(0);
  });

  it('fairness-of-enforcement genuine: grinding one action class never burns another class budget (0294)', async () => {
    const fx = await fixture();
    // sustained grinding pressure against financial_approval to exactly the throttle bound
    for (let index = 0; index < 5; index += 1) {
      await recordAttempt(fx, { success: false, throttled: false, species: 'invalid_code', actionClass: 'financial_approval' });
    }
    expect(await failureCount(fx, 'financial_approval')).toBe(5);
    // the attack target's budget is exhausted — but unrelated senior acts are untouched:
    // enforcement is attributable to the attack's actual target, never redistributed
    // onto innocent ceremonies (arman refinement, compliance fairness endorsement).
    expect(await failureCount(fx, 'legal_execution')).toBe(0);
    expect(await failureCount(fx, 'administrative_configuration')).toBe(0);
    // success in one class resets exactly that class's series and no other
    await recordAttempt(fx, { success: false, throttled: false, species: 'invalid_code', actionClass: 'legal_execution' });
    expect(await failureCount(fx, 'legal_execution')).toBe(1);
    await recordAttempt(fx, { success: true, throttled: false, species: null, actionClass: 'legal_execution' });
    expect(await failureCount(fx, 'legal_execution')).toBe(0);
    expect(await failureCount(fx, 'financial_approval')).toBe(5);
  });

  it('governance genuine: actor pinning refuses impersonation and foreign-lane execution', async () => {
    const fx = await fixture();
    const tag = suffix();
    const otherId = await migrationFixtureDb(async (db) => {
      const other = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`stepup-other-${tag}@example.invalid`, `StepUp Other ${tag}`]);
      return other.rows[0]!.id;
    });
    // impersonation: the transaction user context is the fixture manager, but the
    // recorded actor is pinned to it — passing a different user must fail closed
    await expect(
      withDbContext({ actorType: 'management', organizationId: fx.organizationId, userId: fx.managementUserId, sessionTokenHash: fx.tokenHash }, async (db) => {
        await db.query(`select public.step_up_record_attempt_scoped($1,$2,$3,$4,$5,$6)`, [fx.organizationId, otherId, 'financial_approval', false, false, 'invalid_code']);
      })
    ).rejects.toThrow(/actor scope/);
    // contractor lane holds no execute at all
    const contractorTag = suffix();
    const contractorIds = await migrationFixtureDb(async (db) => {
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`, [fx.organizationId, `StepUp Contractor ${contractorTag}`]);
      const user = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`stepup-cu-${contractorTag}@example.invalid`, `StepUp CU ${contractorTag}`]);
      await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`, [fx.organizationId, contractor.rows[0]!.id, user.rows[0]!.id]);
      return { contractorId: contractor.rows[0]!.id, userId: user.rows[0]!.id };
    });
    await expect(
      withDbContext({ actorType: 'contractor', organizationId: fx.organizationId, userId: contractorIds.userId, contractorId: contractorIds.contractorId }, async (db) => {
        await db.query(`select public.step_up_record_attempt_scoped($1,$2,$3,$4,$5,$6)`, [fx.organizationId, contractorIds.userId, 'financial_approval', false, false, 'invalid_code']);
      })
    ).rejects.toThrow();
  });
});
