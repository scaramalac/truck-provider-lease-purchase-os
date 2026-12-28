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
// Compensation-snapshot fixture mirror (fixture-plane tripwire repair, 2026-12-28): the
// charge-vs-snapshot fail-closed control (CS-1) refuses settlement creation when the contract's
// frozen compensation snapshot is absent — correct production enforcement. Fixtures that clone a
// seed contract instance must mirror the source contract's transaction-inputs row onto the clone,
// because the frozen snapshot is part of the contract's truth exactly as generated. This mirrors
// what genuine contract generation persists; it never weakens or bypasses the control.
export async function mirrorContractTransactionInputs(db: { query: (sql: string, params?: unknown[]) => Promise<unknown> }, organizationId: string, sourceContractInstanceId: string, targetContractInstanceId: string, targetContractorId: string) {
  await db.query(
    `insert into contract_transaction_inputs(organization_id,contract_instance_id,contractor_id,program_option_id,tractor_equipment_unit_id,trailer_equipment_unit_id,field_dictionary_version,payload,payload_hash,purchase_price_cents,down_payment_cents,weekly_payment_cents,payment_term_months,startup_deferral_weeks,residual_amount_cents,locked_at,created_by)
     select organization_id,$3,$4,program_option_id,tractor_equipment_unit_id,trailer_equipment_unit_id,field_dictionary_version,payload,payload_hash,purchase_price_cents,down_payment_cents,weekly_payment_cents,payment_term_months,startup_deferral_weeks,residual_amount_cents,locked_at,created_by
       from contract_transaction_inputs where organization_id=$1 and contract_instance_id=$2`,
    [organizationId, sourceContractInstanceId, targetContractInstanceId, targetContractorId]
  );
}

export async function recordStepUpFixture(db: { query: (sql: string, params?: unknown[]) => Promise<unknown> }, organizationId: string, userId: string, actionClasses: string[]) {
  for (const actionClass of actionClasses) {
    await db.query('insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,$3,$4)', [organizationId, userId, actionClass, 'totp']);
  }
}
