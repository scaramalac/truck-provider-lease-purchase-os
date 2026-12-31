import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization } from './helpers';

// R-4 probes — lane-evidence/compliance/canon-compliance-remediation-spec-2026-12-21.md
// Step-up enforcement oracle is probed at the database layer per adversarial-suite doctrine.
// Probe identifiers R4-* stable; exact window values bound here are the product/legal
// decision recorded in migration 0253: financial 600s, legal 300s, administrative 900s.

const POLICY_WINDOWS: Record<string, number> = {
  financial_approval: 600,
  legal_execution: 300,
  administrative_configuration: 900
};

async function fixtureUser(tag: string) {
  return migrationFixtureDb(async (db) => {
    const orgId = await firstOrganization();
    const user = await db.query<{ id: string }>(
      `insert into users(email, full_name, status) values($1, 'R4 Probe User', 'active') returning id`,
      [`r4-probe-${tag}-${Date.now()}@probe.invalid`]
    );
    await db.query(`insert into organization_memberships(organization_id, user_id) values($1,$2)`, [orgId, user.rows[0]!.id]);
    return { orgId, userId: user.rows[0]!.id };
  });
}

async function cleanupUser(userId: string) {
  // step-up verification rows are append-only by design and reference the probe user,
  // so probe users persist in the disposable verify database by necessity.
  void userId;
}

describe('R-4: privileged-action step-up MFA enforcement', () => {
  it('R4-DENIED: privileged action completion without a step-up record is denied for each action class', async () => {
    const { orgId, userId } = await fixtureUser('denied');
    try {
      await systemDb(async (db) => {
        for (const actionClass of Object.keys(POLICY_WINDOWS)) {
          await db.query('savepoint r4_probe_sp');
          await expect(
            db.query('select assert_privileged_step_up($1,$2,$3)', [orgId, userId, actionClass])
          ).rejects.toThrow(`no ${actionClass} verification recorded`);
          await db.query('rollback to savepoint r4_probe_sp');
        }
      });
    } finally {
      await cleanupUser(userId);
    }
  });

  it('R4-FRESH: step-up recorded within the policy window permits completion', async () => {
    const { orgId, userId } = await fixtureUser('fresh');
    try {
      // P1-SEC-1 cascade: runtime lanes hold no evidence-insert authority — arrangement
      // belongs on the migration-owner fixture lane, assertions on the runtime lane.
      await migrationFixtureDb(async (mdb) => {
        for (const actionClass of Object.keys(POLICY_WINDOWS)) {
          await mdb.query('insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,$3,$4)', [orgId, userId, actionClass, 'totp']);
        }
      });
      await systemDb(async (db) => {
        for (const actionClass of Object.keys(POLICY_WINDOWS)) {
          const result = await db.query('select assert_privileged_step_up($1,$2,$3)', [orgId, userId, actionClass]);
          expect(result.rows).toHaveLength(1);
        }
      });
    } finally {
      await cleanupUser(userId);
    }
  });

  it('R4-STALE: staleness beyond the exact policy window denies completion — binding the chosen window values', async () => {
    const { orgId, userId } = await fixtureUser('stale');
    try {
      await systemDb(async (db) => {
        // bind the exact policy window values — the probe fails if they drift
        const policies = await db.query<{ action_class: string; freshness_window_seconds: number }>(
          'select action_class, freshness_window_seconds from privileged_action_step_up_policies'
        );
        const bound = Object.fromEntries(policies.rows.map((r) => [r.action_class, r.freshness_window_seconds]));
        expect(bound).toEqual(POLICY_WINDOWS);

        for (const [actionClass, windowSeconds] of Object.entries(POLICY_WINDOWS)) {
          // record a verification one second beyond the window
          await migrationFixtureDb(async (mdb) => {
            await mdb.query(
              `insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method, verified_at)
               values ($1,$2,$3,'totp', now() - make_interval(secs => $4))`,
              [orgId, userId, actionClass, windowSeconds + 1]
            );
          });
          await db.query('savepoint r4_stale_sp');
          await expect(
            db.query('select assert_privileged_step_up($1,$2,$3)', [orgId, userId, actionClass])
          ).rejects.toThrow(`stale`);
          await db.query('rollback to savepoint r4_stale_sp');

          // and one second inside the window passes
          await migrationFixtureDb(async (mdb) => {
            await mdb.query(
              `insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method, verified_at)
               values ($1,$2,$3,'totp', now() - make_interval(secs => $4))`,
              [orgId, userId, actionClass, windowSeconds - 1]
            );
          });
          const ok = await db.query('select assert_privileged_step_up($1,$2,$3)', [orgId, userId, actionClass]);
          expect(ok.rows).toHaveLength(1);
        }
      });
    } finally {
      await cleanupUser(userId);
    }
  });

  it('R4-EVIDENCE-SHAPE: step-up records carry action-class, timestamp and MFA-method and are append-only', async () => {
    const { orgId, userId } = await fixtureUser('shape');
    try {
      const seeded = await migrationFixtureDb(async (mdb) => mdb.query<{ id: string }>('insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,$3,$4) returning id', [orgId, userId, 'financial_approval', 'totp']));
      const id = { rows: seeded.rows };
      await systemDb(async (db) => {
        const row = await db.query<{ action_class: string; mfa_method: string; verified_at: Date }>(
          'select action_class, mfa_method, verified_at from privileged_step_up_verifications where id=$1',
          [id.rows[0]!.id]
        );
        expect(row.rows[0]!.action_class).toBe('financial_approval');
        expect(row.rows[0]!.mfa_method).toBe('totp');
        expect(row.rows[0]!.verified_at).toBeTruthy();
        // runtime lane: mutation is denied (grant absence or trigger — both are denial)
        await db.query('savepoint r4_shape_sp1');
        await expect(
          db.query('update privileged_step_up_verifications set verified_at=now() where id=$1', [id.rows[0]!.id])
        ).rejects.toThrow();
        await db.query('rollback to savepoint r4_shape_sp1');
        await db.query('savepoint r4_shape_sp2');
        await expect(
          db.query('delete from privileged_step_up_verifications where id=$1', [id.rows[0]!.id])
        ).rejects.toThrow();
        await db.query('rollback to savepoint r4_shape_sp2');
      });
    } finally {
      await cleanupUser(userId);
    }
  });

  it('R4-WIRED: privileged action completion points invoke the step-up oracle for their action class', () => {
    const settlements = readFileSync(join(process.cwd(), 'lib', 'actions', 'settlements.ts'), 'utf-8');
    const legalWorkflow = readFileSync(join(process.cwd(), 'lib', 'actions', 'legal-workflow.ts'), 'utf-8');
    const adminUsers = readFileSync(join(process.cwd(), 'lib', 'actions', 'admin-users.ts'), 'utf-8');
    expect(settlements).toContain("requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'financial_approval')");
    expect(legalWorkflow).toContain("requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'legal_execution')");
    expect(adminUsers).toContain("requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration')");
    // refusal is operator-visible, not a crash
    expect(settlements).toContain('error=privileged-step-up-required');
    expect(legalWorkflow).toContain("signingErrorRedirect(workflowPath, 'privileged-step-up-required')");
  });

  it('R4-CEREMONY: the step-up ceremony action verifies and consumes fresh TOTP before recording, never records on invalid codes', () => {
    const ceremony = readFileSync(join(process.cwd(), 'lib', 'actions', 'step-up.ts'), 'utf-8');
    // TOTP verification precedes the ceremony; consumption and evidence insertion are
    // atomic inside the security-definer ceremony (P1-SEC-1 repair) — there is no separate
    // application-visible consumption step and no direct-insert path at all.
    const verifyIdx = ceremony.indexOf('verifyTotpStep(decryptSecret(');
    const recordIdx = ceremony.indexOf('record_privileged_step_up_ceremony');
    expect(verifyIdx).toBeGreaterThan(-1);
    expect(recordIdx).toBeGreaterThan(verifyIdx);
    expect(ceremony).not.toContain('auth_mfa_confirm');
    // the ceremony executes on the management lane, never the anonymous pool
    expect(ceremony).toContain("withDbContext({ actorType: 'management'");
    // invalid or consumed codes redirect away before any recording
    expect(ceremony).toContain('=step-up-invalid');
    // open-redirect protection on the return path
    expect(ceremony).toContain("raw.startsWith('/') || raw.startsWith('//')");
    expect(ceremony).toContain("if (!raw.startsWith('/') || raw.startsWith('//')) return '/dashboard'");
    // action classes are validated against the privileged taxonomy
    expect(ceremony).toContain("'financial_approval', 'legal_execution', 'administrative_configuration'");
    // audit evidence of the ceremony
    expect(ceremony).toContain('auth.step_up_verified');
    // capture surfaces wired: refused actions render the ceremony form
    const settlements = readFileSync(join(process.cwd(), 'app', '(authenticated)', 'settlements', 'page.tsx'), 'utf-8');
    const workflow = readFileSync(join(process.cwd(), 'app', '(authenticated)', 'legal-workflows', '[workflowId]', 'page.tsx'), 'utf-8');
    const administration = readFileSync(join(process.cwd(), 'app', '(authenticated)', 'administration', 'page.tsx'), 'utf-8');
    expect(settlements).toContain('<StepUpForm actionClass="financial_approval"');
    expect(workflow).toContain('<StepUpForm actionClass="legal_execution"');
    expect(administration).toContain('<StepUpForm actionClass="administrative_configuration"');
    // R4-SEAM: refusal-feedback param keys are surface-specific — the legal-workflows surface
    // reads signing_error, so its form must carry errorParam=signing_error, and the ceremony
    // action must route failure redirects through the carried key (allowlisted, never free-form).
    // Regression pin for the seam defect found 2026-12-22: pre-fix, invalid-TOTP retries on the
    // legal surface redirected with error= and the form silently disappeared.
    expect(workflow).toContain('errorParam="signing_error"');
    expect(ceremony).toContain("rawErrorParam === 'signing_error' ? 'signing_error' : 'error'");
    expect(ceremony).toContain('redirect(`${returnPath}?${errorParam}=');
    const form = readFileSync(join(process.cwd(), 'components', 'step-up-form.tsx'), 'utf-8');
    expect(form).toContain('name="errorParam"');
  });
});
