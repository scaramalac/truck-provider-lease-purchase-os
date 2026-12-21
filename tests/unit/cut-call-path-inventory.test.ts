import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  approvedGovernedFunctionNames,
  authIdentityTables,
  completedScopedLaneImplementations,
  cutCallPathInventory,
  cutCoreFiles,
  cutCoreFunctionContracts,
  scanCutCoreResiduals,
  scanDirectDatabaseAccess,
  scanRuntimeCutSurface,
  type DirectAccessKind
} from '@/lib/cut-call-path-inventory';

function directCountKey(file: string, kind: DirectAccessKind) {
  return `${file}|${kind}`;
}

describe('CUT call-path inventory', () => {
  it('contains stable, complete entries for known critical request paths', () => {
    const ids = cutCallPathInventory.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining([
      'auth-login-credential-verification',
      'auth-login-totp-secret-consumption',
      'session-resolution-and-touch',
      'mfa-setup-page-enrollment-bootstrap',
      'administration-identity-console-reads',
      'select-organization-membership-listing',
      'signature-webhook-ingest-system-lane',
      'audit-log-system-fallback'
    ]));
    for (const item of cutCallPathInventory) {
      expect(fs.existsSync(path.join(process.cwd(), item.file)), item.file).toBe(true);
      expect(item.requestPath.length).toBeGreaterThan(0);
      expect(item.functions.length).toBeGreaterThan(0);
      expect(item.currentUse.length).toBeGreaterThan(20);
      expect(item.cutoverRequirement.length).toBeGreaterThan(20);
      for (const table of item.identityTables) expect(authIdentityTables).toContain(table);
    }
  });

  it('covers every direct anonymous query/systemDb use with exact occurrence accounting', () => {
    const findings = scanRuntimeCutSurface();
    const scannedCounts = new Map<string, number>();
    for (const finding of findings.filter((item) => item.kind !== 'identity-table-sql')) {
      const key = directCountKey(finding.file, finding.kind as DirectAccessKind);
      scannedCounts.set(key, (scannedCounts.get(key) ?? 0) + 1);
    }

    const inventoriedCounts = new Map<string, number>();
    for (const item of cutCallPathInventory) {
      for (const [kind, count] of Object.entries(item.coveredDirectCalls) as [DirectAccessKind, number][]) {
        const key = directCountKey(item.file, kind);
        inventoriedCounts.set(key, (inventoriedCounts.get(key) ?? 0) + count);
      }
    }

    expect(Object.fromEntries(inventoriedCounts)).toEqual(Object.fromEntries(scannedCounts));
  }, 120_000);

  it('exempts only exact approved outer governed functions from direct-access findings', () => {
    for (const functionName of approvedGovernedFunctionNames) {
      const bare = scanDirectDatabaseAccess('fixture.ts', `async function f() { await query('select * from ${functionName}($1)'); }`);
      const qualified = scanDirectDatabaseAccess('fixture.ts', `async function f() { await query('select public.${functionName}($1)'); }`);
      expect(bare, functionName).toEqual([]);
      expect(qualified, functionName).toEqual([]);
    }

    for (const functionName of ['auth_password_matches', 'auth_session_user_id', 'auth_insert_audit', 'auth_resolve_session_future']) {
      const findings = scanDirectDatabaseAccess('fixture.ts', `async function f() { await query('select * from ${functionName}($1)'); }`);
      expect(findings, functionName).toHaveLength(1);
      expect(findings[0]?.kind).toBe('anonymous-query');
    }
  });

  it('covers every auth/identity table SQL reference in runtime source', () => {
    const missing = scanRuntimeCutSurface()
      .filter((finding) => finding.kind === 'identity-table-sql')
      .filter((finding) => !cutCallPathInventory.some((item) => item.file === finding.file && item.identityTables.includes(finding.table!)))
      .map((finding) => `${finding.file}:${finding.table}`);
    expect(missing).toEqual([]);
  }, 120_000);


  it('binds every CUT-core inventory entry to implementation-ready replacement contracts', () => {
    const entryIds = new Set(cutCallPathInventory.map((item) => item.id));
    const covered = new Set<string>();
    for (const contract of cutCoreFunctionContracts) {
      expect(contract.functionName).toMatch(/^auth_[a-z0-9_]+$/);
      expect(contract.sqlSignature.startsWith(`${contract.functionName}(`), contract.functionName).toBe(true);
      expect(contract.sqlSignature).toContain(' returns ');
      expect(contract.executionPolicy).toBe('anonymous-executable');
      expect(contract.inputs.length).toBeGreaterThan(0);
      expect(contract.outputs.length).toBeGreaterThan(0);
      expect(contract.exactCurrentSemantics.length).toBeGreaterThan(0);
      expect(contract.transactionality.length).toBeGreaterThan(20);
      expect(contract.acceptanceProof.length).toBeGreaterThanOrEqual(4);
      for (const id of contract.coversEntryIds) {
        expect(entryIds.has(id), `${contract.functionName} references unknown ${id}`).toBe(true);
        covered.add(id);
      }
    }
    const coreEntries = cutCallPathInventory.filter((item) => (cutCoreFiles as readonly string[]).includes(item.file));
    expect(coreEntries.length).toBeGreaterThan(0);
    for (const item of coreEntries) expect(covered.has(item.id), `${item.id} lacks a replacement contract`).toBe(true);
  });

  it('proves the CUT-core residual baseline is zero after governed cutover', () => {
    const residuals = scanCutCoreResiduals();
    expect(residuals.filter((item) => item.kind !== 'identity-table-sql')).toHaveLength(0);
    expect(residuals.filter((item) => item.kind === 'identity-table-sql')).toHaveLength(0);
    expect(cutCoreFunctionContracts.flatMap((contract) => contract.acceptanceProof).join('\n')).toContain('zero direct query/systemDb calls');
    const productionIsolation = cutCoreFunctionContracts.find((contract) => contract.functionName === 'auth_assert_production_isolation');
    expect(productionIsolation?.coversEntryIds).toEqual(['production-authentication-isolation-probe']);
    expect(productionIsolation?.inputs).toEqual(['No parameters']);
    expect(productionIsolation?.executionPolicy).toBe('anonymous-executable');
    expect(productionIsolation?.outputs.join(' ')).toContain('production authentication isolation check failed');
    expect(productionIsolation?.exactCurrentSemantics.join(' ')).toContain('%@example.invalid');
    for (const item of cutCallPathInventory.filter((entry) => ['lib/actions/auth.ts', 'lib/auth/session.ts', 'app/select-organization/page.tsx'].includes(entry.file))) {
      expect(item.cutoverStatus, item.id).toBe('governed-cutover-complete');
      expect(item.coveredDirectCalls).toEqual({});
      expect(item.governedImplementation).toContain('auth_');
    }
    const dashboardProbe = cutCallPathInventory.find((entry) => entry.id === 'dashboard-migration-probe');
    expect(dashboardProbe?.cutoverStatus).toBe('scoped-lane-cutover-complete');
    expect(dashboardProbe?.coveredDirectCalls).toEqual({});
    expect(dashboardProbe?.governedImplementation).toContain('management withDbContext');
    const membershipCount = cutCallPathInventory.find((entry) => entry.id === 'dashboard-membership-count-projection');
    expect(membershipCount?.cutoverStatus).toBe('governed-cutover-complete');
    expect(membershipCount?.governedImplementation).toContain('auth_identity_user_projection');
    const dashboardSource = fs.readFileSync(path.join(process.cwd(), 'app/(authenticated)/dashboard/page.tsx'), 'utf8');
    expect(dashboardSource).toContain('getSessionTokenHash');
    expect(dashboardSource).toContain('auth_identity_user_projection($1,$2,null,false,false)');
    expect(dashboardSource).not.toMatch(/\b(?:from|join|into|update)\s+organization_memberships\b/);
  });

  it('marks the governed identity display projection cutovers complete with exact evidence', () => {
    for (const id of ['legal-approval-actor-name-projection', 'compliance-owner-identity-projections']) {
      const item = cutCallPathInventory.find((entry) => entry.id === id);
      expect(item?.cutoverStatus, id).toBe('governed-cutover-complete');
      expect(item?.coveredDirectCalls).toEqual({});
      expect(item?.governedImplementation, id).toContain('auth_identity_user_projection');
      expect(item?.governedImplementation, id).toContain('inactive-inclusive');
    }
  });

  it('accepts scoped-lane completion only for explicit nonsecret nonauthority metadata', () => {
    expect(Object.keys(completedScopedLaneImplementations)).toContain('dashboard-migration-probe');
    for (const id of Object.keys(completedScopedLaneImplementations)) {
      const item = cutCallPathInventory.find((entry) => entry.id === id);
      expect(item?.dataClassification, id).toBe('nonsecret-nonauthority-metadata');
      expect(item?.cutoverStatus, id).toBe('scoped-lane-cutover-complete');
    }
  });

  it('keeps the human checklist synchronized with every machine-readable entry', () => {
    const checklist = fs.readFileSync(path.join(process.cwd(), 'docs/CUT_CALL_PATH_INVENTORY.md'), 'utf8');
    for (const item of cutCallPathInventory) expect(checklist).toContain(`\`${item.id}\``);
  });

  it('does not inventory schema, migrations, tests, or implementation changes', () => {
    expect(cutCallPathInventory.every((item) => !item.file.startsWith('db/'))).toBe(true);
    expect(cutCallPathInventory.every((item) => !item.file.startsWith('tests/'))).toBe(true);
  });
});
