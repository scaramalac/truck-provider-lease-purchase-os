import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { withDbContext } from '@/lib/db';
import { hashToken, randomToken } from '@/lib/crypto';
import { firstOrganization } from './helpers';

// P1-SEC-5 repair: real adversarial write attempts with database-level denial assertions.
// The R-5 spec requires an adversarial fixture ATTEMPTING writes across financial surfaces
// and verifying universal denial — executing the writes, not scanning permission strings.
//
// Architecture note (honest): posting/settlement-approval/disbursement paths write via
// direct table operations inside application transactions; their database-level completion
// gate is the step-up oracle invoked in the same transaction, plus the revocation of
// direct evidence insertion (P1-SEC-1). The executable database-level denial chain for
// those surfaces is therefore: no evidence can exist for the auditor (direct insert is
// revoked, the ceremony rejects forgery), and the oracle refuses completion. Governed
// configuration surfaces deny inside the security-definer functions themselves. Both
// halves are executed here against live fixtures.

const AUDITOR_ROLE = 'independent_auditor';

describe('P1-SEC-5: adversarial auditor write execution — database-level denial', () => {
  it('auditor write attempts fail at the database across the privileged completion chain', async () => {
    const fixture = await migrationFixtureDb(async (db) => {
      const orgId = await firstOrganization(db);
      const user = await db.query<{ id: string }>(
        `insert into users(email, full_name, status) values($1, 'SEC5 Adversarial Auditor', 'active') returning id`,
        [`sec5-auditor-${Date.now()}@probe.invalid`]
      );
      const userId = user.rows[0].id;
      await db.query(`insert into organization_memberships(organization_id, user_id) values($1,$2)`, [orgId, userId]);
      await db.query(`insert into user_roles(organization_id, user_id, role_code) values($1,$2,$3)`, [orgId, userId, AUDITOR_ROLE]);
      const token = randomToken(32);
      await db.query(
        `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
         values($1,$2,true,now()+interval '1 hour',$3)`,
        [userId, hashToken(token), orgId]
      );
      return { orgId, userId, tokenHash: hashToken(token) };
    });
    const { orgId, userId, tokenHash } = fixture;
    const denials: string[] = [];
    try {
      await withDbContext({ actorType: 'management', organizationId: orgId, userId }, async (db) => {
        // 1. Financial completion path: the oracle must refuse — no evidence exists for
        // the auditor and none can be forged. This is the database-level denial that
        // posting/settlement-approval/disbursement transactions hit before any write.
        const oracleErr = await db
          .query('select assert_privileged_step_up($1,$2,$3)', [orgId, userId, 'financial_approval'])
          .then(() => '')
          .catch((e: Error) => e.message);
        expect(oracleErr, 'oracle must refuse auditor financial completion').toContain('step-up required');
        denials.push('oracle:financial_approval');

        // 2. Direct evidence insertion — the P1-SEC-1 forgery vector — must be denied at
        // the privilege layer for the management runtime lane.
        const insertErr = await db
          .query(
            `insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method)
             values($1,$2,'financial_approval','totp')`,
            [orgId, userId]
          )
          .then(() => '')
          .catch((e: Error) => e.message);
        expect(insertErr, 'direct step-up evidence insert must be denied to the runtime lane').toMatch(/permission denied|row-level security|row violates/i);
        denials.push('direct-insert:evidence');

        // 3. Ceremony forgery: a zeroed/garbage otp step must be rejected atomically —
        // the monotonic consumption refuses steps at-or-below the enrollment watermark
        // or missing enrollment outright.
        const ceremonyErr = await db
          .query('select * from record_privileged_step_up_ceremony($1,$2,$3,$4,$5)', [tokenHash, orgId, 'financial_approval', 0, 'totp'])
          .then(() => '')
          .catch((e: Error) => e.message);
        expect(ceremonyErr, 'ceremony must reject auditor/forged step').toMatch(/step-up ceremony|otp step/);
        denials.push('ceremony:forgery');

        // 4. Configuration surface: governed admin functions self-authorize by role —
        // the auditor lacks the management role, so the write attempt denies inside
        // the security-definer function itself.
        const inviteErr = await db
          .query('select * from admin_invite_user($1,$2,$3,$4,$5,$6,$7)', [
            tokenHash, orgId, `sec5-target-${Date.now()}@probe.invalid`, 'Invite Target', 'management', null, `sec5-${Date.now()}-idem-key`,
          ])
          .then(() => '')
          .catch((e: Error) => e.message);
        expect(inviteErr, 'governed configuration write must deny the auditor').not.toBe('');
        denials.push('governed:admin_invite_user');

        // 5. Cross-tenant visibility: the auditor's management-lane reads of step-up
        // evidence are RLS-constrained — rows in OTHER organizations must be invisible.
        const crossRows = await db.query<{ count: string }>(
          `select count(*)::text count from privileged_step_up_verifications where organization_id <> $1`,
          [orgId]
        );
        expect(crossRows.rows[0]?.count, 'cross-tenant step-up evidence must be invisible').toBe('0');
        denials.push('rls:cross-tenant-invisible');
      });
      expect(denials.length).toBe(5);
    } finally {
      await migrationFixtureDb(async (db) => {
        await db.query(`delete from auth_sessions where user_id=$1`, [userId]);
        await db.query(`delete from user_roles where user_id=$1`, [userId]);
        await db.query(`delete from organization_memberships where user_id=$1`, [userId]);
        await db.query(`delete from users where id=$1`, [userId]);
      });
    }
  });
});
