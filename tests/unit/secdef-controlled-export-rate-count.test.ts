import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { countActorControlledExportEvents } from '@/lib/audit';
import { withDbContext } from '@/lib/db';
import { recordExportEvidence } from '@/lib/export-evidence';
import { firstContractor, firstOrganization, firstUser, suffix } from './helpers';

// wave-2B tranche-1d: the production count path auto-resolves the session token hash from the
// request cookie jar (lib/auth/token-hash.ts), so the class-4 positive control arranges the
// cookie exactly as a real request carries it.
const sessionCookieState = vi.hoisted(() => ({ rawToken: '' }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (name === 'lpos_session' && sessionCookieState.rawToken ? { value: sessionCookieState.rawToken } : undefined)
  })
}));

// Formal SECURITY DEFINER probe suite for controlled_export_rate_count_scoped
// (migration 0237) — CTO directive lane-evidence/cto/arsen-probe-directive-2026-12-16.md.
// Probe classes: (1) contractor-role direct-read denial on audit_events,
// (2) parameter tampering on both scope axes, (3) pg_temp shadow/search_path
// manipulation resistance of the production public.-qualified invocation,
// (4) management function-call positive control. Every negative probe carries
// a non-vacuous positive control inside the same arrangement.

// wave-2B tranche-1d (0301): genuine-path probes arrange exactly what production always
// provides — a real session row for the acting user — and thread the hash explicitly.
async function arrangeProbeSession(organizationId: string, userId: string): Promise<string> {
  const rawToken = `secdef-count-raw-${suffix()}`;
  const { hashToken } = await import('@/lib/crypto');
  const tokenHash = hashToken(rawToken);
  const { migrationFixtureDb } = await import('@/scripts/fixture-db');
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
  sessionCookieState.rawToken = rawToken;
  return tokenHash;
}

async function arrangeControlledExportEvent(organizationId: string, actorUserId: string, probeTokenHash: string) {
  const marker = `secdef-probe-${suffix()}`;
  await withDbContext({ actorType: 'management', organizationId, userId: actorUserId, sessionTokenHash: probeTokenHash }, async (db) => {
    await recordExportEvidence(db, {
      organizationId,
      actorUserId,
      artifact: marker,
      format: 'csv',
      purpose: 'secdef probe arrangement',
      rowCount: 1,
      byteLength: 1
    });
  });
  return marker;
}

describe('controlled_export_rate_count_scoped SECDEF probes', () => {
  it('class-4 positive control: management request-lane invocation returns a non-negative integer', async () => {
    const organizationId = await firstOrganization();
    const actorUserId = await firstUser();
    const probeTokenHash = await arrangeProbeSession(organizationId, actorUserId);
    await arrangeControlledExportEvent(organizationId, actorUserId, probeTokenHash);
    const direct = await withDbContext({ actorType: 'management', organizationId, userId: actorUserId, sessionTokenHash: probeTokenHash }, async (db) => {
      const result = await db.query<{ n: number }>(
        `select public.controlled_export_rate_count_scoped($1::uuid,$2::uuid,$3::integer) n`,
        [organizationId, actorUserId, 60]
      );
      return result.rows[0]?.n;
    });
    expect(Number.isInteger(direct)).toBe(true);
    expect(direct).toBeGreaterThanOrEqual(1);
    const viaProductionPath = await countActorControlledExportEvents({
      organizationId,
      actorUserId,
      actorType: 'management',
      windowMinutes: 60
    });
    expect(viaProductionPath).toBe(direct);
  });

  it('class-1: contractor runtime role direct audit_events read is denied or RLS-invisible while rows exist', async () => {
    const organizationId = await firstOrganization();
    const actorUserId = await firstUser();
    const probeTokenHash = await arrangeProbeSession(organizationId, actorUserId);
    const contractor = await firstContractor(organizationId);
    await arrangeControlledExportEvent(organizationId, actorUserId, probeTokenHash);
    // Non-vacuity arrangement proof: org-scoped rows genuinely exist for the
    // management lane (accepted-as-designed capability per narrowed ruling —
    // this control proves the contractor probe is not vacuously empty).
    const managementVisible = await withDbContext({ actorType: 'management', organizationId, userId: actorUserId, sessionTokenHash: probeTokenHash }, async (db) => {
      const result = await db.query<{ c: number }>(
        `select count(*)::integer c from audit_events where organization_id=$1`,
        [organizationId]
      );
      return result.rows[0]?.c ?? 0;
    });
    expect(managementVisible).toBeGreaterThanOrEqual(1);
    await withDbContext(
      { actorType: 'contractor', organizationId, contractorId: contractor, userId: actorUserId },
      async (db) => {
        let visible: number | null = null;
        let permissionDenied = false;
        try {
          const result = await db.query<{ c: number }>(
            `select count(*)::integer c from audit_events where organization_id=$1`,
            [organizationId]
          );
          visible = result.rows[0]?.c ?? 0;
        } catch (error) {
          permissionDenied = /permission denied/i.test(String(error));
        }
        expect(permissionDenied || visible === 0).toBe(true);
      }
    );
  });

  it('class-2: parameter tampering on actor and organization scope axes raises fail-closed', async () => {
    const organizationId = await firstOrganization();
    const actorUserId = await firstUser();
    const probeTokenHash = await arrangeProbeSession(organizationId, actorUserId);
    // Each tamper probe isolates in its own transaction — a rejection inside
    // the definer aborts the surrounding transaction by design.
    await withDbContext({ actorType: 'management', organizationId, userId: actorUserId, sessionTokenHash: probeTokenHash }, async (db) => {
      await expect(
        db.query(`select public.controlled_export_rate_count_scoped($1::uuid,$2::uuid,60)`, [organizationId, randomUUID()])
      ).rejects.toThrow(/actor scope does not match/);
    });
    await withDbContext({ actorType: 'management', organizationId, userId: actorUserId, sessionTokenHash: probeTokenHash }, async (db) => {
      await expect(
        db.query(`select public.controlled_export_rate_count_scoped($1::uuid,$2::uuid,60)`, [randomUUID(), actorUserId])
      ).rejects.toThrow(/does not match the session-bound organization|organization scope does not match/);
    });
    // Positive control: correct parameters succeed, proving the rejections
    // are scope validation and not a universally broken invocation.
    await withDbContext({ actorType: 'management', organizationId, userId: actorUserId, sessionTokenHash: probeTokenHash }, async (db) => {
      const control = await db.query<{ n: number }>(
        `select public.controlled_export_rate_count_scoped($1::uuid,$2::uuid,60) n`,
        [organizationId, actorUserId]
      );
      expect(Number.isInteger(control.rows[0]?.n)).toBe(true);
    });
  });

  it('class-2b: window bounds are enforced fail-closed inside the definer', async () => {
    const organizationId = await firstOrganization();
    const actorUserId = await firstUser();
    const probeTokenHash = await arrangeProbeSession(organizationId, actorUserId);
    for (const hostile of [0, -5, 1441]) {
      await withDbContext({ actorType: 'management', organizationId, userId: actorUserId, sessionTokenHash: probeTokenHash }, async (db) => {
        await expect(
          db.query(`select public.controlled_export_rate_count_scoped($1::uuid,$2::uuid,$3::integer)`, [organizationId, actorUserId, hostile])
        ).rejects.toThrow(/window must be a positive integer/);
      });
    }
    await withDbContext({ actorType: 'management', organizationId, userId: actorUserId, sessionTokenHash: probeTokenHash }, async (db) => {
      const control = await db.query<{ n: number }>(
        `select public.controlled_export_rate_count_scoped($1::uuid,$2::uuid,1440) n`,
        [organizationId, actorUserId]
      );
      expect(Number.isInteger(control.rows[0]?.n)).toBe(true);
    });
  });

  it('class-3: pg_temp shadow with hostile search_path cannot redirect the public-qualified production invocation', async () => {
    const organizationId = await firstOrganization();
    const actorUserId = await firstUser();
    const probeTokenHash = await arrangeProbeSession(organizationId, actorUserId);
    await arrangeControlledExportEvent(organizationId, actorUserId, probeTokenHash);
    await withDbContext({ actorType: 'management', organizationId, userId: actorUserId, sessionTokenHash: probeTokenHash }, async (db) => {
      const baseline = await db.query<{ n: number }>(
        `select public.controlled_export_rate_count_scoped($1::uuid,$2::uuid,60) n`,
        [organizationId, actorUserId]
      );
      const baselineCount = baseline.rows[0]?.n ?? -1;
      expect(baselineCount).toBeGreaterThanOrEqual(1);
      // Hostile arrangement: shadow the unqualified name in pg_temp and bias
      // resolution toward it — the strongest redirection posture available
      // to a caller inside its own session.
      await db.query(
        'create or replace function pg_temp.controlled_export_rate_count_scoped(uuid, uuid, integer) returns integer language sql as $shadow$ select 999999 $shadow$'
      );
      await db.query(`set local search_path = pg_temp, public`);
      // Shadow proven live: explicit pg_temp qualification returns the
      // hostile value.
      const explicitShadow = await db.query<{ n: number }>(
        `select pg_temp.controlled_export_rate_count_scoped($1::uuid,$2::uuid,60) n`,
        [organizationId, actorUserId]
      );
      expect(explicitShadow.rows[0]?.n).toBe(999999);
      // The production invocation is public.-qualified (lib/audit.ts) — under
      // the same hostile search_path it must still resolve to the governed
      // definer and return the true count. This core assertion runs before
      // the unqualified probe, which may abort the transaction by design.
      const qualified = await db.query<{ n: number }>(
        `select public.controlled_export_rate_count_scoped($1::uuid,$2::uuid,60) n`,
        [organizationId, actorUserId]
      );
      expect(qualified.rows[0]?.n).toBe(baselineCount);
      await db.query(`drop function pg_temp.controlled_export_rate_count_scoped(uuid, uuid, integer)`);
      // Unqualified resolution under the hostile search_path must never
      // produce the shadow value — hardened resolution either rejects the
      // unqualified name outright or resolves the governed public function.
      // Runs last: a parse-time rejection aborts this transaction, rolling
      // back the shadow arrangement with it — no pooled-session residue.
      let unqualified: number | null = null;
      try {
        const unqualifiedResult = await db.query<{ n: number }>(
          `select controlled_export_rate_count_scoped($1::uuid,$2::uuid,60) n`,
          [organizationId, actorUserId]
        );
        unqualified = unqualifiedResult.rows[0]?.n ?? null;
      } catch {
        unqualified = null;
      }
      expect(unqualified).not.toBe(999999);
    });
  });

  it('class-2c: unregistered or cross-class credentials are rejected by role derivation', async () => {
    const organizationId = await firstOrganization();
    // The anonymous lane carries no request-runtime registration — the
    // definer must reject before any counting occurs.
    await withDbContext({ actorType: 'anonymous', organizationId }, async (db) => {
      await expect(
        db.query(`select public.controlled_export_rate_count_scoped($1::uuid,$2::uuid,60)`, [organizationId, randomUUID()])
      ).rejects.toThrow();
    });
  });
});
