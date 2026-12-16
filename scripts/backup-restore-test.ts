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
type SchemaFingerprint = Record<string, string>;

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

function pgEnv(url: URL, databaseName?: string) {
  return {
    ...process.env,
    PGHOST: url.hostname,
    PGPORT: url.port || '5432',
    PGUSER: decodeURIComponent(url.username),
    PGPASSWORD: decodeURIComponent(url.password),
    PGDATABASE: databaseName ?? url.pathname.replace(/^\//, '')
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
  return client;
}

async function fingerprints(client: Client) {
  const tables = await client.query<{ tablename: string; has_id: boolean }>(
    `select t.tablename, exists(
       select 1 from information_schema.columns c
       where c.table_schema='public' and c.table_name=t.tablename and c.column_name='id'
     ) has_id
     from pg_tables t where t.schemaname='public' order by t.tablename`
  );
  const output: Record<string, TableFingerprint> = {};
  for (const table of tables.rows) {
    const name = table.tablename.replace(/"/g, '""');
    const result = await client.query<TableFingerprint>(
      table.has_id
        ? `select count(*)::text count, md5(coalesce(string_agg(id::text, ',' order by id::text), '')) id_hash from "${name}"`
        : `select count(*)::text count, null::text id_hash from "${name}"`
    );
    output[table.tablename] = result.rows[0]!;
  }
  return output;
}

async function schemaFingerprint(client: Client): Promise<SchemaFingerprint> {
  const result = await client.query<SchemaFingerprint>(
    `select
       (select count(*)::text from pg_tables where schemaname='public') tables,
       (select count(*)::text from pg_indexes where schemaname='public') indexes,
       (select count(*)::text from pg_trigger where not tgisinternal) triggers,
       (select count(*)::text from pg_policies where schemaname='public') policies,
       (select count(*)::text from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public') functions,
       (select count(*)::text from information_schema.table_constraints tc join information_schema.tables t on t.table_schema=tc.table_schema and t.table_name=tc.table_name where tc.table_schema='public' and t.table_type='BASE TABLE' and tc.constraint_type in ('CHECK','FOREIGN KEY','PRIMARY KEY','UNIQUE')) constraints,
       (select count(*)::text from pg_sequences s join pg_class c on c.relname=s.sequencename join pg_namespace n on n.oid=c.relnamespace where n.nspname='public') sequences`
  );
  return result.rows[0]!;
}

async function main() {
  const url = requiredLocalDatabaseUrl();
  const sourceDatabaseName = url.pathname.replace(/^\//, '');
  if (!sourceDatabaseName || /production|prod/i.test(sourceDatabaseName)) throw new Error('refusing database name that appears production-like');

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
  const restoredStorage = path.join(backupRoot, `${stamp}-restored-storage`);
  const evidencePath = path.join(backupRoot, `${stamp}-evidence.json`);
  const temporaryDatabase = `lpos_restore_${crypto.randomBytes(8).readUInt32LE(0).toString(16)}`;

  const sourceClient = await connectSystemClient(url);
  const beforeDb = await fingerprints(sourceClient);
  const beforeSchema = await schemaFingerprint(sourceClient);
  await sourceClient.end();
  for (const table of ['organizations', 'contractors', 'equipment_units']) {
    if (Number(beforeDb[table]?.count ?? 0) === 0) throw new Error(`backup verification requires seeded ${table} records`);
  }
  const beforeFiles = await walkFiles(storageRoot);

  const sourceEnv = pgEnv(url);
  await run('pg_dump', ['--format=custom', '--compress=6', '--enable-row-security', '--file', dbDump], sourceEnv);
  await fs.chmod(dbDump, 0o600);
  await run('tar', ['-cf', storageArchive, '-C', storageRoot, '.'], process.env);
  await fs.chmod(storageArchive, 0o600);

  const adminEnv = pgEnv(url, 'postgres');
  let restored = false;
  try {
    await run('psql', ['--dbname', 'postgres', '-v', 'ON_ERROR_STOP=1', '-c', `create database ${temporaryDatabase}`], adminEnv);
    await run('pg_restore', ['--no-owner', '--no-privileges', '--file', restoreSql, dbDump], sourceEnv);
    await fs.chmod(restoreSql, 0o600);
    const unfilteredSql = await fs.readFile(restoreSql, 'utf8');
    const filteredSql = unfilteredSql.split('\n').filter((line) => !/^SET transaction_timeout\b/.test(line)).join('\n');
    await fs.writeFile(filteredRestoreSql, filteredSql, { mode: 0o600 });
    await run('psql', ['-v', 'ON_ERROR_STOP=1', '--dbname', temporaryDatabase, '--file', filteredRestoreSql], adminEnv);
    restored = true;

    const restoredUrl = new URL(url.toString());
    restoredUrl.pathname = `/${temporaryDatabase}`;
    const verifyClient = await connectSystemClient(restoredUrl);
    const afterDb = await fingerprints(verifyClient);
    const afterSchema = await schemaFingerprint(verifyClient);
    await verifyClient.end();

    if (JSON.stringify(beforeDb) !== JSON.stringify(afterDb)) throw new Error('database table fingerprints differ after temporary-database restoration');
    if (JSON.stringify(beforeSchema) !== JSON.stringify(afterSchema)) throw new Error('database schema fingerprints differ after temporary-database restoration');

    await fs.rm(restoredStorage, { recursive: true, force: true });
    await fs.mkdir(restoredStorage, { recursive: true, mode: 0o700 });
    await run('tar', ['-xf', storageArchive, '-C', restoredStorage], process.env);
    const afterFiles = await walkFiles(restoredStorage);
    if (JSON.stringify(beforeFiles) !== JSON.stringify(afterFiles)) throw new Error('document storage hashes differ after archive restoration');

    // Restore-verification ordering requirement: database schema and row
    // fingerprints were verified before document extraction, and cross-referential
    // coherence is verified last, because a document_objects row whose file is
    // missing or corrupt is a broken evidence chain while a file verified without
    // its database row is an inaccessible dangling object. Neither direction may
    // be declared restored on the strength of the other alone.
    const crossClient = await connectSystemClient(restoredUrl);
    const documentRows = await crossClient.query<{ storage_key: string; sha256: string }>(`select storage_key,sha256 from document_objects order by storage_key`);
    await crossClient.end();
    const missingFiles: string[] = [];
    const hashMismatches: string[] = [];
    let verifiedObjectCount = 0;
    for (const row of documentRows.rows) {
      const restoredHash = afterFiles[row.storage_key];
      if (!restoredHash) {
        missingFiles.push(row.storage_key);
        continue;
      }
      if (restoredHash !== row.sha256) {
        hashMismatches.push(row.storage_key);
        continue;
      }
      verifiedObjectCount += 1;
    }
    if (missingFiles.length) throw new Error(`restored document_objects rows reference files missing from restored storage: ${missingFiles.slice(0, 5).join(',')}`);
    if (hashMismatches.length) throw new Error(`restored document file hashes differ from document_objects sha256: ${hashMismatches.slice(0, 5).join(',')}`);
    const rowKeys = new Set(documentRows.rows.map((row) => row.storage_key));
    const orphanedFiles = Object.keys(afterFiles).filter((key) => !rowKeys.has(key));

    const evidence = {
      verified_at: new Date().toISOString(),
      restoration_method: 'non-destructive temporary database plus temporary document extraction',
      database_fingerprints: afterDb,
      schema_fingerprints: afterSchema,
      database_dump_sha256: await sha256File(dbDump),
      restore_sql_sha256: await sha256File(filteredRestoreSql),
      document_archive_sha256: await sha256File(storageArchive),
      document_file_count: Object.keys(afterFiles).length,
      document_hashes: afterFiles,
      document_cross_reference: {
        verified_object_count: verifiedObjectCount,
        database_row_count: documentRows.rows.length,
        orphaned_file_count: orphanedFiles.length,
        orphaned_files: orphanedFiles.slice(0, 50),
        ordering: 'database schema/row fingerprints verified before document extraction; cross-referential coherence verified last; evidence written only after every verification passed'
      },
      destructive_restore_guard: 'local non-production database only; live database was not dropped'
    };
    await fs.writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, { mode: 0o600 });
    console.log(`backup and coordinated document restoration verified: ${evidencePath}`);
  } finally {
    if (restored) {
      await run('psql', ['--dbname', 'postgres', '-v', 'ON_ERROR_STOP=1', '-c', `drop database ${temporaryDatabase} with (force)`], adminEnv).catch(() => undefined);
    } else {
      await run('psql', ['--dbname', 'postgres', '-q', '-c', `drop database if exists ${temporaryDatabase} with (force)`], adminEnv).catch(() => undefined);
    }
    await fs.rm(restoredStorage, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
