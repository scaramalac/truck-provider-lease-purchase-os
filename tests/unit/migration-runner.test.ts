import '../load-env-helper';
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Pool, type QueryResultRow } from 'pg';
import { afterEach, describe, expect, it } from 'vitest';
import { migrationDirectoryFromArgv, planMigrationFilenames, requireMigrationDatabaseUrl, runMigrations } from '@/scripts/migrate';

const tempDirs: string[] = [];
const tempDatabases: string[] = [];

function fixtureDirectory(files: Record<string, string>) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'migration-runner-fixtures-'));
  tempDirs.push(dir);
  for (const [filename, sql] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, filename), sql);
  }
  return dir;
}

function migrationAdminConnectionString() {
  const url = new URL(requireMigrationDatabaseUrl());
  url.pathname = '/postgres';
  return url.toString();
}

async function withMigrationAdmin<T>(fn: (pool: Pool) => Promise<T>) {
  const pool = new Pool({ connectionString: migrationAdminConnectionString(), max: 1 });
  try {
    return await fn(pool);
  } finally {
    await pool.end();
  }
}

async function createFreshDatabase() {
  const database = `migration_runner_${randomBytes(5).toString('hex')}`;
  await withMigrationAdmin(async (pool) => {
    await pool.query(`create database "${database}"`);
  });
  tempDatabases.push(database);

  const url = new URL(requireMigrationDatabaseUrl());
  url.pathname = `/${database}`;
  return { database, connectionString: url.toString() };
}

async function dropDatabase(database: string) {
  await withMigrationAdmin(async (pool) => {
    await pool.query('select pg_terminate_backend(pid) from pg_stat_activity where datname=$1 and pid <> pg_backend_pid()', [database]);
    await pool.query(`drop database if exists "${database}"`);
  });
}

async function databaseRows<T extends QueryResultRow>(connectionString: string, sql: string, params: unknown[] = []) {
  const pool = new Pool({ connectionString, max: 1 });
  try {
    const result = await pool.query<T>(sql, params);
    return result.rows;
  } finally {
    await pool.end();
  }
}

afterEach(async () => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  for (const database of tempDatabases.splice(0)) {
    await dropDatabase(database);
  }
});

describe('migration CLI directory selection', () => {
  it('defaults to the canonical migration directory unless exactly one explicit directory is supplied', () => {
    expect(migrationDirectoryFromArgv([])).toBeUndefined();
    expect(migrationDirectoryFromArgv(['--migration-dir', 'scratch/migrations'])).toBe('scratch/migrations');
    expect(migrationDirectoryFromArgv(['--migration-dir=scratch/migrations'])).toBe('scratch/migrations');
  });

  it('fail-closes on missing, empty, or repeated migration directory arguments', () => {
    expect(() => migrationDirectoryFromArgv(['--migration-dir'])).toThrow(/requires a path/);
    expect(() => migrationDirectoryFromArgv(['--migration-dir='])).toThrow(/requires a path/);
    expect(() => migrationDirectoryFromArgv(['--migration-dir', 'one', '--migration-dir', 'two'])).toThrow(/exactly once/);
    expect(() => migrationDirectoryFromArgv(['--migrationdir', 'scratch/migrations'])).toThrow(/unknown migration argument/);
    expect(() => migrationDirectoryFromArgv(['scratch/migrations'])).toThrow(/unknown migration argument/);
  });
});

describe('migration filename planning', () => {
  it('orders migrations by numeric prefix rather than lexical filename sorting', () => {
    const plan = planMigrationFilenames(['10000_second.sql', '9999_first.sql']);
    expect(plan.map((migration) => migration.filename)).toEqual(['9999_first.sql', '10000_second.sql']);
  });

  it('rejects filenames missing valid numeric migration identifiers', () => {
    expect(() => planMigrationFilenames(['0001_valid.sql', 'missing_identifier.sql'])).toThrow(/missing a valid numeric migration identifier/);
    expect(() => planMigrationFilenames(['123_too_short.sql'])).toThrow(/missing a valid numeric migration identifier/);
  });

  it('rejects duplicate canonical numeric migration identifiers', () => {
    expect(() => planMigrationFilenames(['0001_first.sql', '0001_second.sql'])).toThrow(/numeric migration identifier 1 is duplicated/);
  });

  it('rejects undocumented z-suffix migration anomalies', () => {
    expect(() => planMigrationFilenames(['0001z_correction.sql'])).toThrow(/undocumented z-suffix/);
  });

  it('keeps documented legacy z-suffix migrations immediately after their base migrations', () => {
    const plan = planMigrationFilenames([
      '0205_current_financial_hold_approval.sql',
      '0204z_financial_approval_role_bootstrap.sql',
      '0204_exact_reversal_journal_lineage.sql',
      '0182_later.sql',
      '0181z_legacy_quarantine_transition.sql',
      '0181_legacy_nonindependent_verification_sweep.sql',
      '0159_later.sql',
      '0158z_approval_keying_lineage_bounds.sql',
      '0158_approval_evidence_type_relevance.sql'
    ]);

    expect(plan.map((migration) => migration.filename)).toEqual([
      '0158_approval_evidence_type_relevance.sql',
      '0158z_approval_keying_lineage_bounds.sql',
      '0159_later.sql',
      '0181_legacy_nonindependent_verification_sweep.sql',
      '0181z_legacy_quarantine_transition.sql',
      '0182_later.sql',
      '0204_exact_reversal_journal_lineage.sql',
      '0204z_financial_approval_role_bootstrap.sql',
      '0205_current_financial_hold_approval.sql'
    ]);
  });
});

describe('migration database credential governance', () => {
  it('requires an explicit migration database URL instead of falling back to runtime credentials', () => {
    expect(() => requireMigrationDatabaseUrl({ NODE_ENV: 'test', DATABASE_URL: 'postgresql://runtime-only/db' })).toThrow(/not a fallback/);
    expect(requireMigrationDatabaseUrl({ NODE_ENV: 'test', MIGRATION_DATABASE_URL: 'postgresql://migration-owner/db' })).toBe('postgresql://migration-owner/db');
  });
});

describe('migration execution governance', () => {
  it('applies temporary migrations in numeric order and remains idempotent', async () => {
    const database = await createFreshDatabase();
    const dir = fixtureDirectory({
      '10000_second.sql': `insert into migration_ordering_evidence(label) values ('second');`,
      '9999_first.sql': `create table migration_ordering_evidence(label text not null); insert into migration_ordering_evidence(label) values ('first');`
    });

    const firstRun = await runMigrations({ migrationDir: dir, connectionString: database.connectionString });
    expect(firstRun.applied).toEqual(['9999_first.sql', '10000_second.sql']);

    const rows = await databaseRows<{ label: string }>(database.connectionString, 'select label from migration_ordering_evidence order by label');
    expect(rows.map((row) => row.label)).toEqual(['first', 'second']);

    const migrations = await databaseRows<{ filename: string; sha256: string }>(database.connectionString, 'select filename, sha256 from schema_migrations order by filename');
    expect(migrations).toHaveLength(2);
    expect(migrations.every((migration) => /^[0-9a-f]{64}$/.test(migration.sha256))).toBe(true);

    const secondRun = await runMigrations({ migrationDir: dir, connectionString: database.connectionString });
    expect(secondRun.applied).toEqual([]);
    expect(secondRun.alreadyApplied).toEqual(['9999_first.sql', '10000_second.sql']);
  });

  it('fails closed when an applied migration hash changes and does not apply later migrations', async () => {
    const database = await createFreshDatabase();
    const dir = fixtureDirectory({
      '0001_immutable.sql': 'create table immutable_migration_evidence(id integer);'
    });
    await runMigrations({ migrationDir: dir, connectionString: database.connectionString });

    fs.writeFileSync(path.join(dir, '0001_immutable.sql'), 'create table immutable_migration_evidence(id integer, edited boolean);');
    fs.writeFileSync(path.join(dir, '0002_must_not_apply.sql'), 'create table must_not_apply(id integer);');

    await expect(runMigrations({ migrationDir: dir, connectionString: database.connectionString })).rejects.toThrow(/different SHA-256 hash/);

    const rows = await databaseRows<{ filename: string }>(database.connectionString, 'select filename from schema_migrations');
    expect(rows.map((row) => row.filename)).toEqual(['0001_immutable.sql']);
  });

  it('records and revalidates canonical LF hashes for CRLF migration worktree bytes', async () => {
    const database = await createFreshDatabase();
    const lines = [
      'create table crlf_canonical_evidence(id integer, payload text);',
      'insert into crlf_canonical_evidence(id, payload) values (1, \'line-one',
      'line-two\');'
    ];
    const dir = fixtureDirectory({
      '0001_crlf_canonical.sql': lines.join('\r\n')
    });

    const firstRun = await runMigrations({ migrationDir: dir, connectionString: database.connectionString });
    expect(firstRun.applied).toEqual(['0001_crlf_canonical.sql']);
    const migrations = await databaseRows<{ filename: string; sha256: string }>(database.connectionString, 'select filename, sha256 from schema_migrations');
    expect(migrations).toEqual([{
      filename: '0001_crlf_canonical.sql',
      sha256: createHash('sha256').update(lines.join('\n')).digest('hex')
    }]);
    const payloadRows = await databaseRows<{ payload: string }>(database.connectionString, 'select payload from crlf_canonical_evidence where id = 1');
    expect(payloadRows).toEqual([{ payload: 'line-one\nline-two' }]);
    expect(payloadRows[0]?.payload).not.toContain('\r');

    const secondRun = await runMigrations({ migrationDir: dir, connectionString: database.connectionString });
    expect(secondRun.applied).toEqual([]);
    expect(secondRun.alreadyApplied).toEqual(['0001_crlf_canonical.sql']);
  });

  it('refuses lone-CR and mixed-ending migration bytes before execution', async () => {
    const database = await createFreshDatabase();
    const fixtures = [
      ['0001_lone_cr.sql', 'select 1;\rselect 2;'],
      ['0001_mixed_endings.sql', 'select 1;\nselect 2;\r\nselect 3;']
    ] as const;
    for (const [filename, sql] of fixtures) {
      const dir = fixtureDirectory({ [filename]: sql });
      await expect(runMigrations({ migrationDir: dir, connectionString: database.connectionString })).rejects.toThrow(/lone-CR or mixed LF\/CRLF content is refused/);
    }
  });

  it('fails closed when a recorded applied migration file is missing', async () => {
    const database = await createFreshDatabase();
    const dir = fixtureDirectory({
      '0001_first.sql': 'create table missing_file_evidence(id integer);',
      '0002_second.sql': 'alter table missing_file_evidence add column second integer;'
    });
    await runMigrations({ migrationDir: dir, connectionString: database.connectionString });

    fs.rmSync(path.join(dir, '0002_second.sql'));
    await expect(runMigrations({ migrationDir: dir, connectionString: database.connectionString })).rejects.toThrow(/missing from the migration directory/);
  });

  it('fails closed when a lower-numbered migration appears after a higher-numbered migration applied', async () => {
    const database = await createFreshDatabase();
    const dir = fixtureDirectory({
      '0001_first.sql': 'create table monotonic_evidence(id integer);',
      '0003_third.sql': 'alter table monotonic_evidence add column third integer;'
    });
    await runMigrations({ migrationDir: dir, connectionString: database.connectionString });

    fs.writeFileSync(path.join(dir, '0002_late_backfill.sql'), 'alter table monotonic_evidence add column late_backfill integer;');
    await expect(runMigrations({ migrationDir: dir, connectionString: database.connectionString })).rejects.toThrow(/non-monotonically/);

    const rows = await databaseRows<{ filename: string }>(database.connectionString, 'select filename from schema_migrations order by filename');
    expect(rows.map((row) => row.filename)).toEqual(['0001_first.sql', '0003_third.sql']);
  });

  it('preserves owner-created aggregates while pinning application function search paths', async () => {
    const database = await createFreshDatabase();
    const migrationSql = fs.readFileSync(path.join(process.cwd(), 'db/migrations/0027_backup_search_path_hardening.sql'), 'utf8');
    const pinningStart = migrationSql.indexOf('-- Pin search_path');
    expect(pinningStart).toBeGreaterThan(-1);
    const pinningSql = migrationSql.slice(pinningStart);

    await databaseRows(database.connectionString, `create function migration_0027_search_path_fixture()
      returns integer language sql as 'select 1'`);
    await databaseRows(database.connectionString, `create function migration_0027_aggregate_step(state integer, value integer)
      returns integer language sql immutable as 'select coalesce(state, 0) + value'`);
    await databaseRows(database.connectionString, `create aggregate migration_0027_aggregate_fixture(integer) (
      sfunc = migration_0027_aggregate_step,
      stype = integer
    )`);
    await databaseRows(database.connectionString, pinningSql);

    const aggregateRows = await databaseRows<{ aggregate_count: string }>(database.connectionString, `
      select count(*)::text as aggregate_count
      from pg_catalog.pg_proc p
      join pg_catalog.pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public'
        and p.proname = 'migration_0027_aggregate_fixture'
        and p.prokind = 'a'
    `);
    expect(Number(aggregateRows[0]?.aggregate_count)).toBe(1);

    const functionRows = await databaseRows<{ proconfig: string[] | null }>(database.connectionString, `
      select proconfig
      from pg_catalog.pg_proc
      where proname = 'migration_0027_search_path_fixture'
    `);
    expect(functionRows).toHaveLength(1);
    expect(functionRows[0]?.proconfig).toContain('search_path=public');
  }, 60_000);

  it('permits the documented 0204z legacy bootstrap only after the same-numbered base migration', async () => {
    const database = await createFreshDatabase();
    const dir = fixtureDirectory({
      '0204_exact_reversal_journal_lineage.sql': 'create table legacy_z_evidence(id integer);'
    });
    await runMigrations({ migrationDir: dir, connectionString: database.connectionString });

    fs.writeFileSync(path.join(dir, '0204z_financial_approval_role_bootstrap.sql'), 'insert into legacy_z_evidence(id) values (1);');
    const result = await runMigrations({ migrationDir: dir, connectionString: database.connectionString });
    expect(result.applied).toEqual(['0204z_financial_approval_role_bootstrap.sql']);

    const rows = await databaseRows<{ id: number }>(database.connectionString, 'select id from legacy_z_evidence');
    expect(rows).toEqual([{ id: 1 }]);
  });
});
