import { describe, expect, it, vi } from 'vitest';
import { enforceControlledExportGuard } from '@/lib/export-governance';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, suffix } from './helpers';

// Wave-2B tranche-1b (0299) production-shaped arrangement: refusal recording reaches
// audit_insert_scoped through the no-client fallback, which validates the session binding.
// The acting user's session is arranged as a real auth_sessions row served through the
// cookies jar — exactly the request-time shape.
const sessionCookieState = vi.hoisted(() => ({ rawToken: '' }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (name === 'lpos_session' && sessionCookieState.rawToken ? { value: sessionCookieState.rawToken } : undefined)
  })
}));

async function arrangeRefusalSession(organizationId: string, userId: string) {
  const rawToken = `refusal-${Math.random().toString(36).slice(2)}`;
  const { hashToken } = await import('@/lib/crypto');
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, hashToken(rawToken), organizationId]
    );
  });
  sessionCookieState.rawToken = rawToken;
}

// Legibility-of-refusal verification atoms (CTO doctrine 2026-12-30, binding):
// the export-guard rejection-darkness instance repaired in the RN wave — every
// control refusal must leave a legible trace at the audit plane, occurrence
// exact, and refusal recording must never inflate the success-only rate
// cardinality (which would invert the control into self-DoS). Genuine-path
// atoms: enforcement invoked through the real governed credential lanes, audit
// rows read back through the system lane, no arrangement shortcuts.

type Fixture = { organizationId: string; managementUserId: string; contractorId: string; contractorUserId: string };

async function fixture(): Promise<Fixture> {
  const organizationId = await firstOrganization();
  const tag = suffix();
  return migrationFixtureDb(async (db) => {
    const mgmt = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`refusal-mgmt-${tag}@example.invalid`, `Refusal Probe Manager ${tag}`]);
    const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`, [organizationId, `Refusal Probe Contractor ${tag}`]);
    const contractorUser = await db.query<{ id: string }>(`insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`, [`refusal-contractor-${tag}@example.invalid`, `Refusal Probe Contractor User ${tag}`]);
    await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`, [organizationId, contractor.rows[0]!.id, contractorUser.rows[0]!.id]);
    return { organizationId, managementUserId: mgmt.rows[0]!.id, contractorId: contractor.rows[0]!.id, contractorUserId: contractorUser.rows[0]!.id };
  });
}

async function refusalRows(organizationId: string, actorUserId: string) {
  return systemDb(async (db) => {
    const rows = await db.query(
      `select action,entity_type,actor_type,actor_user_id,after_reference from audit_events where organization_id=$1 and actor_user_id=$2 and entity_type='controlled_export_refusal' order by created_at`,
      [organizationId, actorUserId]
    );
    return rows.rows;
  });
}

async function rateCount(fx: Fixture, actorType: 'management' | 'contractor', userId: string, contractorId?: string): Promise<number> {
  return withDbContext({ actorType, organizationId: fx.organizationId, userId, ...(contractorId ? { contractorId } : {}) }, async (db) => {
    const result = await db.query<{ count: number }>(`select public.controlled_export_rate_count_scoped($1,$2,$3) as count`, [fx.organizationId, userId, 60]);
    return Number(result.rows[0]!.count);
  });
}

describe('export-guard refusal legibility (CTO darkness doctrine)', () => {
  it('management grain-forbidden refusal records an occurrence-exact audit event', async () => {
    const fx = await fixture();
    // contractor actors hold no organization-grain capability — but here we drive
    // a scope_exceeded refusal through the management lane: row count beyond cap.
    await arrangeRefusalSession(fx.organizationId, fx.managementUserId);
    const decision = await enforceControlledExportGuard({
      organizationId: fx.organizationId, actorUserId: fx.managementUserId, actorType: 'management',
      grain: 'record', rowCount: 99999, artifact: 'probe_artifact', format: 'csv'
    });
    expect(decision.allowed).toBe(false);
    expect(decision.code).toBe('scope_exceeded');
    const rows = await refusalRows(fx.organizationId, fx.managementUserId);
    expect(rows.length).toBe(1);
    expect(rows[0]!.action).toBe('probe_artifact.csv_export_refused');
    expect(rows[0]!.actor_type).toBe('management');
    const reference = rows[0]!.after_reference as Record<string, unknown>;
    expect(reference.artifact).toBe('probe_artifact');
    expect(reference.format).toBe('csv');
    expect(reference.grain).toBe('record');
    expect(reference.rowCount).toBe(99999);
    expect(reference.refusalCode).toBe('scope_exceeded');
    expect(typeof reference.detail).toBe('string');
  });

  it('contractor grain-forbidden refusal records with contractor scope bound', async () => {
    const fx = await fixture();
    await arrangeRefusalSession(fx.organizationId, fx.contractorUserId);
    const decision = await enforceControlledExportGuard({
      organizationId: fx.organizationId, actorUserId: fx.contractorUserId, actorType: 'contractor',
      grain: 'organization', rowCount: 5, artifact: 'contractor_account_statement', format: 'csv',
      contractorId: fx.contractorId
    });
    expect(decision.allowed).toBe(false);
    expect(decision.code).toBe('grain_forbidden');
    const rows = await refusalRows(fx.organizationId, fx.contractorUserId);
    expect(rows.length).toBe(1);
    expect(rows[0]!.actor_type).toBe('contractor');
    const reference = rows[0]!.after_reference as Record<string, unknown>;
    expect(reference.refusalCode).toBe('grain_forbidden');
    expect(reference.grain).toBe('organization');
  });

  it('refusal events never inflate the success-only rate cardinality', async () => {
    const fx = await fixture();
    await arrangeRefusalSession(fx.organizationId, fx.managementUserId);
    const before = await rateCount(fx, 'management', fx.managementUserId);
    // three refusals in-window — if any counted, the rate cardinality would rise
    for (let index = 0; index < 3; index += 1) {
      await enforceControlledExportGuard({
        organizationId: fx.organizationId, actorUserId: fx.managementUserId, actorType: 'management',
        grain: 'record', rowCount: 99999, artifact: 'probe_artifact', format: 'csv'
      });
    }
    const after = await rateCount(fx, 'management', fx.managementUserId);
    expect(after).toBe(before);
    const rows = await refusalRows(fx.organizationId, fx.managementUserId);
    expect(rows.length).toBe(3);
  });

  it('positive path records no refusal row and admits the export', async () => {
    const fx = await fixture();
    await arrangeRefusalSession(fx.organizationId, fx.managementUserId);
    const decision = await enforceControlledExportGuard({
      organizationId: fx.organizationId, actorUserId: fx.managementUserId, actorType: 'management',
      grain: 'record', rowCount: 10, artifact: 'probe_artifact', format: 'csv'
    });
    expect(decision.allowed).toBe(true);
    const rows = await refusalRows(fx.organizationId, fx.managementUserId);
    expect(rows.length).toBe(0);
  });
});
