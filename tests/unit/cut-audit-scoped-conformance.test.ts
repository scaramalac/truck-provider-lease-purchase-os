import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { auditLog } from '@/lib/audit';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstContractor, firstOrganization, firstUser, suffix } from './helpers';

// Wave-2B tranche-1b (0299) production-shaped arrangement: the management/contractor fallback
// branch reaches audit_insert_scoped through withDbContext, which auto-populates the session
// token hash from the request cookie. Bare fallback audit tests therefore arrange a real
// auth_sessions row and serve its raw token through the cookies jar — exactly how request-time
// code paths run in production.
const sessionCookieState = vi.hoisted(() => ({ rawToken: '' }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (name === 'lpos_session' && sessionCookieState.rawToken ? { value: sessionCookieState.rawToken } : undefined)
  })
}));

async function arrangeFallbackSession(organizationId: string, userId: string) {
  const rawToken = `cut-audit-${Math.random().toString(36).slice(2)}`;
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

type AuditRow = {
  actor_type: string;
  before_hash: string | null;
  after_hash: string | null;
  before_reference: Record<string, unknown> | null;
  after_reference: Record<string, unknown> | null;
  request_id: string;
  approval_reference: string | null;
  application_version: string;
  business_config_version_id: string | null;
  contract_instance_id: string | null;
};

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(filePath);
    return /\.tsx?$/.test(entry.name) ? [filePath] : [];
  }).sort();
}

function scanNestedBareAuditLogs(file: string, text: string) {
  const sourceFile = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const violations: string[] = [];
  const expressionText = (node: ts.CallExpression) => node.expression.getText(sourceFile);
  const scanCallback = (callback: ts.Node, contextName: string) => {
    const visitNested = (node: ts.Node): void => {
      if (ts.isCallExpression(node) && expressionText(node) === 'auditLog' && node.arguments.length < 2) {
        const position = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
        violations.push(`${file}:${position.line + 1} bare auditLog inside ${contextName}`);
      }
      ts.forEachChild(node, visitNested);
    };
    visitNested(callback);
  };
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const contextName = expressionText(node);
      if (contextName === 'withDbContext' || contextName === 'systemDb') {
        for (const argument of node.arguments) {
          if (ts.isArrowFunction(argument) || ts.isFunctionExpression(argument)) scanCallback(argument, contextName);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return violations;
}

function nestedBareAuditLogViolations() {
  return ['app', 'lib']
    .flatMap((root) => sourceFiles(root))
    .flatMap((file) => scanNestedBareAuditLogs(file, readFileSync(file, 'utf8')));
}

async function auditRow(organizationId: string, action: string) {
  return systemDb(async (db) => db.query<AuditRow>(
    `select actor_type,before_hash,after_hash,before_reference,after_reference,request_id,approval_reference,application_version,business_config_version_id::text,contract_instance_id::text
       from audit_events where organization_id=$1 and action=$2 order by created_at desc limit 1`,
    [organizationId, action]
  ));
}

describe('CUT audit_insert_scoped native pass-through', () => {
  it('keeps request-runtime audit fallbacks behind the expanded governed-function branch without compatibility packing', () => {
    const source = readFileSync('lib/audit.ts', 'utf8');
    const scopedBranch = source.indexOf("if (!client && (input.actorType === 'management' || input.actorType === 'contractor'))");
    const legacyBranch = source.indexOf('else await systemDb');
    expect(scopedBranch).toBeGreaterThan(-1);
    expect(legacyBranch).toBeGreaterThan(scopedBranch);
    expect(source).toContain('select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10,$11,$12,$13,$14,$15) id');
    expect(source).toContain("if (!input.organizationId) throw new Error('scoped audit insertion requires organization scope')");
    expect(source).toContain("if (input.actorType === 'contractor' && !input.contractorId) throw new Error('contractor-scoped audit insertion requires contractor scope')");
    expect(source).not.toContain('auditCompatibility');
    expect(source).not.toContain('compatibilityReference');
  });

  it('ratchets the rule that bare audit fallback must not cross transaction connections', () => {
    const badWithDbContext = scanNestedBareAuditLogs('fixture.ts', `
      async function bad() {
        await withDbContext({ actorType: 'management' }, async (db) => {
          await db.query('select 1');
          await auditLog({ action: 'bad' });
        });
      }
    `);
    const badSystemDb = scanNestedBareAuditLogs('fixture.ts', `
      async function bad() {
        await systemDb(async (db) => {
          await db.query('select 1');
          await auditLog({ action: 'bad' });
        });
      }
    `);
    const explicitClient = scanNestedBareAuditLogs('fixture.ts', `
      async function good() {
        await withDbContext({ actorType: 'management' }, async (db) => {
          await auditLog({ action: 'good' }, db);
        });
      }
    `);
    expect(badWithDbContext).toHaveLength(1);
    expect(badWithDbContext[0]).toContain('withDbContext');
    expect(badSystemDb).toHaveLength(1);
    expect(badSystemDb[0]).toContain('systemDb');
    expect(explicitClient).toEqual([]);
    expect(nestedBareAuditLogViolations()).toEqual([]);

    const documentation = readFileSync('docs/PHASE13_RUNTIME_ACTOR_IDENTITY.md', 'utf8');
    expect(documentation).toContain('Audit evidence must never cross connections within one logical transaction');
    expect(documentation).toContain('indirect helper flows');
    expect(documentation).toContain('bare separate-connection fallback is not a nested-transaction mechanism');

    const performanceSource = readFileSync('lib/actions/performance-analytics.ts', 'utf8');
    expect(performanceSource).toMatch(/performance\.alert_rule_updated[\s\S]*?\}, db\);/);
    expect(performanceSource).toMatch(/performance\.alert_event_updated[\s\S]*?\}, db\);/);
  });

  it('regression-probes nested audit writes after an outer audit insert on the same transaction connection', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const actorUserId = await firstUser();
    const firstAction = `test.cut_audit_nested_outer_${tag}`;
    const secondAction = `test.cut_audit_nested_inner_${tag}`;
    const rows = await withDbContext({ actorType: 'management', organizationId, userId: actorUserId }, async (db) => {
      await auditLog({ organizationId, actorUserId, actorType: 'management', action: firstAction, entityType: 'test_cut_audit' }, db);
      await auditLog({ organizationId, actorUserId, actorType: 'management', action: secondAction, entityType: 'test_cut_audit' }, db);
      return db.query<{ action: string; chain_sequence: string; previous_chain_hash: string | null; chain_hash: string | null }>(
        `select action,chain_sequence::text,previous_chain_hash,chain_hash from audit_events where organization_id=$1 and action=any($2::text[]) order by chain_sequence`,
        [organizationId, [firstAction, secondAction]]
      );
    });
    expect(rows.rows.map((row) => row.action)).toEqual([firstAction, secondAction]);
    expect(BigInt(rows.rows[1]!.chain_sequence)).toBeGreaterThan(BigInt(rows.rows[0]!.chain_sequence));
    expect(rows.rows[1]!.previous_chain_hash).toBe(rows.rows[0]!.chain_hash);
  });

  it('uses the governed function for management fallback audits while preserving native evidence fields exactly', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const actorUserId = await firstUser();
    const businessConfigVersionId = randomUUID();
    const contractInstanceId = randomUUID();
    const action = `test.cut_audit_management_fallback_${tag}`;
    await arrangeFallbackSession(organizationId, actorUserId);
    await auditLog({
      organizationId,
      actorUserId,
      actorType: 'management',
      action,
      entityType: 'test_cut_audit',
      beforeHash: 'a'.repeat(64),
      afterHash: 'b'.repeat(64),
      beforeReference: { before: tag },
      afterReference: { after: tag },
      requestId: `request-${tag}`,
      approvalReference: `approval-${tag}`,
      applicationVersion: `application-${tag}`,
      businessConfigVersionId,
      contractInstanceId
    });
    const result = await auditRow(organizationId, action);
    expect(result.rows[0]).toEqual({
      actor_type: 'management',
      before_hash: 'a'.repeat(64),
      after_hash: 'b'.repeat(64),
      before_reference: { before: tag },
      after_reference: { after: tag },
      request_id: `request-${tag}`,
      approval_reference: `approval-${tag}`,
      application_version: `application-${tag}`,
      business_config_version_id: businessConfigVersionId,
      contract_instance_id: contractInstanceId
    });
  });

  it('uses the governed function for contractor-scoped fallback audits and database-native fallbacks', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const contractorId = await firstContractor(organizationId);
    const action = `test.cut_audit_contractor_fallback_${tag}`;
    await arrangeFallbackSession(organizationId, await firstUser());
    await auditLog({
      organizationId,
      contractorId,
      actorType: 'contractor',
      action,
      entityType: 'test_cut_audit',
      beforeHash: 'c'.repeat(64),
      beforeReference: { probe: tag }
    });
    const result = await auditRow(organizationId, action);
    expect(result.rows[0]).toMatchObject({
      actor_type: 'contractor',
      before_hash: 'c'.repeat(64),
      before_reference: { probe: tag },
      application_version: 'scoped-audit-native-fields-0226'
    });
    expect(result.rows[0]?.request_id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('fails closed when contractor scope cannot be proven', async () => {
    const organizationId = await firstOrganization();
    await expect(auditLog({
      organizationId,
      actorType: 'contractor',
      action: `test.cut_audit_contractor_unscoped_${suffix()}`,
      entityType: 'test_cut_audit'
    })).rejects.toThrow('contractor-scoped audit insertion requires contractor scope');
  });

  it('preserves caller-supplied transaction-client behavior for controlled system jobs', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const action = `test.cut_audit_controlled_transaction_${tag}`;
    await systemDb(async (db) => auditLog({
      organizationId,
      actorType: 'management',
      action,
      entityType: 'test_cut_audit',
      afterHash: 'e'.repeat(64),
      applicationVersion: 'controlled-system-transaction'
    }, db));
    const result = await auditRow(organizationId, action);
    expect(result.rows[0]).toMatchObject({
      actor_type: 'management',
      after_hash: 'e'.repeat(64),
      application_version: 'controlled-system-transaction'
    });
  });

  it('preserves controlled system-job audit behavior outside request runtime', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const action = `test.cut_audit_system_job_${tag}`;
    await auditLog({
      organizationId,
      actorType: 'system',
      action,
      entityType: 'test_cut_audit',
      afterHash: 'd'.repeat(64),
      applicationVersion: 'synthetic-system-job'
    });
    const result = await auditRow(organizationId, action);
    expect(result.rows[0]).toMatchObject({
      actor_type: 'system',
      after_hash: 'd'.repeat(64),
      application_version: 'synthetic-system-job'
    });
  });
});
