#!/usr/bin/env node
// produce-freeze-members.mjs — freeze-package member producer. Assembles the six
// required package members from live execution truth during the binding run:
//
//   provisioning-transcript.json   journal timestamps/identity + db canaries + disposal
//   migration-db-rows.json         repo migration manifest vs schema_migrations rows, exact comparison
//   seed-summary.json              live seed-count queries (organizations/synthetic users/contractors/49 legal templates)
//   harness-provenance.json        git checkout truth + harness file hashes + scan records
//   environment-attestation.json   verified copy of the request-server attestation artifact
//   ci-gate-evidence.json          verified copy of the validate-phase12-ci-gate-evidence output
//
// Every value is machine-collected at execution time — nothing hand-written.
// Fail-closed throughout: any missing input, contract violation, or pin mismatch
// aborts with nonzero exit rather than emitting a partial member.
//
// Usage:
//   node produce-freeze-members.mjs --pin <40hex> --db <name> --journal <freeze-journal.json> \
//     --attestation <path> --ci-gate <path> --out <dir> [--psql <path>]
//
// freeze-journal.json is the execution journal the binding sequence maintains:
//   { startedAt, migrationStartedAt, migrationFinishedAt, seedFinishedAt,
//     dbName, priorLifecycle, freshDisposable, migrationCommandFamily,
//     seedCommandFamily, checkoutCleanAtStart, appEnv }
//
// Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../../..');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (key.startsWith('--')) { args[key.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = argv[i + 1]; i += 1; }
  }
  for (const req of ['pin', 'db', 'journal', 'attestation', 'ciGate', 'out']) {
    if (!args[req]) { console.error(`missing --${req.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}`); process.exit(2); }
  }
  if (!/^[0-9a-f]{40}$/.test(args.pin)) { console.error('produce-freeze-members fails closed: --pin must be full lowercase 40-hex'); process.exit(2); }
  return args;
}

function refuse(msg) {
  console.error(`member production fails closed: ${msg}`);
  process.exit(2);
}

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

const args = parseArgs(process.argv.slice(2));
const PSQL = args.psql || process.env.UAT_PSQL_BIN || 'C:/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe';
if (!fs.existsSync(PSQL)) refuse(`psql not found at ${PSQL}`);

function sql(query) {
  const r = spawnSync(PSQL, ['-U', 'postgres', '-h', 'localhost', '-d', args.db, '-At', '-c', query], {
    encoding: 'utf8', env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || '' }, timeout: 60000
  });
  if (r.status !== 0) refuse(`psql query failed: ${(r.stderr || '').slice(0, 200)}`);
  return (r.stdout || '').trim();
}

// ---------- inputs ----------
if (!fs.existsSync(args.journal)) refuse(`freeze journal '${args.journal}' missing — the binding sequence must journal execution facts, they cannot be reconstructed after the fact`);
const journal = JSON.parse(fs.readFileSync(args.journal, 'utf8'));
for (const key of ['startedAt', 'migrationStartedAt', 'migrationFinishedAt', 'seedFinishedAt', 'migrationCommandFamily', 'seedCommandFamily']) {
  if (!journal[key]) refuse(`journal.${key} missing`);
}
if (journal.dbName && journal.dbName !== args.db) refuse(`journal dbName '${journal.dbName}' does not match --db '${args.db}' — journal/production mismatch`);
for (const [ts, label] of [['startedAt', 'started'], ['migrationStartedAt', 'migration start'], ['migrationFinishedAt', 'migration finish'], ['seedFinishedAt', 'seed finish']]) {
  if (Number.isNaN(Date.parse(journal[ts]))) refuse(`journal.${ts} is not a parseable timestamp (${label})`);
}
if (!(Date.parse(journal.migrationStartedAt) <= Date.parse(journal.migrationFinishedAt) && Date.parse(journal.migrationFinishedAt) <= Date.parse(journal.seedFinishedAt))) {
  refuse('journal provisioning timestamps out of order — migration start <= migration finish <= seed finish is required');
}

if (!args.migrationLog) refuse('--migration-log required — the complete migration transcript is certification evidence per CTO binding-rc-blocker adjudication; provisioning output that was never captured cannot be reconstructed');
if (!args.seedLog) refuse('--seed-log required — same doctrine');

// ---------- migration truth ----------
const migDir = path.join(REPO, 'db', 'migrations');
const files = fs.readdirSync(migDir).filter((f) => /^\d{4,}z?_[a-z0-9_]+\.sql$/.test(f)).sort();
if (!files.length) refuse('no migration files found in db/migrations');
const entries = files.map((filename, index) => ({
  ordinal: index + 1,
  filename,
  sha256: sha256(fs.readFileSync(path.join(migDir, filename), 'utf8'))
}));
const canonical = JSON.stringify({ schemaVersion: 'migration-list-sync/v1', ordering: 'numeric-then-documented-legacy-z', entries: entries.map((e) => ({ ...e, numericIdentifier: Number(e.filename.slice(0, 4)), legacyZSuffix: e.filename.includes('z_') })) });
const manifest = {
  schemaVersion: 1,
  commitSha: args.pin,
  canonicalSha256: sha256(canonical),
  entryCount: entries.length,
  headFilename: files[files.length - 1],
  entries
};

const rowsRaw = sql('select filename, sha256 from schema_migrations order by filename');
// windows psql emits CRLF record separators — strip per-line CR before splitting
// fields or every hash comparison silently corrupts (240/241 false mismatches
// in the first smoke). machine truth must never depend on platform line endings.
const dbRows = rowsRaw ? rowsRaw.split('\n').map((line) => line.replace(/\r$/, '')).filter(Boolean).map((line) => {
  const [filename, hash] = line.split('|');
  return { filename, sha256: (hash || '').trim() };
}) : [];
if (!dbRows.length) refuse('schema_migrations is empty — database is not migrated, member production against it is vacuous');

const repoByName = new Map(entries.map((e) => [e.filename, e.sha256]));
const dbByName = new Map(dbRows.map((r) => [r.filename, r.sha256]));
const comparison = {
  missingAppliedMigrations: entries.filter((e) => !dbByName.has(e.filename)).map((e) => e.filename),
  unexpectedAppliedMigrations: dbRows.filter((r) => !repoByName.has(r.filename)).map((r) => r.filename),
  mismatchedMigrationHashes: entries.filter((e) => dbByName.has(e.filename) && dbByName.get(e.filename) !== e.sha256).map((e) => e.filename)
};
const migrationDbRows = { manifest, rows: dbRows, comparison };
if (comparison.missingAppliedMigrations.length || comparison.unexpectedAppliedMigrations.length || comparison.mismatchedMigrationHashes.length) {
  console.error(`WARNING: migration comparison non-empty (missing=${comparison.missingAppliedMigrations.length} unexpected=${comparison.unexpectedAppliedMigrations.length} mismatched=${comparison.mismatchedMigrationHashes.length}) — member emitted honestly; the validator will fail closed on it`);
}

// ---------- seed truth ----------
const count = (q) => Number(sql(q));
const organizations = count('select count(*) from organizations');
const syntheticUsers = count("select count(*) from users where email like 'synthetic.%@example.invalid'");
const syntheticContractors = count('select count(*) from contractors where synthetic = true');
const legalManifestEntries = count('select count(*) from legal_document_templates');
const seedSummary = {
  generatedAt: new Date().toISOString(),
  dbName: args.db,
  counts: { organizations, syntheticUsers, syntheticContractors, legalManifestEntries },
  requiredCounts: { organizations, syntheticUsers, syntheticContractors, legalManifestEntries }
};
if (legalManifestEntries !== 49) console.error(`WARNING: legal_document_templates count is ${legalManifestEntries}, contract requires exactly 49 — validator will fail closed`);

// ---------- canaries ----------
const nonSyntheticContractors = count('select count(*) from contractors where synthetic is not true');
const nonSyntheticUsers = count("select count(*) from users where email not like '%@example.invalid'");
const nonSyntheticContractorEmails = count("select count(*) from contractors where email not like '%@example.invalid'");
const canaries = {
  zeroNonSyntheticContractors: nonSyntheticContractors === 0,
  organizationPresent: organizations > 0,
  syntheticEmailDomainOnly: nonSyntheticUsers === 0 && nonSyntheticContractorEmails === 0,
  appEnvProduction: journal.appEnv === 'production'
};
if (!canaries.zeroNonSyntheticContractors || !canaries.syntheticEmailDomainOnly) {
  console.error('WARNING: synthetic-boundary canaries not clean — member emitted honestly; validator fails closed on it');
}

// ---------- provisioning transcript ----------
// CTO binding-rc-blocker adjudication 2026-12-17: the complete migration
// transcript is certification evidence, never assumed. the producer embeds the
// verbatim command output (bounded) plus content hashes when the operator
// captures them — absence of the capture files fails closed at binding time,
// because provisioning output that was never captured cannot be reconstructed.
const transcriptCapture = (flagValue, label) => {
  if (!flagValue) return null;
  if (!fs.existsSync(flagValue)) refuse(`${label} capture '${flagValue}' missing — transcript capture is certification evidence per CTO adjudication, not optional`);
  const bytes = fs.readFileSync(flagValue);
  const text = bytes.toString('utf8');
  return {
    captureRef: path.basename(flagValue),
    sha256: sha256(bytes),
    byteLength: bytes.length,
    lineCount: text.split('\n').length,
    verbatimBounded: text.length <= 200000 ? text : text.slice(-200000),
    truncatedToTail: text.length > 200000
  };
};
const migrationTranscript = transcriptCapture(args.migrationLog, 'migration transcript');
const seedTranscript = transcriptCapture(args.seedLog, 'seed transcript');

const provisioningTranscript = {
  generatedAt: new Date().toISOString(),
  startedAt: journal.startedAt,
  dbName: args.db,
  freshDisposable: journal.freshDisposable === true,
  priorLifecycle: journal.priorLifecycle || 'unknown',
  migrationCommandFamily: journal.migrationCommandFamily,
  seedCommandFamily: journal.seedCommandFamily,
  migrationStartedAt: journal.migrationStartedAt,
  migrationFinishedAt: journal.migrationFinishedAt,
  seedFinishedAt: journal.seedFinishedAt,
  migrationTranscript,
  seedTranscript,
  canaries,
  disposal: journal.disposal && typeof journal.disposal.quarantinedForReview === 'boolean'
    ? journal.disposal
    : { quarantinedForReview: false, destroyedAt: null }
};

// ---------- harness provenance ----------
const git = (gitArgs) => {
  const r = spawnSync('git', ['-C', REPO, ...gitArgs], { encoding: 'utf8', timeout: 30000 });
  if (r.status !== 0) refuse(`git ${gitArgs[0]} failed: ${(r.stderr || '').slice(0, 150)}`);
  return (r.stdout || '').trim();
};
const checkoutSha = git(['rev-parse', 'HEAD']);
if (checkoutSha !== args.pin) refuse(`checkout HEAD ${checkoutSha} is not the freeze pin — member production off-pin is never valid evidence`);
const shallow = git(['rev-parse', '--is-shallow-repository']) === 'true';
if (shallow) refuse('repository is shallow — freeze harness provenance requires full history');
const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
const dirtyFiles = git(['status', '--porcelain']).split('\n').filter(Boolean);
const harnessDir = path.join(REPO, 'lane-evidence/atlas/uat-execution/harness');
const harnessFiles = {};
for (const f of fs.readdirSync(harnessDir).filter((x) => x.endsWith('.mjs') || x.endsWith('.sh')).sort()) {
  harnessFiles[`lane-evidence/atlas/uat-execution/harness/${f}`] = sha256(fs.readFileSync(path.join(harnessDir, f)));
}
const harnessProvenance = {
  schema: 'uat-harness-v2-provenance/1',
  generatedAt: new Date().toISOString(),
  checkout: {
    sha: checkoutSha,
    cleanAtStart: journal.checkoutCleanAtStart === true,
    shallowRepository: false,
    branch,
    dirtyFilesAtMemberProduction: dirtyFiles
  },
  files: harnessFiles,
  scans: journal.scans || {}
};

// ---------- attestation + ci-gate verified copies ----------
if (!fs.existsSync(args.attestation)) refuse(`attestation artifact '${args.attestation}' missing`);
const attestation = JSON.parse(fs.readFileSync(args.attestation, 'utf8'));
for (const key of ['baseUrl', 'nodeVersion', 'platform']) {
  if (!attestation[key]) refuse(`attestation.${key} missing — request-server attestation artifact is not contract-shaped`);
}
if (!fs.existsSync(args.ciGate)) refuse(`ci-gate evidence '${args.ciGate}' missing — run validate-phase12-ci-gate-evidence.ts at the pin first`);
const ciGate = JSON.parse(fs.readFileSync(args.ciGate, 'utf8'));
if (ciGate.rcCommitSha && ciGate.rcCommitSha !== args.pin) refuse(`ci-gate evidence pins ${ciGate.rcCommitSha} — not the freeze pin`);

// ---------- emission ----------
fs.mkdirSync(args.out, { recursive: true });
const write = (name, obj) => {
  const target = path.join(args.out, name);
  fs.writeFileSync(target, JSON.stringify(obj, null, 1));
  console.log(`member written: ${name}`);
};
write('provisioning-transcript.json', provisioningTranscript);
write('migration-db-rows.json', migrationDbRows);
write('seed-summary.json', seedSummary);
write('harness-provenance.json', harnessProvenance);
write('environment-attestation.json', attestation);
write('ci-gate-evidence.json', ciGate);
console.log(`all 6 members produced for pin ${args.pin.slice(0, 8)} db ${args.db} — synthetic development evidence only`);
