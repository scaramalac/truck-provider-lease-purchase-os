import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { auditPostedRowPrivileges, POSTED_ROW_PRIVILEGE_BASELINE_HASH } from '@/lib/posted-row-privilege-audit';

// R-3 probes — lane-evidence/compliance/canon-compliance-remediation-spec-2026-12-21.md
// The audit is ratcheted (hash-pinned baseline) so privilege drift fails CI. Probe identifier
// R-3 is stable per the spec.

describe('R-3 posted-row privilege audit (spec item R-3)', () => {
  it('R-3 probe 1: audit executes green against the current schema', async () => {
    const violations = await systemDb(async (db) => auditPostedRowPrivileges(db));
    expect(violations).toEqual([]);
    expect(POSTED_ROW_PRIVILEGE_BASELINE_HASH).toMatch(/^[0-9a-f]{64}$/);
  }, 30_000);

  it('R-3 probes 2+3: an unratcheted direct UPDATE grant fails the audit naming it; revocation returns green', async () => {
    // Grant/revoke run inside one transaction in the migration-owner lane; nothing persists
    // because the revocation completes before commit — the live privilege state is untouched.
    // The entire fixture runs inside one rolled-back transaction: role creation, grant, and
    // revoke are transactional in postgres, so throwing at the end leaves zero residue —
    // no scratch role, no grants, nothing persisted.
    await expect(
      migrationFixtureDb(async (db) => {
        // PUBLIC is a pseudo-grantee outside the ratcheted set — no role creation needed
        await db.query(`grant update on journal_entries to public`);

        const violations = await auditPostedRowPrivileges(db);
        expect(violations.length).toBeGreaterThan(0);
        const named = violations.find((v) => v.kind === 'unratcheted_grant' && v.grantee === 'public' && v.tableName === 'journal_entries' && v.privilegeType === 'UPDATE');
        expect(named, 'audit must name the violating grant').toBeTruthy();

        await db.query(`revoke update on journal_entries from public`);
        const restored = await auditPostedRowPrivileges(db);
        expect(restored.filter((v) => v.grantee === 'public')).toEqual([]);
        throw new Error('__rollback_privilege_fixture__');
      })
    ).rejects.toThrow('__rollback_privilege_fixture__');

    // post-transaction: live schema still green
    const finalViolations = await systemDb(async (db) => auditPostedRowPrivileges(db));
    expect(finalViolations).toEqual([]);
  }, 30_000);
});
