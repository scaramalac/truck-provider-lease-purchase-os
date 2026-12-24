import '../load-env-helper';
import type { PoolClient } from 'pg'; import { randomBytes } from 'node:crypto';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';

export function suffix() {
  return randomBytes(4).toString('hex');
}

export async function firstOrganization() {
  return systemDb(async (db) => {
    const result = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    if (!result.rows[0]) throw new Error('seed organization missing');
    return result.rows[0].id;
  });
}

export async function firstUser() {
  return migrationFixtureDb(async (db) => {
    const result = await db.query<{ id: string }>(`select id from users where email='synthetic.owner@example.invalid' limit 1`);
    if (!result.rows[0]) throw new Error('seed user missing');
    return result.rows[0].id;
  });
}

export async function firstContractor(organizationId: string) {
  return systemDb(async (db) => {
    const result = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 and legal_name='Synthetic Contractor 1 LLC' limit 1`, [organizationId]);
    if (!result.rows[0]) throw new Error('seed contractor missing');
    return result.rows[0].id;
  });
}


export async function createIsolatedContractor(db: PoolClient, organizationId: string, tag: string, label: string, portalUserId: string) {
    const contractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,activated_at,synthetic) values($1,$2,'active',now(),true) returning id`,
      [organizationId, `Synthetic ${label} isolation ${tag}`]
    );
    const contractorId = contractor.rows[0]!.id;
    await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`, [organizationId, contractorId, portalUserId]);
    return contractorId;
}

export function hash64(value: string) {
  return value.padEnd(64, '0').slice(0, 64).replace(/[^0-9a-f]/gi, 'a').toLowerCase();
}

// R-4: test fixture helper — records fresh step-up verifications for the action classes
// a suite exercises, so privileged-action enforcement is satisfied exactly as production
// requires. Records are append-only evidence rows in the disposable verify database.
// P1-SEC-1 cascade: invoke ONLY with a migration-owner fixture client — runtime lanes
// hold no evidence-insert authority post-repair.
export async function recordStepUpFixture(db: { query: (sql: string, params?: unknown[]) => Promise<unknown> }, organizationId: string, userId: string, actionClasses: string[]) {
  for (const actionClass of actionClasses) {
    await db.query('insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,$3,$4)', [organizationId, userId, actionClass, 'totp']);
  }
}
