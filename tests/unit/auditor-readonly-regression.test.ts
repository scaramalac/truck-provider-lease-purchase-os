import '../load-env-helper';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization } from './helpers';

// R-5: named-auditor read-only regression — lane-evidence/compliance/canon-compliance-remediation-spec-2026-12-21.md
// Adversarial fixture: a real user carrying the auditor role, write attempts across
// financial surfaces resolved through the runtime oracle user_has_permission —
// the same function family the enforcement path consumes. Stable probe identifiers
// AUD-R5-* — do not rename without updating the spec.

const AUDITOR_ROLE = 'independent_auditor';

function scanActionWritePermissions(): string[] {
  const dir = join(process.cwd(), 'lib', 'actions');
  const permissions = new Set<string>();
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.ts'))) {
    for (const match of readFileSync(join(dir, file), 'utf-8').matchAll(/requirePermission\('([^']+)'\)/g)) {
      if (match[1] !== undefined) permissions.add(match[1]);
    }
  }
  return [...permissions].filter((p) => !p.endsWith('.read')).sort();
}

// Financial surfaces enumerated by the spec: posting, settlement approval, disbursement, configuration
const FINANCIAL_WRITE_SURFACE_PATTERN = /^(settlement\.|escrow\.|purchase\.manage|title\.manage|ancillary\.manage|ancillary\.consent\.reconcile|governance\.manage|integrations\.manage)/;

describe('R-5: named-auditor read-only regression', () => {
  it('AUD-R5-WRITE-DENIED + AUD-R5-READ + AUD-R5-BIND: auditor writes universally denied, reads permitted, pin bound by exact role name', async () => {
    const fixture = await migrationFixtureDb(async (db) => {
      const orgId = await firstOrganization();
      const user = await db.query<{ id: string }>(
        `insert into users(email, full_name, status) values($1, 'R5 Probe Auditor', 'active') returning id`,
        [`r5-probe-auditor-` + `${Date.now()}@probe.invalid`]
      );
      const userId = user.rows[0]!.id;
      await db.query(`insert into organization_memberships(organization_id, user_id) values($1,$2)`, [orgId, userId]);

      // AUD-R5-BIND: role assignment binds by exact name through the FK — if the role
      // is renamed this insert fails loudly rather than silently weakening the pin.
      await db.query(`insert into user_roles(organization_id, user_id, role_code) values($1,$2,$3)`, [orgId, userId, AUDITOR_ROLE]);
      return { orgId, userId };
    });
    const { orgId, userId } = fixture;
    const outcome = await systemDb(async (db) => {
      const writePermissions = scanActionWritePermissions();
      const financialWrites = writePermissions.filter((p) => FINANCIAL_WRITE_SURFACE_PATTERN.test(p));
      expect(financialWrites.length, 'financial write surfaces must be enumerable from action sources').toBeGreaterThan(0);

      const results: { permission: string; allowed: boolean }[] = [];
      for (const permission of writePermissions) {
        const r = await db.query<{ allowed: boolean }>('select user_has_permission($1,$2,$3) allowed', [orgId, userId, permission]);
        results.push({ permission, allowed: r.rows[0]!.allowed });
      }
      const readResults: { permission: string; allowed: boolean }[] = [];
      for (const permission of ['finance.profitability.read', 'ancillary.read']) {
        const r = await db.query<{ allowed: boolean }>('select user_has_permission($1,$2,$3) allowed', [orgId, userId, permission]);
        readResults.push({ permission, allowed: r.rows[0]!.allowed });
      }
      return { results, readResults };
    }).catch((e) => ({ error: e.message as string }));

    if ('error' in outcome) throw new Error(outcome.error);
    try {
      // AUD-R5-WRITE-DENIED: every scanned write/manage permission resolves false for the auditor
      const allowed = outcome.results.filter((r) => r.allowed);
      expect(allowed.map((r) => r.permission), `auditor write capabilities must be universally denied: ${allowed.map((r) => r.permission).join(',')}`).toEqual([]);

      // AUD-R5-READ: read access on the verification population present — not uselessly locked out
      expect(outcome.readResults.find((r) => r.permission === 'finance.profitability.read')?.allowed,
        'auditor must retain finance.profitability.read for the verification function').toBe(true);
    } finally {
      await migrationFixtureDb(async (db) => {
        await db.query(`delete from user_roles where user_id=$1`, [userId]);
        await db.query(`delete from organization_memberships where user_id=$1`, [userId]);
        await db.query(`delete from users where id=$1`, [userId]);
      });
    }
  });
});
