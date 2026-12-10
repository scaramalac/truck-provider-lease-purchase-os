import './load-env';
import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { Client } from 'pg';
import { migrationDatabaseUrl } from './migration-env';

const execFileAsync = promisify(execFile);

type TableFingerprint = { count: string; id_hash: string | null };

function requiredLocalDatabaseUrl() {
  const raw = migrationDatabaseUrl();
  if (!raw) throw new Error('DATABASE_URL or MIGRATION_DATABASE_URL is required');
  const url = new URL(raw);
  if (!['localhost', '127.0.0.1', '::1'].includes(url.hostname)) {
    throw new Error('backup restore test refuses a non-local database host');
  }
  if ((process.env.APP_ENV ?? 'development') === 'production') {
    throw new Error('backup restore test refuses production mode');
  }
  return url;
}

function pgEnv(url: URL) {
  return {
    ...process.env,
    PGHOST: url.hostname,
    PGPORT: url.port || '5432',
    PGUSER: decodeURIComponent(url.username),
    PGPASSWORD: decodeURIComponent(url.password),
    PGDATABASE: url.pathname.replace(/^\//, ''),
    PGOPTIONS: '-c app.actor_type=system'
  };
}

async function run(command: string, args: string[], env: NodeJS.ProcessEnv) {
  await execFileAsync(command, args, { env, maxBuffer: 20 * 1024 * 1024 });
}

async function sha256File(filePath: string) {
  return crypto.createHash('sha256').update(await fs.readFile(filePath)).digest('hex');
}

async function walkFiles(root: string, base = root): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  let entries: import('node:fs').Dirent[] = [];
  try {
    entries = await fs.readdir(root, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return result;
    throw error;
  }
  for (const entry of entries) {
    const fullPath = path.join(root, entry.name);
    if (entry.isDirectory()) Object.assign(result, await walkFiles(fullPath, base));
    else if (entry.isFile()) result[path.relative(base, fullPath).split(path.sep).join('/')] = await sha256File(fullPath);
  }
  return result;
}


async function connectSystemClient(url: URL) {
  const client = new Client({ connectionString: url.toString() });
  await client.connect();
  await client.query(`select set_config('app.actor_type','system',false)`);
  return client;
}

async function fingerprints(client: Client) {
  const tables = ['organizations', 'users', 'contractors', 'equipment_units', 'document_objects', 'settlement_statements', 'escrow_accounts', 'purchase_schedules', 'audit_events'];
  const output: Record<string, TableFingerprint> = {};
  for (const table of tables) {
    const result = await client.query<TableFingerprint>(
      `select count(*)::text count, md5(coalesce(string_agg(id::text, ',' order by id::text), '')) id_hash from ${table}`
    );
    output[table] = result.rows[0]!;
  }
  return output;
}

async function main() {
  const url = requiredLocalDatabaseUrl();
  const env = pgEnv(url);
  const databaseName = env.PGDATABASE!;
  if (!databaseName || /production|prod/i.test(databaseName)) throw new Error('refusing database name that appears production-like');

  const storageRoot = path.resolve(process.cwd(), process.env.PRIVATE_STORAGE_ROOT ?? '.storage/documents');
  const backupRoot = path.resolve(process.cwd(), '.backup-evidence');
  await fs.mkdir(backupRoot, { recursive: true, mode: 0o700 });
  await fs.chmod(backupRoot, 0o700);
  await fs.mkdir(storageRoot, { recursive: true, mode: 0o700 });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dbDump = path.join(backupRoot, `${stamp}-database.dump`);
  const restoreSql = path.join(backupRoot, `${stamp}-restore.sql`);
  const filteredRestoreSql = path.join(backupRoot, `${stamp}-restore-filtered.sql`);
  const storageArchive = path.join(backupRoot, `${stamp}-documents.tar`);
  const preservedStorage = path.join(backupRoot, `${stamp}-live-storage`);
  const evidencePath = path.join(backupRoot, `${stamp}-evidence.json`);

  const client = await connectSystemClient(url);
  const beforeDb = await fingerprints(client);
  for (const table of ['organizations', 'contractors', 'equipment_units']) {
    if (Number(beforeDb[table]?.count ?? 0) === 0) throw new Error(`backup verification requires seeded ${table} records`);
  }
  const beforeFiles = await walkFiles(storageRoot);
  await client.end();

  await run('pg_dump', ['--format=custom', '--compress=6', '--enable-row-security', '--file', dbDump], env);
  await fs.chmod(dbDump, 0o600);
  await run('tar', ['-cf', storageArchive, '-C', storageRoot, '.'], process.env);
  await fs.chmod(storageArchive, 0o600);

  const restoreClient = await connectSystemClient(url);
  await restoreClient.query('begin');
  await restoreClient.query('drop schema public cascade');
  await restoreClient.query('create schema public');
  await restoreClient.query('commit');
  await restoreClient.end();

  await run('pg_restore', ['--no-owner', '--no-privileges', '--file', restoreSql, dbDump], env);
  await fs.chmod(restoreSql, 0o600);
  const unfilteredSql = await fs.readFile(restoreSql, 'utf8');
  const filteredSql = unfilteredSql.split('\n').filter((line) => !/^SET transaction_timeout\b/.test(line)).join('\n');
  await fs.writeFile(filteredRestoreSql, filteredSql, { mode: 0o600 });
  await run('psql', ['-v', 'ON_ERROR_STOP=1', '--dbname', databaseName, '--file', filteredRestoreSql], env);

  if (beforeFiles && Object.keys(beforeFiles).length) {
    await fs.rename(storageRoot, preservedStorage);
  } else {
    await fs.rm(storageRoot, { recursive: true, force: true });
  }
  await fs.mkdir(storageRoot, { recursive: true, mode: 0o700 });
  await run('tar', ['-xf', storageArchive, '-C', storageRoot], process.env);

  const verifyClient = await connectSystemClient(url);
  const afterDb = await fingerprints(verifyClient);
  await verifyClient.end();
  const afterFiles = await walkFiles(storageRoot);
  if (JSON.stringify(beforeDb) !== JSON.stringify(afterDb)) throw new Error('database fingerprints differ after restoration');
  if (JSON.stringify(beforeFiles) !== JSON.stringify(afterFiles)) throw new Error('document storage hashes differ after restoration');
  if (preservedStorage) await fs.rm(preservedStorage, { recursive: true, force: true });

  const evidence = {
    verified_at: new Date().toISOString(),
    database_fingerprints: afterDb,
    database_dump_sha256: await sha256File(dbDump),
    restore_sql_sha256: await sha256File(filteredRestoreSql),
    document_archive_sha256: await sha256File(storageArchive),
    document_file_count: Object.keys(afterFiles).length,
    document_hashes: afterFiles,
    destructive_restore_guard: 'local non-production database only'
  };
  await fs.writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, { mode: 0o600 });
  console.log(`backup and coordinated document restoration verified: ${evidencePath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
