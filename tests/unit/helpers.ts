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

// Generation-faithful locked transaction input constructor (fixture-plane snapshot-fidelity
// repair, canon validate-red-fixture-plane registration 2026-12-28). The charge-vs-snapshot
// fail-closed tripwire (lib/actions/settlements.ts) refuses draft creation when the contract's
// immutable input lacks the frozen compensation percent — correct enforcement. Fixture-built
// contracts must carry the same shape the real generation pipeline writes: the frozen
// businessConfigurationSnapshot with compensation terms read from the GENUINE program_options
// row, never a fabricated parallel value.
export async function insertGenerationFaithfulTransactionInput(
  db: { query: (sql: string, params?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }> },
  input: {
    organizationId: string;
    contractInstanceId: string;
    contractorId: string;
    configVersionId: string;
    programCode?: string;
    tag: string;
  }
) {
  const programCode = input.programCode ?? 'B_STANDARD';
  const program = await db.query(
    `select id,contractor_percent::text,gross_pool_percent::text,weekly_trailer_rent_cents,label from program_options where organization_id=$1 and config_version_id=$2 and code=$3 limit 1`,
    [input.organizationId, input.configVersionId, programCode]
  );
  if (!program.rows[0]) throw new Error(`program option ${programCode} missing for config version — genuine seed/config estate required`);
  const configRow = await db.query(
    `select version,config_hash from business_config_versions where organization_id=$1 and id=$2`,
    [input.organizationId, input.configVersionId]
  );
  const equipment = await db.query(
    `select id from equipment_units where organization_id=$1 and unit_type='tractor' order by created_at limit 1`,
    [input.organizationId]
  );
  if (!equipment.rows[0]) throw new Error('seed tractor equipment unit required for transaction input');
  const row = program.rows[0] as { id: string; contractor_percent: string; gross_pool_percent: string; weekly_trailer_rent_cents: number | null; label: string };
  const payload = {
    syntheticOnly: true,
    programCode,
    businessConfigurationSnapshot: {
      configVersionId: input.configVersionId,
      configVersion: (configRow.rows[0] as { version?: string } | undefined)?.version ?? 'fixture',
      configHash: ((configRow.rows[0] as { config_hash?: string | null } | undefined)?.config_hash) ?? '',
      programCode,
      programLabel: row.label,
      contractorPercent: Number(row.contractor_percent),
      grossPoolPercent: Number(row.gross_pool_percent),
      weeklyTrailerRentCents: Number(row.weekly_trailer_rent_cents ?? 0),
      ordinaryTrailerTiresIncluded: false,
      tractorTiresIncluded: false
    }
  };
  await db.query(
    `insert into contract_transaction_inputs(organization_id,contract_instance_id,contractor_id,program_option_id,tractor_equipment_unit_id,field_dictionary_version,payload,payload_hash,purchase_price_cents,down_payment_cents,weekly_payment_cents,payment_term_months,residual_amount_cents)
     values($1,$2,$3,$4,$5,$6,$7::jsonb,$8,1000000,0,25000,12,0)`,
    [
      input.organizationId,
      input.contractInstanceId,
      input.contractorId,
      row.id,
      (equipment.rows[0] as { id: string }).id,
      `fixture-input-${input.tag}`,
      JSON.stringify(payload),
      hash64(`fixture-input-${input.tag}`)
    ]
  );
}

// Flash-transport enforcement refusal assertion (genus-3 repair pattern, flash wave-1).
// Post-conversion, database enforcement refusals no longer interpolate control messages into
// ?error= — the genuine transport is an opaque flash id into the server-verified
// enforcement_flashes store (lib/actions/enforcement-errors.ts). Asserting the refusal therefore
// requires verifying the database genuinely holds the row: extract the flash id from the
// redirect, then discriminate the stored control message. Param fabrication yields nothing —
// the assertion is impossible without the genuine write.
export async function expectEnforcementFlashMessage(
  thrownError: unknown,
  organizationId: string,
  expectedMessageSubstring: string
) {
  const message = thrownError instanceof Error ? thrownError.message : String(thrownError);
  const flashMatch = message.match(/[?&]flash=([0-9a-f-]{36})/);
  if (!flashMatch) throw new Error(`expected flash-transport enforcement redirect, got: ${message}`);
  const row = await systemDb(async (db) => db.query<{ control_message: string }>(
    `select control_message from enforcement_flashes where id=$1 and organization_id=$2 limit 1`,
    [flashMatch[1], organizationId]
  ));
  if (!row.rows[0]) throw new Error(`enforcement flash row ${flashMatch[1]} missing — refusal was not genuinely recorded`);
  if (!row.rows[0].control_message.includes(expectedMessageSubstring)) {
    throw new Error(`enforcement flash message mismatch: expected substring '${expectedMessageSubstring}', got '${row.rows[0].control_message}'`);
  }
}
