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

// Seed-shaped variant for fixtures that construct a contract instance from scratch rather
// than cloning one: mirrors the seed estate's generation-faithful transaction-inputs row
// (program B_STANDARD snapshot) onto the new contract. Same doctrine as
// mirrorContractTransactionInputs — arrangement mirrors what genuine generation persists.
export async function mirrorSeedContractTransactionInputs(db: { query: (sql: string, params?: unknown[]) => Promise<unknown> }, organizationId: string, targetContractInstanceId: string, targetContractorId: string) {
  await db.query(
    `insert into contract_transaction_inputs(organization_id,contract_instance_id,contractor_id,program_option_id,tractor_equipment_unit_id,trailer_equipment_unit_id,field_dictionary_version,payload,payload_hash,purchase_price_cents,down_payment_cents,weekly_payment_cents,payment_term_months,startup_deferral_weeks,residual_amount_cents,locked_at,created_by)
     select organization_id,$2,$3,program_option_id,tractor_equipment_unit_id,trailer_equipment_unit_id,field_dictionary_version,payload,payload_hash,purchase_price_cents,down_payment_cents,weekly_payment_cents,payment_term_months,startup_deferral_weeks,residual_amount_cents,locked_at,created_by
       from contract_transaction_inputs where organization_id=$1 order by created_at limit 1`,
    [organizationId, targetContractInstanceId, targetContractorId]
  );
}

// Flash-transport expectation helper (fixture-plane genus-3 repair, 2026-12-28): enforcement
// refusals now surface as redirect:<path>?flash=<uuid> carrying a server-minted enforcement_flashes
// row — the keyed-literal and raw-message param shapes are dead by design. The strong expectation
// verifies BOTH the transport shape AND the control message content server-side, so the test still
// discriminates which enforcement fired. Never weaken to a bare flash-shape match: the message
// content is the substance of the refusal.
export async function expectEnforcementFlashRedirect(
  action: () => Promise<void>,
  basePath: string,
  messageFragment: string,
  db?: { query: (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> }
) {
  let message = '';
  try {
    await action();
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  }
  const flashMatch = message.match(new RegExp(`redirect:${basePath.replace(/[?/]/g, (c) => '\\' + c)}\\?flash=([0-9a-f-]{36})`));
  if (!flashMatch) throw new Error(`expected enforcement flash redirect on ${basePath} carrying '${messageFragment}', got: ${message || 'no error (action fulfilled)'}`);
  const rows = db
    ? await db.query(`select control_message from enforcement_flashes where id=$1`, [flashMatch[1]])
    : { rows: (await (await import('@/lib/db')).systemDb(async (conn) => conn.query(`select control_message from enforcement_flashes where id=$1`, [flashMatch[1]]))).rows as Record<string, unknown>[] };
  const controlMessage = String((rows.rows[0] ?? {}).control_message ?? '');
  if (!controlMessage.includes(messageFragment)) throw new Error(`enforcement flash ${flashMatch[1]} message '${controlMessage}' does not carry expected fragment '${messageFragment}'`);
  return flashMatch[1];
}

export async function recordStepUpFixture(db: { query: (sql: string, params?: unknown[]) => Promise<unknown> }, organizationId: string, userId: string, actionClasses: string[]) {
  for (const actionClass of actionClasses) {
    await db.query('insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method) values($1,$2,$3,$4)', [organizationId, userId, actionClass, 'totp']);
  }
}

// Wave-2B session-binding harness support: production request lanes always carry a
// server-side session binding, so tests driving governed actions must arrange exactly
// what production provides — a real auth_sessions row plus the raw cookie token the
// next/headers mock serves. The hash stored in the row is hashToken(rawToken), the
// same derivation the production login flow uses.
export async function arrangeRequestSessionToken(organizationId: string, userId: string): Promise<string> {
  const rawToken = `test-session-${Math.random().toString(36).slice(2)}-${Date.now()}`;
  const { hashToken } = await import('@/lib/crypto');
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, hashToken(rawToken), organizationId]
    );
  });
  return rawToken;
}

// 0307-genus harness primitive (audit_events session-binding fan-out, 2027-03): post-0307
// the direct audit_events insert policy derives organization/user/contractor identity
// exclusively from the server-side session binding — auth_sessions rows resolved through
// the app.session_token_hash GUC. Production always carries such a row because login
// mints it; suites that mock the guard (requirePermission) but never arrange the session
// plane are incomplete arrangements, not wrong behavior. Two halves, both required:
//   1. next/headers cookies() must serve the raw session token so the REAL
//      getSessionTokenHash derivation (lib/auth/token-hash) yields the row's hash —
//      install vi.mock('next/headers', sessionHarnessNextHeadersMock) at the top of the
//      suite. The factory reads ONLY globalThis, so it is hoist-safe in every texture.
//   2. activateSessionHarnessToken(rawToken) switches the served token as the suite
//      moves between actors — exactly what a browser cookie jar does across logins.
// Negative polarity is preserved: a null token serves no cookie, which is the
// unauthenticated request shape production itself enforces against.
export function sessionHarnessNextHeadersMock() {
  return {
    cookies: async () => ({
      get: (name: string) => {
        const token = (globalThis as { __lposSessionHarnessToken?: string | null }).__lposSessionHarnessToken;
        return name === 'lpos_session' && token ? { name, value: token } : undefined;
      },
      getAll: () => [],
      has: (name: string) => name === 'lpos_session' && Boolean((globalThis as { __lposSessionHarnessToken?: string | null }).__lposSessionHarnessToken),
      set: () => undefined,
      delete: () => undefined
    }),
    headers: async () => new Headers()
  };
}

export function activateSessionHarnessToken(rawToken: string | null) {
  (globalThis as { __lposSessionHarnessToken?: string | null }).__lposSessionHarnessToken = rawToken;
}

// Arrange-and-activate convenience for the dominant single-actor texture: mints the raw
// token, inserts the real auth_sessions binding row (migration-owner fixture lane holds
// the insert authority), and activates it in the harness cookie jar. Returns the raw
// token so multi-actor suites can re-activate per actor switch.
export async function arrangeAndActivateActorSession(organizationId: string, userId: string): Promise<string> {
  const rawToken = await arrangeRequestSessionToken(organizationId, userId);
  activateSessionHarnessToken(rawToken);
  return rawToken;
}

// Variant for suites that mock the token-hash module with a FIXED literal hash (the mock
// installs the hash directly into the GUC — no cookie derivation involved): the binding
// row must carry that exact literal. Correct because derivation looks up BY hash.
export async function arrangeSessionBindingForLiteralHash(organizationId: string, userId: string, tokenHash: string): Promise<void> {
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
}
