import '../load-env-helper';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { withDbContext } from '@/lib/db';
import type { PoolClient } from 'pg';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization } from './helpers';


// the genuine production invocation path: the ceremony executes on the management lane,
// with the organization context the action layer carries in production
async function managementDb<T>(work: (client: PoolClient) => Promise<T>, organizationId?: string): Promise<T> {
  return withDbContext({ actorType: 'management', organizationId: organizationId ?? null }, work);
}

// FINDING-1 executability pin — lane-evidence/cto/adjudication-finding1-stepup-ceremony-role-axis-2026-12-27.md
// The 0257-and-prior ceremony required role_code 'management', which no user could ever hold:
// every arranged test suite was green while the genuine privileged plane was dead. These probes
// execute the REAL ceremony end-to-end — infrastructure arrangement only (user, membership, role,
// enrollment, session), never evidence arrangement. If the role predicate ever drifts unsatisfiable
// again, F1-POSITIVE fails; if it ever widens beyond the adjudicated enumeration, F1-FAILCLOSED fails.

const MANAGEMENT_PLANE_ROLES = [
  'executive_management',
  'company_owner',
  'financial_controller',
  'accounting',
  'compliance',
  'dispatcher',
  'equipment_management',
  'independent_auditor',
  'legal_counsel'
] as const;

async function fixtureActor(tag: string, roles: string[]) {
  return migrationFixtureDb(async (db) => {
    const orgId = await firstOrganization();
    const user = await db.query<{ id: string }>(
      `insert into users(email, full_name, status) values($1, 'F1 Genuine Probe', 'active') returning id`,
      [`f1-genuine-${tag}-${Date.now()}@probe.invalid`]
    );
    const userId = user.rows[0]!.id;
    await db.query(`insert into organization_memberships(organization_id, user_id) values($1,$2)`, [orgId, userId]);
    for (const role of roles) {
      await db.query(`insert into user_roles(organization_id, user_id, role_code) values($1,$2,$3)`, [orgId, userId, role]);
    }
    await db.query(`insert into mfa_enrollments(user_id, secret_ciphertext, confirmed_at) values($1,'v1:probe-secret', now())`, [userId]);
    const tokenHash = createHash('sha256').update(`f1-${tag}-${Date.now()}`).digest('hex');
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, expires_at, selected_organization_id) values($1,$2, now() + interval '1 hour', $3)`,
      [userId, tokenHash, orgId]
    );
    return { orgId, userId, tokenHash };
  });
}

// monotonic per-enrollment: each fixture user is fresh, so a time-derived step is always ahead
function genuineStep() {
  return Math.floor(Date.now() / 30000);
}

describe('FINDING-1: genuine step-up ceremony execution (anti-arrangement pin)', () => {
  it('F1-POSITIVE: every adjudicated management-plane role completes the genuine ceremony', async () => {
    for (const role of MANAGEMENT_PLANE_ROLES) {
      const { orgId, userId, tokenHash } = await fixtureActor(`positive-${role}`, [role]);
      const evidenceId = await managementDb(async (db) => {
        const result = await db.query<{ record_privileged_step_up_ceremony: string }>(
          'select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)',
          [tokenHash, orgId, 'financial_approval', genuineStep(), 'totp']
        );
        return result.rows[0]!.record_privileged_step_up_ceremony;
      });
      expect(evidenceId).toBeTruthy();
      // the assertion itself executes on the genuine management runtime lane with org
      // context — management lanes hold SELECT on evidence rows for their organization
      // (0253 grant), so the read is behavioral evidence, not migration-owner arrangement
      // (GC-POST-2 erratum repair: the prior write-only claim was a false premise caused
      // by omitting the organization context the production lane carries)
      const evidence = await managementDb(async (db) =>
        db.query<{ action_class: string }>('select action_class from privileged_step_up_verifications where id=$1 and organization_id=$2', [evidenceId, orgId])
      , orgId);
      expect(evidence.rows[0]!.action_class).toBe('financial_approval');
    }
  });

  it('F1-NEGATIVE-CONTRACTOR: pure-contractor user is refused by the genuine ceremony', async () => {
    const { orgId, tokenHash } = await fixtureActor('contractor', ['contractor']);
    await managementDb(async (db) => {
      await expect(
        db.query('select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)', [tokenHash, orgId, 'financial_approval', genuineStep(), 'totp'])
      ).rejects.toThrow('requires active management membership');
    });
  });

  it('F1-FAILCLOSED: a future registry role absent from the adjudicated enumeration is denied', async () => {
    // positive-enumeration doctrine pin: registry growth must NOT implicitly grant ceremony access
    const futureRole = `probe_future_role_${Date.now()}`;
    await migrationFixtureDb(async (db) => {
      await db.query('insert into roles(code, name) values($1, $2) on conflict(code) do nothing', [futureRole, 'F1 probe future role']);
    });
    const { orgId, tokenHash } = await fixtureActor('future', [futureRole]);
    await managementDb(async (db) => {
      await expect(
        db.query('select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)', [tokenHash, orgId, 'financial_approval', genuineStep(), 'totp'])
      ).rejects.toThrow('requires active management membership');
    });
  });

  it('F1-NEGATIVE-REVOKED: revoked management-plane membership is refused', async () => {
    const { orgId, userId, tokenHash } = await fixtureActor('revoked', ['company_owner']);
    await migrationFixtureDb(async (db) => {
      await db.query('update user_roles set revoked_at = now() where user_id=$1', [userId]);
    });
    await managementDb(async (db) => {
      await expect(
        db.query('select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)', [tokenHash, orgId, 'financial_approval', genuineStep(), 'totp'])
      ).rejects.toThrow('requires active management membership');
    });
  });

  it('F1-REPLAY: a consumed otp step can never be reused', async () => {
    const { orgId, userId, tokenHash } = await fixtureActor('replay', ['company_owner']);
    const step = genuineStep();
    await managementDb(async (db) => {
      await db.query('select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)', [tokenHash, orgId, 'financial_approval', step, 'totp']);
    });
    const { tokenHash: secondSession } = await migrationFixtureDb(async (db) => {
      const second = createHash('sha256').update(`f1-replay-second-${Date.now()}`).digest('hex');
      await db.query(
        `insert into auth_sessions(user_id, session_token_hash, expires_at, selected_organization_id) values($1,$2, now() + interval '1 hour', $3)`,
        [userId, second, orgId]
      );
      return { tokenHash: second };
    });
    await managementDb(async (db) => {
      await expect(
        db.query('select record_privileged_step_up_ceremony($1,$2,$3,$4,$5)', [secondSession, orgId, 'financial_approval', step, 'totp'])
      ).rejects.toThrow('replayed');
    });
  });
});
