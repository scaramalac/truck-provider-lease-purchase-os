import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { gateCArrangementParameterMatrix } from '@/scripts/gate-c-parameter-matrix';
import { evaluateParameterMatrix, type ParameterMatrixViolation } from '@/scripts/gate-c-parameter-matrix-scan';

const ADMIN_ENTRY = gateCArrangementParameterMatrix.find((entry) => entry.helperId === 'admin-optimistic-concurrency.createSessionUser')!;
const ESCROW_ENTRY = gateCArrangementParameterMatrix.find((entry) => entry.helperId === 'escrow-interest-concurrency.createSessionUser')!;
const CORRECTION_ENTRY = gateCArrangementParameterMatrix.find((entry) => entry.helperId === 'correction-action-permission-boundary.createSessionUser')!;
const ROB_ENTRY = gateCArrangementParameterMatrix.find((entry) => entry.helperId === 'rob-validation-guards-hardening.createSessionUser')!;

function scratchRoot(mutate: (source: string) => string, file = ADMIN_ENTRY.file) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gatec-matrix-'));
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const source = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(target, mutate(source));
  return root;
}

function kinds(violations: ParameterMatrixViolation[]) {
  return violations.map((violation) => violation.kind);
}

describe('Gate-C arrangement parameter matrix', () => {
  it('holds with zero violations against the current repository tree', () => {
    const violations = evaluateParameterMatrix(process.cwd(), gateCArrangementParameterMatrix);
    expect(violations).toEqual([]);
  });

  it('negative control: an unmutated helper copy produces no violations', () => {
    const root = scratchRoot((source) => source);
    expect(evaluateParameterMatrix(root, [ADMIN_ENTRY])).toEqual([]);
  });

  it('positive control: a broadened permission literal at an approved call site is detected', () => {
    const root = scratchRoot((source) => source.replace(
      "permissions: ['governance.manage']",
      "permissions: ['governance.manage', 'auth.control_plane.admin']"
    ));
    const violations = evaluateParameterMatrix(root, [ADMIN_ENTRY]);
    expect(kinds(violations)).toContain('unapproved_permission_literal');
    expect(violations.find((violation) => violation.kind === 'unapproved_permission_literal')?.detail).toContain('auth.control_plane.admin');
  });

  it('positive control: a new call site of the shared helper is detected', () => {
    const root = scratchRoot((source) => source + "\nasync function extraCaller(db: never) { await createSessionUser(db, { organizationId: 'x', tag: 'y', label: 'z', permissions: ['governance.manage'] }); }\n");
    const violations = evaluateParameterMatrix(root, [ADMIN_ENTRY]);
    expect(kinds(violations)).toContain('unapproved_call_site');
  });

  it('positive control: a non-statically-resolvable permission argument fails closed', () => {
    const root = scratchRoot((source) => source.replace(
      "permissions: ['governance.manage']",
      'permissions: dynamicPermissions'
    ));
    const violations = evaluateParameterMatrix(root, [ADMIN_ENTRY]);
    expect(kinds(violations)).toContain('nonstatic_security_argument');
  });

  it('positive control: helper body drift is detected even when SQL text is unchanged', () => {
    const root = scratchRoot((source) => source.replace(
      'Optimistic concurrency synthetic',
      'Optimistic concurrency drifted'
    ));
    const violations = evaluateParameterMatrix(root, [ADMIN_ENTRY]);
    expect(kinds(violations)).toContain('helper_body_drift');
  });

  it('positive control: a realistic email domain inside the helper body is detected', () => {
    const root = scratchRoot((source) => source.replace('example.invalid', 'contractors.realworldops.com'));
    const violations = evaluateParameterMatrix(root, [ADMIN_ENTRY]);
    expect(kinds(violations)).toContain('unapproved_email_domain');
    expect(kinds(violations)).toContain('helper_body_drift');
  });

  it('positive control: removal of an approved call site is detected as stale-matrix drift', () => {
    const root = scratchRoot((source) => source.replace(
      "return migrationFixtureDb(async (db) => createSessionUser(db, { organizationId, tag, label, permissions: ['governance.manage'] }));",
      'throw new Error("removed");'
    ));
    const violations = evaluateParameterMatrix(root, [ADMIN_ENTRY]);
    expect(kinds(violations)).toContain('missing_approved_call_site');
  });

  it('positive control: a broadened role literal in the escrow variant is detected', () => {
    const root = scratchRoot((source) => source.replace(
      "roleCode: 'financial_controller'",
      "roleCode: 'company_owner'"
    ), ESCROW_ENTRY.file);
    const violations = evaluateParameterMatrix(root, [ESCROW_ENTRY]);
    expect(kinds(violations)).toContain('unapproved_role_literal');
    expect(violations.find((violation) => violation.kind === 'unapproved_role_literal')?.detail).toContain('company_owner');
  });

  it('positive control: a missing helper fails closed rather than vacuously passing', () => {
    const root = scratchRoot((source) => source.replace('async function createSessionUser', 'async function renamedSessionUser'));
    const violations = evaluateParameterMatrix(root, [ADMIN_ENTRY]);
    expect(kinds(violations)).toContain('helper_missing');
  });


  it('positive control: permission broadening hidden inside an IIFE input expression fails closed', () => {
    const root = scratchRoot((source) => source.replace(
      "createSessionUser(db, { organizationId, tag, label, permissions: ['governance.manage'] })",
      "createSessionUser(db, (() => ({ organizationId, tag, label, permissions: ['governance.manage', 'auth.control_plane.admin'] }))())"
    ));
    const violations = evaluateParameterMatrix(root, [ADMIN_ENTRY]);
    expect(kinds(violations)).toContain('unresolved_security_input');
  });

  it('positive control: a factory-produced input object fails closed', () => {
    const root = scratchRoot((source) => source.replace(
      "createSessionUser(db, { organizationId, tag, label, permissions: ['governance.manage'] })",
      'createSessionUser(db, buildInput(organizationId, tag, label))'
    ));
    const violations = evaluateParameterMatrix(root, [ADMIN_ENTRY]);
    expect(kinds(violations)).toContain('unresolved_security_input');
  });

  it('positive control: aliased invocation of a registered helper fails closed', () => {
    const root = scratchRoot((source) => source + "\nasync function aliasCaller(db: never) { const aliasSessionUser = createSessionUser; await aliasSessionUser(db, { organizationId: 'x', tag: 'y', label: 'z', permissions: ['auth.control_plane.admin'] }); }\n");
    const violations = evaluateParameterMatrix(root, [ADMIN_ENTRY]);
    expect(kinds(violations)).toContain('unapproved_helper_reference');
  });

  it('positive control: a spread element inside the input object fails closed', () => {
    const root = scratchRoot((source) => source.replace(
      "createSessionUser(db, { organizationId, tag, label, permissions: ['governance.manage'] })",
      "createSessionUser(db, { organizationId, tag, label, permissions: ['governance.manage'], ...smuggledGrants })"
    ));
    const violations = evaluateParameterMatrix(root, [ADMIN_ENTRY]);
    expect(kinds(violations)).toContain('nonstatic_security_argument');
  });

  it('positive control: a shorthand security property fails closed as a variable reference', () => {
    const root = scratchRoot((source) => source.replace(
      "createSessionUser(db, { organizationId, tag, label, permissions: ['governance.manage'] })",
      'createSessionUser(db, { organizationId, tag, label, permissions })'
    ));
    const violations = evaluateParameterMatrix(root, [ADMIN_ENTRY]);
    expect(kinds(violations)).toContain('nonstatic_security_argument');
  });

  it('positive control: an approved-dynamic exception does not authorize a different dynamic expression', () => {
    const root = scratchRoot((source) => source.replace(
      'roleCode: prepareOnlyRole',
      'roleCode: someOtherRuntimeRole'
    ), CORRECTION_ENTRY.file);
    const violations = evaluateParameterMatrix(root, [CORRECTION_ENTRY]);
    expect(kinds(violations)).toContain('nonstatic_security_argument');
  });

  it('positive control: the real-tree approved-dynamic exception itself matches and produces no violation', () => {
    const root = scratchRoot((source) => source, CORRECTION_ENTRY.file);
    const violations = evaluateParameterMatrix(root, [CORRECTION_ENTRY]);
    expect(violations.filter((violation) => violation.kind === 'nonstatic_security_argument' || violation.kind === 'stale_dynamic_exception')).toEqual([]);
  });

  it('matrix entries are mechanically well-formed', () => {
    for (const entry of gateCArrangementParameterMatrix) {
      expect(entry.bodySha256).toMatch(/^[0-9a-f]{64}$/);
      expect(entry.approvedCallSites.length).toBeGreaterThan(0);
      expect(entry.file).toMatch(/^(tests|scripts)\//);
      expect(entry.rationale.length).toBeGreaterThan(40);
    }
  });

  it('positive control: post-initializer push mutation of a module-const permission array fails closed', () => {
    const root = scratchRoot((source) => source.replace(
      'const PERMISSIONS = [',
      "const PERMISSIONS_MUTATE_PROBE = [];\nconst PERMISSIONS = ["
    ).replace(
      'const PERMISSIONS_MUTATE_PROBE = [];',
      "const PERMISSIONS_MUTATE_PROBE = [];\nPERMISSIONS_MUTATE_PROBE.push('x');\nsetTimeout(() => undefined, 0);"
    ), ROB_ENTRY.file);
    // baseline: probe-only mutation of an unrelated array does not corrupt PERMISSIONS resolution
    expect(evaluateParameterMatrix(root, [ROB_ENTRY]).filter((violation) => violation.kind === 'mutable_security_const')).toEqual([]);
    const mutated = scratchRoot((source) => source.replace(
      'async function createSessionUser',
      "PERMISSIONS.push('auth.control_plane.admin');\nasync function createSessionUser"
    ), ROB_ENTRY.file);
    const violations = evaluateParameterMatrix(mutated, [ROB_ENTRY]);
    expect(kinds(violations)).toContain('mutable_security_const');
  });

  it('positive control: index-write mutation of a module-const permission array fails closed', () => {
    const root = scratchRoot((source) => source.replace(
      'async function createSessionUser',
      "PERMISSIONS[0] = 'auth.control_plane.admin';\nasync function createSessionUser"
    ), ROB_ENTRY.file);
    const violations = evaluateParameterMatrix(root, [ROB_ENTRY]);
    expect(kinds(violations)).toContain('mutable_security_const');
  });

  it('positive control: splice mutation of a module-const permission array fails closed', () => {
    const root = scratchRoot((source) => source.replace(
      'async function createSessionUser',
      "PERMISSIONS.splice(0, 1, 'auth.control_plane.admin');\nasync function createSessionUser"
    ), ROB_ENTRY.file);
    const violations = evaluateParameterMatrix(root, [ROB_ENTRY]);
    expect(kinds(violations)).toContain('mutable_security_const');
  });

  it('positive control: escape of a module-const permission array to an unanalyzable callee fails closed', () => {
    const root = scratchRoot((source) => source.replace(
      'async function createSessionUser',
      "declare function auditGrantSink(value: unknown): void;\nauditGrantSink(PERMISSIONS);\nasync function createSessionUser"
    ), ROB_ENTRY.file);
    const violations = evaluateParameterMatrix(root, [ROB_ENTRY]);
    expect(kinds(violations)).toContain('mutable_security_const');
  });

  it('positive control: non-mutating reads of a module-const permission array do not fail closed', () => {
    const root = scratchRoot((source) => source.replace(
      'async function createSessionUser',
      "const permissionCount = PERMISSIONS.length + PERMISSIONS.includes('governance.manage') ? 1 : 0;\nvoid permissionCount;\nasync function createSessionUser"
    ), ROB_ENTRY.file);
    const violations = evaluateParameterMatrix(root, [ROB_ENTRY]);
    expect(violations.filter((violation) => violation.kind === 'mutable_security_const')).toEqual([]);
  });

  it('positive control: lexical shadowing of a module const misresolution is scope-aware', () => {
    const root = scratchRoot((source) => source.replace(
      'const sessionToken = await createSessionUser(db, PERMISSIONS);',
      "const PERMISSIONS = ['auth.control_plane.admin'];\n      const sessionToken = await createSessionUser(db, PERMISSIONS);"
    ), ROB_ENTRY.file);
    const violations = evaluateParameterMatrix(root, [ROB_ENTRY]);
    expect(kinds(violations)).toContain('unapproved_permission_literal');
  });

  it('positive control: direct lexical eval in a pinned arrangement-helper file fails closed', () => {
    const root = scratchRoot((source) => source + "\neval('1');\n", ROB_ENTRY.file);
    const violations = evaluateParameterMatrix(root, [ROB_ENTRY]);
    expect(kinds(violations)).toContain('dynamic_code_primitive');
    expect(violations.find((violation) => violation.kind === 'dynamic_code_primitive')?.detail).toContain('eval');
  });

  it('positive control: new Function in a pinned arrangement-helper file fails closed', () => {
    const root = scratchRoot((source) => source + "\nnew Function('return 1');\n", ROB_ENTRY.file);
    const violations = evaluateParameterMatrix(root, [ROB_ENTRY]);
    expect(kinds(violations)).toContain('dynamic_code_primitive');
  });
});
