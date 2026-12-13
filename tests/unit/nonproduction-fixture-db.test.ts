import '../load-env-helper';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import ts from 'typescript';
import { migrationFixtureDb, requireMigrationOwnerFixtureDatabaseUrl } from '@/scripts/fixture-db';

const migrationUrl = 'postgresql://migration_owner:secret@localhost:5432/fixtures';

function env(input: Record<string, string>): NodeJS.ProcessEnv {
  return { NODE_ENV: 'test', ...input };
}


function sourceFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sourceFiles(file));
    else if (/\.tsx?$/.test(entry.name)) out.push(file);
  }
  return out;
}

function repoSourceFiles() {
  return ['app', 'lib', 'scripts', 'tests'].flatMap((dir) => sourceFiles(path.join(process.cwd(), dir))).map((file) => path.relative(process.cwd(), file).replace(/\\/g, '/'));
}

type ExecutableSecretRead = {
  file: string;
  line: number;
  sql: string;
};

function templateText(node: ts.Expression): string | null {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) {
    let out = node.head.text;
    for (const span of node.templateSpans) out += '${expression}' + span.literal.text;
    return out;
  }
  return null;
}

function executableMfaSecretReads(): ExecutableSecretRead[] {
  const rows: ExecutableSecretRead[] = [];
  for (const file of repoSourceFiles()) {
    if (file.startsWith('tests/contracts/')) continue;
    const absolute = path.join(process.cwd(), file);
    const text = fs.readFileSync(absolute, 'utf8');
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const lineOf = (pos: number) => source.getLineAndCharacterOfPosition(pos).line + 1;
    const declaredSql = new Map<string, { sql: string; pos: number }>();
    const collectDeclarations = (scope: ts.SourceFile | ts.Block) => {
      for (const statement of scope.statements) {
        if (!ts.isVariableStatement(statement)) continue;
        for (const declaration of statement.declarationList.declarations) {
          if (!ts.isIdentifier(declaration.name) || !declaration.initializer) continue;
          const sql = templateText(declaration.initializer);
          if (sql !== null) declaredSql.set(declaration.name.text, { sql, pos: declaration.initializer.getStart(source) });
        }
      }
    };
    collectDeclarations(source);
    const visit = (node: ts.Node) => {
      const functionBody = ts.isFunctionLike(node) ? (node as ts.FunctionLikeDeclaration).body : undefined;
      if (functionBody && ts.isBlock(functionBody)) collectDeclarations(functionBody);
      if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'query') {
        const argument = node.arguments[0];
        let sql: string | null = null;
        let sqlPos = node.getStart(source);
        if (argument) {
          sql = templateText(argument);
          sqlPos = argument.getStart(source);
          if (sql === null && ts.isIdentifier(argument)) {
            const declared = declaredSql.get(argument.text);
            if (declared) {
              sql = declared.sql;
              sqlPos = declared.pos;
            }
          }
        }
        if (sql !== null && /\bselect\b/i.test(sql) && /\bsecret_ciphertext\b/i.test(sql)) {
          const tableMatch = /\b(?:from|join)\s+(?:public\.)?mfa_enrollments\b/i.exec(sql);
          if (tableMatch) {
            rows.push({
              file,
              line: lineOf(sqlPos) + sql.slice(0, tableMatch.index).split('\n').length - 1,
              sql: sql.replace(/\s+/g, ' ').trim()
            });
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return rows.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

describe('non-production migration-owner fixture access', () => {
  it('requires an explicit migration database URL', () => {
    expect(() => requireMigrationOwnerFixtureDatabaseUrl(env({ APP_ENV: 'test' }))).toThrow(/MIGRATION_DATABASE_URL is required/);
  });

  it('rejects production use', () => {
    expect(() => requireMigrationOwnerFixtureDatabaseUrl(env({ APP_ENV: 'production', MIGRATION_DATABASE_URL: migrationUrl }))).toThrow(/non-production only/);
    expect(() => requireMigrationOwnerFixtureDatabaseUrl(env({ NODE_ENV: 'production', MIGRATION_DATABASE_URL: migrationUrl }))).toThrow(/non-production only/);
  });

  it('rejects migration credentials that reuse any configured runtime database role', () => {
    for (const variable of ['DATABASE_URL', 'DATABASE_URL_ANONYMOUS', 'DATABASE_URL_MANAGEMENT', 'DATABASE_URL_CONTRACTOR', 'DATABASE_URL_SYSTEM'] as const) {
      expect(() => requireMigrationOwnerFixtureDatabaseUrl(env({
        APP_ENV: 'test',
        MIGRATION_DATABASE_URL: migrationUrl,
        [variable]: 'postgresql://migration_owner:secret@localhost:5432/runtime'
      }))).toThrow(new RegExp(`distinct database role from ${variable}`));
    }
  });

  it('accepts role-separated non-production migration credentials', () => {
    expect(requireMigrationOwnerFixtureDatabaseUrl(env({
      APP_ENV: 'test',
      MIGRATION_DATABASE_URL: migrationUrl,
      DATABASE_URL_SYSTEM: 'postgresql://runtime_system:secret@localhost:5432/runtime'
    }))).toBe(migrationUrl);
  });


  it('machine-restricts migration-owner fixture helpers to non-production test seed and simulation paths', () => {
    const helperTokens = ['migrationFixtureDb', 'requireMigrationOwnerFixtureDatabaseUrl'];
    const allowedDefinitions = new Set(['scripts/fixture-db.ts', 'tests/unit/nonproduction-fixture-db.test.ts']);
    const allowedInvocation = (file: string) => file.startsWith('tests/') || [
      'scripts/seed.ts',
      'scripts/simulate-lifecycle.ts',
      'scripts/frontend-performance-audit.ts'
    ].includes(file);
    const violations: string[] = [];
    const runtimeViolations: string[] = [];
    for (const file of repoSourceFiles()) {
      const text = fs.readFileSync(path.join(process.cwd(), file), 'utf8');
      if (!helperTokens.some((token) => text.includes(token))) continue;
      if (file.startsWith('app/') || file.startsWith('lib/')) runtimeViolations.push(file);
      if (!allowedDefinitions.has(file) && !allowedInvocation(file)) violations.push(file);
    }
    expect(runtimeViolations).toEqual([]);
    expect(violations).toEqual([]);
  });

  it('does not implement fixture access through runtime-role grants', () => {
    const helperSource = fs.readFileSync(path.join(process.cwd(), 'scripts/fixture-db.ts'), 'utf8');
    expect(helperSource).not.toMatch(/\bgrant\b/i);
    expect(helperSource).toContain('requireMigrationDatabaseUrl');
    expect(helperSource).toContain('./migration-database-url');
    expect(helperSource).not.toContain("from './migrate'");
    expect(helperSource).toContain('databaseUrlsUseDistinctRoles');
  });

  it('machine-counts representative migration-owner fixture arrangement call sites', () => {
    const countCalls = (file: string) => (fs.readFileSync(path.join(process.cwd(), file), 'utf8').match(/migrationFixtureDb\(async/g) ?? []).length;
    expect(countCalls('scripts/seed.ts')).toBe(1);
    expect(countCalls('tests/unit/cut-core-auth-conformance.test.ts')).toBe(5);
    expect(countCalls('tests/unit/escrow-permission-boundary.test.ts')).toBe(2);
    const escrowSource = fs.readFileSync(path.join(process.cwd(), 'tests/unit/escrow-permission-boundary.test.ts'), 'utf8');
    expect(escrowSource).toContain('const actors = await migrationFixtureDb');
    expect(escrowSource).toContain('const actor = await migrationFixtureDb');
    expect(escrowSource).not.toContain('const actors = await systemDb');
    expect(escrowSource).not.toContain('const actor = await systemDb');
  });

  it('keeps controlled-system denial and audit assertions on their runtime probe lanes verbatim', () => {
    const controlPlane = fs.readFileSync(path.join(process.cwd(), 'tests/unit/auth-control-plane-foundation.test.ts'), 'utf8');
    expect(controlPlane).toContain('permission denied for table auth_login_challenges');
    expect(controlPlane).toContain('systemDb(async (db) =>');
    const databaseFoundation = fs.readFileSync(path.join(process.cwd(), 'tests/unit/database-foundation.test.ts'), 'utf8');
    expect(databaseFoundation).toContain('prevents audit event mutation');
    expect(databaseFoundation).toContain('update audit_events set action=\'tampered\' where id=$1');
  });

  it('machine-ratchets sign-in arrangement MFA secret read-backs with one pending Gate-C exception', () => {
    const pendingGateCException = {
      file: 'tests/unit/cut-core-auth-conformance.test.ts',
      line: 220,
      disposition: 'pending-Gate-C',
      owner: 'Gate-C evidence-read classification lane',
      removeWhen: 'the Gate-C evidence lane resolves this oracle read'
    } as const;
    const reads = executableMfaSecretReads();
    const isRegisteredException = (read: ExecutableSecretRead) => read.file === pendingGateCException.file && read.line === pendingGateCException.line;
    expect(reads.filter((read) => !isRegisteredException(read))).toEqual([]);
    expect(reads.filter((read) => read.file === pendingGateCException.file).map((read) => ({
      line: read.line,
      disposition: pendingGateCException.disposition,
      owner: pendingGateCException.owner,
      removeWhen: pendingGateCException.removeWhen
    }))).toEqual([{
      line: pendingGateCException.line,
      disposition: 'pending-Gate-C',
      owner: 'Gate-C evidence-read classification lane',
      removeWhen: 'the Gate-C evidence lane resolves this oracle read'
    }]);
  });

  it('executes through the migration owner while preserving the database system actor context', async () => {
    const row = await migrationFixtureDb(async (db) => (await db.query<{ actor_type: string; current_role: string; lane: string }>(`select public.app_actor_type() actor_type,current_user current_role,(select lane from runtime_actor_role_policy where role_name=current_user) lane`)).rows[0]!);
    expect(row.actor_type).toBe('system');
    expect(row.lane).toBe('migration');
    const migrationUser = decodeURIComponent(new URL(process.env.MIGRATION_DATABASE_URL!).username);
    expect(row.current_role).toBe(migrationUser);
    for (const variable of ['DATABASE_URL', 'DATABASE_URL_ANONYMOUS', 'DATABASE_URL_MANAGEMENT', 'DATABASE_URL_CONTRACTOR', 'DATABASE_URL_SYSTEM'] as const) {
      const runtimeUrl = process.env[variable];
      if (!runtimeUrl) continue;
      expect(row.current_role).not.toBe(decodeURIComponent(new URL(runtimeUrl).username));
    }
  });
});
