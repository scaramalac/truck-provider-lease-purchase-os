import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import { Client } from 'pg';
import { loadOperationsEnv } from './env-files';
import { runRuntimeConformance, writeRuntimeConformanceArtifact, type RuntimeConformanceLane } from './runtime-conformance-harness';

const execFileAsync = promisify(execFile);

type LaneUrls = Record<RuntimeConformanceLane, string> & { migration: string };

function quoteIdentifier(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function withDatabase(connectionString: string, databaseName: string) {
  const parsed = new URL(connectionString);
  parsed.pathname = `/${databaseName}`;
  return parsed.toString();
}

function requiredBaseUrls(): LaneUrls {
  loadOperationsEnv();
  const anonymous = process.env.DATABASE_URL_ANONYMOUS ?? process.env.DATABASE_URL;
  const contractor = process.env.DATABASE_URL_CONTRACTOR;
  const management = process.env.DATABASE_URL_MANAGEMENT;
  const system = process.env.DATABASE_URL_SYSTEM;
  const migration = process.env.MIGRATION_DATABASE_URL;
  const missing = [
    ['anonymous', anonymous],
    ['contractor', contractor],
    ['management', management],
    ['system', system],
    ['migration', migration]
  ].filter(([, value]) => !value).map(([lane]) => lane);
  if (missing.length) throw new Error(`missing base database URL(s) for scratch derivation: ${missing.join(', ')}`);
  return { anonymous: anonymous!, contractor: contractor!, management: management!, system: system!, migration: migration! };
}

function scratchUrls(base: LaneUrls, databaseName: string) {
  return {
    migration: withDatabase(base.migration, databaseName),
    lanes: {
      anonymous: withDatabase(base.anonymous, databaseName),
      contractor: withDatabase(base.contractor, databaseName),
      management: withDatabase(base.management, databaseName),
      system: withDatabase(base.system, databaseName)
    } as Record<RuntimeConformanceLane, string>
  };
}

export function createMigrationDirectoryWithoutFile(sourceDirectory: string, excludedFilename: string) {
  const filenames = fs.readdirSync(sourceDirectory).filter((file) => file.endsWith('.sql')).sort();
  if (!filenames.includes(excludedFilename)) {
    throw new Error(`externally applied migration ${excludedFilename} is not present in ${sourceDirectory}`);
  }
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'lpos-runtime-conformance-migrations-'));
  let copiedCount = 0;
  for (const filename of filenames) {
    if (filename === excludedFilename) continue;
    fs.copyFileSync(path.join(sourceDirectory, filename), path.join(directory, filename));
    copiedCount += 1;
  }
  return { directory, excludedFilename, copiedCount };
}

function sanitize(text: string, sensitiveValues: string[]) {
  let output = text;
  for (const value of sensitiveValues) {
    if (value) output = output.split(value).join('<redacted>');
  }
  return output.replace(/postgresql?:\/\/[^\s]+/gi, '<redacted-database-url>');
}

async function connect(connectionString: string) {
  const client = new Client({ connectionString });
  await client.connect();
  return client;
}

async function runMigrationAndSeed(databaseName: string, urls: ReturnType<typeof scratchUrls>, sensitiveValues: string[], migrationDirectory: string) {
  const childEnv = {
    ...process.env,
    DATABASE_URL: urls.lanes.anonymous,
    DATABASE_URL_ANONYMOUS: urls.lanes.anonymous,
    DATABASE_URL_CONTRACTOR: urls.lanes.contractor,
    DATABASE_URL_MANAGEMENT: urls.lanes.management,
    DATABASE_URL_SYSTEM: urls.lanes.system,
    MIGRATION_DATABASE_URL: urls.migration,
    SEED_OWNER_PASSWORD: crypto.randomBytes(24).toString('base64url'),
    SEED_CONTRACTOR_PASSWORD: crypto.randomBytes(24).toString('base64url')
  };
  sensitiveValues.push(childEnv.SEED_OWNER_PASSWORD, childEnv.SEED_CONTRACTOR_PASSWORD);
  const tsxEntrypoint = path.join(process.cwd(), 'node_modules', 'tsx', 'dist', 'cli.mjs');
  for (const [label, args] of [
    ['db:migrate', ['scripts/migrate.ts', '--migration-dir', migrationDirectory]],
    ['db:seed', ['scripts/seed.ts']]
  ] as const) {
    try {
      await execFileAsync(process.execPath, [tsxEntrypoint, ...args], { cwd: process.cwd(), env: childEnv, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
    } catch (error) {
      const typed = error as { stdout?: string; stderr?: string; message?: string };
      throw new Error(`scratch ${label} failed for ${databaseName}: ${sanitize(`${typed.stderr ?? ''}\n${typed.stdout ?? ''}\n${typed.message ?? ''}`, sensitiveValues).slice(-2000)}`);
    }
  }
}

async function applyExternal0230(migrationUrl: string, migrationPath: string, expectedSha256: string) {
  const sqlBytes = fs.readFileSync(migrationPath);
  const sqlSha256 = crypto.createHash('sha256').update(sqlBytes).digest('hex');
  if (sqlSha256 !== expectedSha256) {
    throw new Error(`0230 migration bytes sha256 mismatch: expected ${expectedSha256}, file produced ${sqlSha256}; refusing to execute`);
  }
  const sql = sqlBytes.toString('utf8');
  const client = await connect(migrationUrl);
  try {
    await client.query('begin');
    await client.query(sql);
    await client.query('commit');
  } catch (error) {
    await client.query('rollback').catch(() => undefined);
    throw error;
  } finally {
    await client.end().catch(() => undefined);
  }
}

async function dropDatabase(admin: Client, databaseName: string) {
  await admin.query(`drop database if exists ${quoteIdentifier(databaseName)}`);
}

async function databaseExists(admin: Client, databaseName: string) {
  const result = await admin.query<{ count: number }>('select count(*)::int count from pg_database where datname=$1', [databaseName]);
  return result.rows[0]!.count > 0;
}

type CleanupEntry = {
  databaseName: string;
  cleanupError: string | null;
  verificationError: string | null;
  presentAfterCleanup: boolean | null;
  absentAfterCleanup: boolean;
};

type CleanupProof = {
  required: boolean;
  retainedByRequest: boolean;
  entries: CleanupEntry[];
  allCreatedDatabasesAbsent: boolean;
};

type ExecutionEvidence = {
  positiveVerdict: string;
  positiveFailureCount: number | null;
  positiveArtifactPath: string;
  negativeHarnessVerdict: string;
  negativeSensitivityProven: boolean;
  negativeFailureCount: number;
  negativeArtifactPath: string;
};

async function cleanupDatabaseWithProof(admin: Client, databaseName: string, sensitiveValues: string[]): Promise<CleanupEntry> {
  let cleanupError: string | null = null;
  try {
    await dropDatabase(admin, databaseName);
  } catch (error) {
    cleanupError = sanitize(error instanceof Error ? error.message : String(error), sensitiveValues);
  }
  let presentAfterCleanup: boolean | null = null;
  let verificationError: string | null = null;
  try {
    presentAfterCleanup = await databaseExists(admin, databaseName);
  } catch (error) {
    verificationError = sanitize(error instanceof Error ? error.message : String(error), sensitiveValues);
  }
  return {
    databaseName,
    cleanupError,
    verificationError,
    presentAfterCleanup,
    absentAfterCleanup: presentAfterCleanup === false
  };
}

async function main() {
  const migration0230Path = process.env.RUNTIME_CONFORMANCE_0230_MIGRATION_PATH;
  if (!migration0230Path) throw new Error('RUNTIME_CONFORMANCE_0230_MIGRATION_PATH is required');
  const expectedMigration0230Sha256 = process.env.RUNTIME_CONFORMANCE_0230_SHA256;
  if (!expectedMigration0230Sha256) throw new Error('RUNTIME_CONFORMANCE_0230_SHA256 is required: the externally supplied 0230 migration must be pinned by byte hash before execution');
  const resolvedMigrationPath = path.resolve(process.cwd(), migration0230Path);
  if (!fs.existsSync(resolvedMigrationPath)) throw new Error('0230 migration path does not exist');
  if (!path.basename(resolvedMigrationPath).startsWith('0230_')) throw new Error('0230 migration path must identify the externally supplied 0230 migration SQL');

  const base = requiredBaseUrls();
  const sensitiveValues = [base.migration, base.anonymous, base.contractor, base.management, base.system].flatMap((value) => [value, decodeURIComponent(new URL(value).password ?? '')]);
  const runId = process.env.RUNTIME_CONFORMANCE_RUN_ID ?? `${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`;
  const positiveDatabase = `lpos_conformance_scratch_pos_${runId}`.replace(/[^a-z0-9_]/gi, '_').toLowerCase();
  const negativeDatabase = `lpos_conformance_scratch_neg_${runId}`.replace(/[^a-z0-9_]/gi, '_').toLowerCase();
  const artifactDirectory = path.resolve(process.cwd(), process.env.RUNTIME_CONFORMANCE_ARTIFACT_DIR ?? path.join('.runtime-conformance', runId));
  const keepScratch = process.env.RUNTIME_CONFORMANCE_KEEP_SCRATCH === '1';
  const migration0230Sha256 = crypto.createHash('sha256').update(fs.readFileSync(resolvedMigrationPath)).digest('hex');
  let detectedHeadSha: string | null = null;
  try {
    detectedHeadSha = (await execFileAsync('git', ['rev-parse', 'HEAD'], { cwd: process.cwd(), encoding: 'utf8' })).stdout.trim();
  } catch {
    detectedHeadSha = null;
  }
  const headSha = process.env.RUNTIME_CONFORMANCE_HEAD_SHA ?? process.env.GITHUB_SHA ?? detectedHeadSha;
  const admin = await connect(withDatabase(base.migration, 'postgres'));
  let positiveCreated = false;
  let negativeCreated = false;
  let executionEvidence: ExecutionEvidence | null = null;
  let cleanupProof: CleanupProof | null = null;
  let preForcedRlsMigrationDirectory: string | null = null;
  let preForcedRlsMigrationCopiedCount: number | null = null;

  try {
    await dropDatabase(admin, positiveDatabase);
    await dropDatabase(admin, negativeDatabase);
    await admin.query(`create database ${quoteIdentifier(positiveDatabase)}`);
    positiveCreated = true;

    const positiveUrls = scratchUrls(base, positiveDatabase);
    const migrationDirectory = createMigrationDirectoryWithoutFile(path.resolve(process.cwd(), 'db/migrations'), path.basename(resolvedMigrationPath));
    preForcedRlsMigrationDirectory = migrationDirectory.directory;
    preForcedRlsMigrationCopiedCount = migrationDirectory.copiedCount;
    await runMigrationAndSeed(positiveDatabase, positiveUrls, sensitiveValues, migrationDirectory.directory);

    await admin.query(`create database ${quoteIdentifier(negativeDatabase)} template ${quoteIdentifier(positiveDatabase)}`);
    negativeCreated = true;

    await applyExternal0230(positiveUrls.migration, resolvedMigrationPath, expectedMigration0230Sha256);

    fs.mkdirSync(artifactDirectory, { recursive: true });
    const positiveArtifact = await runRuntimeConformance({
      scratchDatabaseName: positiveDatabase,
      migrationDatabaseUrl: positiveUrls.migration,
      laneDatabaseUrls: positiveUrls.lanes,
      migration0230Sha256,
      headSha
    });
    const positivePath = writeRuntimeConformanceArtifact(positiveArtifact, path.join(artifactDirectory, 'positive-runtime-conformance.json'));

    const negativeUrls = scratchUrls(base, negativeDatabase);
    const negativeArtifact = await runRuntimeConformance({
      scratchDatabaseName: negativeDatabase,
      migrationDatabaseUrl: negativeUrls.migration,
      laneDatabaseUrls: negativeUrls.lanes,
      migration0230Sha256: null,
      headSha
    });
    const negativePath = writeRuntimeConformanceArtifact(negativeArtifact, path.join(artifactDirectory, 'negative-control-no-forced-rls.json'));

    const negativeFailures = Array.isArray(negativeArtifact.failures) ? negativeArtifact.failures.map(String) : [];
    const negativeVisibilityRows = Array.isArray(negativeArtifact.directVisibility) ? negativeArtifact.directVisibility as Record<string, unknown>[] : [];
    const negativeWriteRows = Array.isArray(negativeArtifact.directWrites) ? negativeArtifact.directWrites as Record<string, unknown>[] : [];
    const negativeSensitivityProven =
      negativeArtifact.verdict === 'fail' &&
      (negativeFailures.some((failure) => failure.includes('rls-not-enabled-and-forced')) ||
        negativeVisibilityRows.some((row) => row.mechanism === 'rows_visible' && Number(row.visibleRowCount) > 0) ||
        negativeWriteRows.some((row) => row.mechanism === 'unexpected_success'));

    executionEvidence = {
      positiveVerdict: String(positiveArtifact.verdict),
      positiveFailureCount: Array.isArray(positiveArtifact.failures) ? positiveArtifact.failures.length : null,
      positiveArtifactPath: positivePath,
      negativeHarnessVerdict: String(negativeArtifact.verdict),
      negativeSensitivityProven,
      negativeFailureCount: negativeFailures.length,
      negativeArtifactPath: negativePath
    };
  } finally {
    if (!keepScratch) {
      const entries: CleanupEntry[] = [];
      if (positiveCreated) entries.push(await cleanupDatabaseWithProof(admin, positiveDatabase, sensitiveValues));
      if (negativeCreated) entries.push(await cleanupDatabaseWithProof(admin, negativeDatabase, sensitiveValues));
      cleanupProof = {
        required: true,
        retainedByRequest: false,
        entries,
        allCreatedDatabasesAbsent: entries.every((entry) => entry.absentAfterCleanup && entry.cleanupError === null && entry.verificationError === null)
      };
    } else {
      cleanupProof = {
        required: false,
        retainedByRequest: true,
        entries: [],
        allCreatedDatabasesAbsent: false
      };
    }
    if (preForcedRlsMigrationDirectory) {
      fs.rmSync(preForcedRlsMigrationDirectory, { recursive: true, force: true });
    }
    await admin.end().catch(() => undefined);
  }

  if (executionEvidence && cleanupProof) {
    const cleanupPassed = cleanupProof.retainedByRequest || cleanupProof.allCreatedDatabasesAbsent;
    const executionPassed = executionEvidence.positiveVerdict === 'pass' && executionEvidence.negativeSensitivityProven;
    const summary = {
      artifactType: 'external-runtime-conformance-scratch-run',
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      runId,
      verdict: executionPassed && cleanupPassed ? 'pass' : 'fail',
      executionVerdict: executionPassed ? 'pass' : 'fail',
      scratch: {
        positiveDatabase,
        negativeDatabase,
        templateCopyBefore0230: true,
        droppedAfterRun: cleanupProof.required && cleanupProof.allCreatedDatabasesAbsent,
        integrationBranchContact: false
      },
      migration0230: {
        pathBasename: path.basename(resolvedMigrationPath),
        sha256: migration0230Sha256,
        appliedOnlyToPositiveScratch: true,
        excludedFromBaseMigrationRun: true,
        baseMigrationFileCount: preForcedRlsMigrationCopiedCount
      },
      positive: {
        verdict: executionEvidence.positiveVerdict,
        failureCount: executionEvidence.positiveFailureCount,
        artifactPath: executionEvidence.positiveArtifactPath
      },
      negativeControl: {
        harnessVerdict: executionEvidence.negativeHarnessVerdict,
        sensitivityProven: executionEvidence.negativeSensitivityProven,
        failureCount: executionEvidence.negativeFailureCount,
        artifactPath: executionEvidence.negativeArtifactPath
      },
      cleanupProof,
      secretsPolicy: 'no database URLs, passwords, session tokens, challenge tokens, or credential values are recorded'
    };
    const summaryPath = writeRuntimeConformanceArtifact(summary, path.join(artifactDirectory, 'scratch-run-summary.json'));
    console.log(`runtime conformance scratch verdict ${summary.verdict}; positive ${executionEvidence.positiveVerdict}; negative control sensitivity ${executionEvidence.negativeSensitivityProven}; cleanup proven ${cleanupProof.allCreatedDatabasesAbsent}; summary ${summaryPath}`);
    if (summary.verdict !== 'pass') process.exitCode = 1;
  }
}

const entrypoint = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : undefined;
if (entrypoint === import.meta.url) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message.replace(/postgresql?:\/\/[^\s]+/gi, '<redacted-database-url>') : String(error));
    process.exitCode = 1;
  });
}
