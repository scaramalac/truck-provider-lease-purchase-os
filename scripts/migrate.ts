import './load-env';
import { assertDeploymentIdentityWitness } from '@/lib/deployment-identity';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Pool, type PoolClient } from 'pg';
import { canonicalizeMigrationSql } from '@/lib/migration-manifest';
import { requireMigrationDatabaseUrl } from './migration-database-url';
import { emitMigrationExecution } from '@/lib/observability';

export { requireMigrationDatabaseUrl } from './migration-database-url';

assertDeploymentIdentityWitness(process.env);

const defaultMigrationDir = path.resolve(process.cwd(), 'db/migrations');
const canonicalMigrationPattern = /^(\d{4,})_[a-z0-9_]+\.sql$/;
const legacyZMigrationPattern = /^(\d{4,})z_[a-z0-9_]+\.sql$/;
const documentedLegacyZMigrations = new Set([
  '0158z_approval_keying_lineage_bounds.sql',
  '0181z_legacy_quarantine_transition.sql',
  '0204z_financial_approval_role_bootstrap.sql'
]);

export type PlannedMigration = {
  filename: string;
  identifier: number;
  legacyZSuffix: boolean;
};

type AppliedMigration = {
  filename: string;
  sha256: string;
};

export type MigrationRunResult = {
  applied: string[];
  alreadyApplied: string[];
};

function databaseUrlUsername(databaseUrl: string | undefined) {
  if (!databaseUrl?.trim()) return undefined;
  const username = decodeURIComponent(new URL(databaseUrl).username);
  return username || undefined;
}

export function runtimeBootstrapRoles(env: NodeJS.ProcessEnv = process.env) {
  return {
    management: databaseUrlUsername(env.DATABASE_URL_MANAGEMENT),
    contractor: databaseUrlUsername(env.DATABASE_URL_CONTRACTOR),
    anonymous: databaseUrlUsername(env.DATABASE_URL_ANONYMOUS ?? env.DATABASE_URL),
    system: databaseUrlUsername(env.DATABASE_URL_SYSTEM)
  };
}

async function alignRegisteredRuntimeRoles(client: PoolClient) {
  const registry = await client.query<{ name: string | null }>(`select to_regclass('public.runtime_actor_role_policy')::text name`);
  if (!registry.rows[0]?.name) return;

  const roles = await client.query<{ role_name: string }>(
    `select role_name
       from runtime_actor_role_policy
      where enabled
        and lane in ('request_runtime','controlled_system')
      order by role_name`
  );
  for (const role of roles.rows) {
    await client.query('select public.align_runtime_privileges($1)', [role.role_name]);
  }
  if (roles.rows.length) {
    console.log(`runtime privileges aligned for ${roles.rows.length} actor roles`);
  }
}

function validationError(errors: string[]) {
  return new Error(`Migration governance validation failed:\n- ${errors.join('\n- ')}`);
}

export function planMigrationFilenames(filenames: string[]): PlannedMigration[] {
  const errors: string[] = [];
  const planned: PlannedMigration[] = [];

  for (const filename of filenames.filter((file) => file.endsWith('.sql'))) {
    const canonical = canonicalMigrationPattern.exec(filename);
    if (canonical) {
      planned.push({ filename, identifier: Number.parseInt(canonical[1]!, 10), legacyZSuffix: false });
      continue;
    }

    const legacyZ = legacyZMigrationPattern.exec(filename);
    if (legacyZ) {
      const documentedLegacy = documentedLegacyZMigrations.has(filename);
      if (!documentedLegacy) {
        errors.push(`${filename} uses an undocumented z-suffix/lexical migration identifier anomaly`);
      }
      planned.push({ filename, identifier: Number.parseInt(legacyZ[1]!, 10), legacyZSuffix: true });
      continue;
    }

    errors.push(`${filename} is missing a valid numeric migration identifier`);
  }

  const byIdentifier = new Map<number, PlannedMigration[]>();
  for (const migration of planned) {
    const migrations = byIdentifier.get(migration.identifier) ?? [];
    migrations.push(migration);
    byIdentifier.set(migration.identifier, migrations);
  }

  for (const [identifier, migrations] of byIdentifier) {
    if (migrations.length < 2) continue;
    const canonicalCount = migrations.filter((migration) => !migration.legacyZSuffix).length;
    const documentedLegacyCount = migrations.filter((migration) => migration.legacyZSuffix && documentedLegacyZMigrations.has(migration.filename)).length;
    const allowedLegacyPair = migrations.length === 2 && canonicalCount === 1 && documentedLegacyCount === 1;
    if (!allowedLegacyPair) {
      errors.push(`numeric migration identifier ${identifier} is duplicated by ${migrations.map((migration) => migration.filename).join(', ')}`);
    }
  }

  if (errors.length) throw validationError(errors);

  return planned.sort((left, right) => {
    if (left.identifier !== right.identifier) return left.identifier - right.identifier;
    if (left.legacyZSuffix !== right.legacyZSuffix) return left.legacyZSuffix ? 1 : -1;
    return left.filename.localeCompare(right.filename);
  });
}

export function planMigrationDirectory(migrationDir = defaultMigrationDir): PlannedMigration[] {
  return planMigrationFilenames(fs.readdirSync(migrationDir));
}

function sha256(sql: string) {
  return crypto.createHash('sha256').update(sql).digest('hex');
}

function isDocumentedLegacyZ(migration: PlannedMigration) {
  return migration.legacyZSuffix && documentedLegacyZMigrations.has(migration.filename);
}

async function validateAppliedMigrations(client: PoolClient, migrationDir: string, planned: PlannedMigration[]) {
  const appliedResult = await client.query<AppliedMigration>('select filename, sha256 from schema_migrations');
  const applied = appliedResult.rows;
  const plannedByFilename = new Map(planned.map((migration) => [migration.filename, migration]));
  const appliedFilenames = new Set(applied.map((migration) => migration.filename));
  const errors: string[] = [];

  for (const migration of applied) {
    const plannedMigration = plannedByFilename.get(migration.filename);
    if (!plannedMigration) {
      errors.push(`${migration.filename} is recorded as applied but is missing from the migration directory`);
      continue;
    }

    const sql = canonicalizeMigrationSql(fs.readFileSync(path.join(migrationDir, migration.filename), 'utf8'));
    if (sha256(sql) !== migration.sha256) {
      errors.push(`${migration.filename} is recorded as applied with a different SHA-256 hash; applied migrations are immutable`);
    }
  }

  const appliedIdentifiers = applied
    .map((migration) => plannedByFilename.get(migration.filename)?.identifier)
    .filter((identifier): identifier is number => typeof identifier === 'number');
  const maxAppliedIdentifier = appliedIdentifiers.length ? Math.max(...appliedIdentifiers) : -1;

  for (const migration of planned) {
    if (appliedFilenames.has(migration.filename)) continue;
    if (migration.identifier > maxAppliedIdentifier) continue;

    const legacyRetryOfCurrentIdentifier = isDocumentedLegacyZ(migration)
      && migration.identifier === maxAppliedIdentifier
      && planned.some((candidate) => candidate.identifier === migration.identifier && !candidate.legacyZSuffix && appliedFilenames.has(candidate.filename));

    if (!legacyRetryOfCurrentIdentifier) {
      errors.push(`${migration.filename} would execute non-monotonically after applied migration identifier ${maxAppliedIdentifier}`);
    }
  }

  if (errors.length) throw validationError(errors);

  return {
    appliedFilenames,
    pending: planned.filter((migration) => !appliedFilenames.has(migration.filename))
  };
}

async function executeMigrationPlan(client: PoolClient, migrationDir: string, planned: PlannedMigration[]): Promise<MigrationRunResult> {
  const { appliedFilenames, pending } = await validateAppliedMigrations(client, migrationDir, planned);
  const applied: string[] = [];

  for (const migration of pending) {
    const sql = canonicalizeMigrationSql(fs.readFileSync(path.join(migrationDir, migration.filename), 'utf8'));
    console.log(`applying ${migration.filename}`);
    // Observability instrumentation (additive-only): emissions are total by
    // construction — they cannot throw. Filenames and counts only.
    try {
      await client.query(sql);
      await client.query('insert into schema_migrations(filename,sha256) values($1,$2)', [migration.filename, sha256(sql)]);
      emitMigrationExecution({ migrationFilename: migration.filename, outcome: 'success' });
    } catch (error) {
      emitMigrationExecution({ migrationFilename: migration.filename, outcome: 'failure', errorClass: (error as Error)?.constructor?.name ?? 'unknown', errorMessage: error instanceof Error ? error.message : String(error) });
      throw error;
    }
    applied.push(migration.filename);
  }

  const alreadyApplied = planned.filter((migration) => appliedFilenames.has(migration.filename)).map((migration) => migration.filename);
  emitMigrationExecution({ outcome: 'success', appliedCount: applied.length, alreadyAppliedCount: alreadyApplied.length });
  return {
    applied,
    alreadyApplied
  };
}

export async function runMigrations(options: { migrationDir?: string; connectionString?: string } = {}): Promise<MigrationRunResult> {
  const migrationDir = path.resolve(options.migrationDir ?? defaultMigrationDir);
  const connectionString = options.connectionString ?? requireMigrationDatabaseUrl();
  const pool = new Pool({ connectionString, max: 1 });
  const client = await pool.connect();

  try {
    await client.query('begin');
    await client.query('select pg_advisory_xact_lock(72741001)');
    for (const [actorClass, roleName] of Object.entries(runtimeBootstrapRoles())) {
      if (roleName) {
        await client.query('select set_config($1,$2,true)', [`runtime_bootstrap.${actorClass}_role`, roleName]);
      }
    }
    // Pre-0223 migrations still read this legacy GUC while they are being applied;
    // migration 0223 replaces authority resolution with authenticated role mapping.
    await client.query(`select set_config('app.actor_type','system',true)`);
    await client.query(`create table if not exists schema_migrations (
      filename text primary key,
      sha256 text not null,
      applied_at timestamptz not null default now()
    )`);

    const planned = planMigrationFilenames(fs.readdirSync(migrationDir));
    for (const migration of planned.filter(isDocumentedLegacyZ)) {
      console.warn(`${migration.filename} is a documented legacy z-suffix migration retained only for historical bootstrap ordering`);
    }

    const result = await executeMigrationPlan(client, migrationDir, planned);
    await alignRegisteredRuntimeRoles(client);
    await client.query('commit');
    console.log('migrations complete');
    return result;
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

export function migrationDirectoryFromArgv(argv: string[]) {
  const values: string[] = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]!;
    if (arg === '--migration-dir') {
      const value = argv[index + 1];
      if (!value || value.startsWith('--')) throw new Error('--migration-dir requires a path');
      values.push(value);
      index += 1;
    } else if (arg.startsWith('--migration-dir=')) {
      const value = arg.slice('--migration-dir='.length);
      if (!value) throw new Error('--migration-dir requires a path');
      values.push(value);
    } else {
      throw new Error(`unknown migration argument: ${arg}`);
    }
  }
  if (values.length > 1) throw new Error('--migration-dir must be supplied exactly once');
  return values[0];
}

export async function main() {
  const migrationDir = migrationDirectoryFromArgv(process.argv.slice(2));
  await runMigrations(migrationDir ? { migrationDir } : {});
}

const entrypoint = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : undefined;
if (entrypoint === import.meta.url) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
