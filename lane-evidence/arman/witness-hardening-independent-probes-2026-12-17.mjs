// ARMAN independent witness-hardening probes, 2026-12-17.
// Not Atlas's controls: these probes isolate residual certification-input boundaries.
// Output vocabulary: CLOSED = defect now refuses; OPEN = hardening gap reproduced; ERROR = inconclusive.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const HARNESS = path.resolve('lane-evidence/atlas/uat-execution/harness');
const JOURNAL = path.join(HARNESS, 'freeze-journal.mjs');
const PRODUCER = path.join(HARNESS, 'produce-freeze-members.mjs');
const PIN_A = crypto.createHash('sha256').update('arman-pin-a').digest('hex').slice(0, 40);
const PIN_B = crypto.createHash('sha256').update('arman-pin-b').digest('hex').slice(0, 40);
const DB = `lease_purchase_os_rc_${PIN_A.slice(0, 8)}_aaaa1111bbbb`;
const RUN_ID = 'aaaa1111-bbbb-4111-8111-111111111111';
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'arman-witness-'));
const results = [];

function record(status, id, detail) {
  results.push({ status, id, detail });
  console.log(`${status} ${id}: ${detail}`);
}
function run(script, args, opts = {}) {
  const env = { ...process.env, ...(opts.env || {}) };
  delete env.UAT_PSQL_BIN;
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', timeout: 120000, ...opts, env });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '', error: r.error };
}
function sha256(value) { return crypto.createHash('sha256').update(value).digest('hex'); }
function fixtureTimestamps() {
  const now = Date.now();
  const iso = (ms) => new Date(ms).toISOString();
  return {
    startedAt: iso(now - 4 * 60 * 1000),
    migrationStartedAt: iso(now - 3 * 60 * 1000),
    migrationFinishedAt: iso(now - 2 * 60 * 1000),
    seedFinishedAt: iso(now - 1 * 60 * 1000)
  };
}
function genesisHashFor(header) {
  return sha256(JSON.stringify({ schema: header.schema, pin: header.pin, dbName: header.dbName, runUuid: header.runUuid, createdAt: header.createdAt }));
}
function entryHash(entry) {
  return sha256(JSON.stringify({ seq: entry.seq, key: entry.key, value: entry.value, recordedAt: entry.recordedAt, prevEntryHash: entry.prevEntryHash, witness: entry.witness }));
}
function rehashChain(j) {
  let prev = genesisHashFor(j);
  for (const entry of j.entries) {
    entry.prevEntryHash = prev;
    entry.entryHash = entryHash(entry);
    prev = entry.entryHash;
  }
}
function buildWitnessedJournal(file, pin, dbName = DB) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const artifactContent = JSON.stringify({ schema: 'uat-harness-scan-evidence/1', result: 'pass', v1ImportCount: 0, forbiddenLiteralCount: 0, checksRun: [] });
  fs.writeFileSync(path.join(path.dirname(file), 'fixture-scan.json'), artifactContent);
  const artifactSha = crypto.createHash('sha256').update(fs.readFileSync(path.join(path.dirname(file), 'fixture-scan.json'))).digest('hex');
  const header = { schema: 'freeze-execution-journal/2', pin, dbName, runUuid: RUN_ID, createdAt: new Date().toISOString() };
  const entries = [];
  const add = (key, value, witness) => {
    const entry = { seq: entries.length + 1, key, value, recordedAt: new Date().toISOString(), prevEntryHash: entries.length ? entries[entries.length - 1].entryHash : genesisHashFor(header), witness };
    entry.entryHash = entryHash(entry);
    entries.push(entry);
  };
  const ts = fixtureTimestamps();
  const machine = (kind) => ({ type: 'machine', kind, command: 'fixture', observed: {} });
  add('startedAt', ts.startedAt, { type: 'operator-annotation' });
  add('migrationStartedAt', ts.migrationStartedAt, { type: 'operator-annotation' });
  add('migrationFinishedAt', ts.migrationFinishedAt, { type: 'operator-annotation' });
  add('seedFinishedAt', ts.seedFinishedAt, { type: 'operator-annotation' });
  add('migrationCommandFamily', 'fixture', { type: 'operator-annotation' });
  add('seedCommandFamily', 'fixture', { type: 'operator-annotation' });
  add('checkoutCleanAtStart', true, { type: 'machine', kind: 'checkout-clean', command: 'fixture', observed: { headSha: pin } });
  add('dbAbsentAtInit', true, machine('db-absent'));
  add('dbPresentAfterProvisioning', true, machine('db-present'));
  add('serverAppEnv', 'staging', machine('server-app-env'));
  add('scans.result', 'pass', machine('harness-scan'));
  add('scans.v1ImportCount', 0, machine('harness-scan'));
  add('scans.forbiddenLiteralCount', 0, machine('harness-scan'));
  add('scans.harnessScanRef', { path: 'fixture-scan.json', sha256: artifactSha }, machine('harness-scan'));
  fs.writeFileSync(file, JSON.stringify({ ...header, entries }));
}
function producerArgs(journal, out, pin = PIN_A, db = DB) {
  return ['--pin', pin, '--db', db, '--journal', journal,
    '--attestation', path.join(scratch, 'missing-att.json'), '--ci-gate', path.join(scratch, 'missing-ci.json'),
    '--migration-log', path.join(scratch, 'missing-mig.log'), '--seed-log', path.join(scratch, 'missing-seed.log'),
    '--out', out];
}
function mutateJournal(file, mutator, { rehash = true } = {}) {
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  mutator(j);
  if (rehash) rehashChain(j);
  fs.writeFileSync(file, JSON.stringify(j));
}
function producerCase(id, mutation, matcher, closedDescription, options = {}) {
  const dir = path.join(scratch, id.toLowerCase());
  const f = path.join(dir, 'journal.json');
  buildWitnessedJournal(f, PIN_A);
  mutateJournal(f, mutation, options);
  const r = run(PRODUCER, producerArgs(f, path.join(dir, 'out')));
  const text = r.stderr + r.stdout;
  if (r.status !== 0 && matcher.test(text)) record('CLOSED', id, closedDescription);
  else record('ERROR', id, `expected refusal did not fire; rc=${r.status}; first output=${text.slice(0, 180).replace(/\n/g, ' | ')}`);
  return r;
}

// Already-repaired catalogued gaps: independently reprobed at current bytes.
producerCase('WIT-C1', (j) => {
  for (const e of j.entries) if (e.key === 'checkoutCleanAtStart') e.witness.observed = { headSha: PIN_B };
}, /not the freeze pin/, 'cross-pin checkout-clean witness refuses (FM-V3 pin binding present)');
producerCase('WIT-C2', (j) => {
  for (const e of j.entries) if (e.key === 'checkoutCleanAtStart') e.witness.observed = {};
}, /no well-formed observed\.headSha/, 'missing checkout witness headSha refuses (CI-FM-1 closed)');
producerCase('WIT-C3', (j) => {
  j.createdAt = new Date(Date.now() - 86400000).toISOString();
}, /chain broken/, 'createdAt header mutation detected through genesis-bound chain (CI-FM-2 closed)', { rehash: false });
producerCase('WIT-C4', (j) => {
  for (const e of j.entries) if (e.key === 'startedAt') e.value = '2020-01-01T00:00:00Z';
}, /fabrication/, 'ancient lifecycle timestamp refuses (FM-V4 fabrication bound present)');

// Positive fixture control: valid chain should pass input gates and reach the later explicit-psql refusal.
{
  const dir = path.join(scratch, 'wit-c5');
  const f = path.join(dir, 'journal.json');
  buildWitnessedJournal(f, PIN_A);
  const r = run(PRODUCER, producerArgs(f, path.join(dir, 'out')));
  const text = r.stderr + r.stdout;
  if (r.status !== 0 && /psql executable not configured|pass --psql/.test(text)) record('CLOSED', 'WIT-C5', 'valid fixture is non-vacuous: passes upstream gates and reaches explicit psql configuration refusal');
  else record('ERROR', 'WIT-C5', `valid fixture did not reach expected psql gate; rc=${r.status}; ${text.slice(0, 180).replace(/\n/g, ' | ')}`);
}

// Residual gap probes. OPEN means current machinery still permits the hardening bypass.
{
  const f = path.join(scratch, 'g1-journal.json');
  run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', DB, '--run-id', RUN_ID]);
  const ts = fixtureTimestamps();
  const rs = [
    run(JOURNAL, ['mark', '--file', f, '--key', 'startedAt', '--value', ts.startedAt]),
    run(JOURNAL, ['mark', '--file', f, '--key', 'migrationStartedAt', '--value', ts.migrationStartedAt]),
    run(JOURNAL, ['mark', '--file', f, '--key', 'migrationFinishedAt', '--value', ts.migrationFinishedAt]),
    run(JOURNAL, ['mark', '--file', f, '--key', 'seedFinishedAt', '--value', ts.seedFinishedAt])
  ];
  if (rs.every((r) => r.status === 0)) record('OPEN', 'WIT-G1', 'operator-supplied lifecycle timestamps accepted even though no provisioning command executed; mark self-assertion remains');
  else record('CLOSED', 'WIT-G1', 'operator-supplied lifecycle timestamps refuse');
}
{
  const f = path.join(scratch, 'g2-journal.json');
  run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', DB, '--run-id', RUN_ID]);
  const r = run(JOURNAL, ['fact', '--file', f, '--key', 'serverAppEnv', '--value', 'staging']);
  if (r.status === 0) record('OPEN', 'WIT-G2', 'journal CLI accepts operator-entered serverAppEnv; producer later rejects type, but the witness-only input boundary is inconsistent');
  else record('CLOSED', 'WIT-G2', 'operator-entered serverAppEnv refuses at journal input');
}
{
  const dir = path.join(scratch, 'wit-g3');
  const f = path.join(dir, 'journal.json');
  buildWitnessedJournal(f, PIN_A);
  mutateJournal(f, (j) => {
    for (const e of j.entries) if (e.key === 'checkoutCleanAtStart') e.witness.kind = 'forged-kind';
  });
  const r = run(PRODUCER, producerArgs(f, path.join(dir, 'out')));
  const text = r.stderr + r.stdout;
  if (/kind/.test(text) && r.status !== 0 && !/psql executable not configured/.test(text)) record('CLOSED', 'WIT-G3', 'wrong witness kind refuses before downstream gates');
  else if (/psql executable not configured/.test(text)) record('OPEN', 'WIT-G3', 'machine-typed checkout witness with wrong kind passes witness validation and reaches the later psql gate');
  else record('ERROR', 'WIT-G3', `inconclusive; rc=${r.status}; ${text.slice(0, 180).replace(/\n/g, ' | ')}`);
}
{
  // WIT-G5: checkout-cleanliness evidence must not inherit operator-controlled
  // git configuration. A hostile GIT_CONFIG can otherwise hide untracked residue.
  const repoRoot = process.cwd();
  const probeName = '000-arman-git-env-probe';
  const probePath = path.join(repoRoot, probeName);
  const f = path.join(scratch, 'g5-journal.json');
  fs.writeFileSync(probePath, 'untracked residue probe\n');
  try {
    run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', DB, '--run-id', RUN_ID]);
    const r = run(JOURNAL, ['witness', '--file', f, '--kind', 'checkout-clean'], {
      env: {
        GIT_CONFIG_COUNT: '1',
        GIT_CONFIG_KEY_0: 'status.showUntrackedFiles',
        GIT_CONFIG_VALUE_0: 'no'
      }
    });
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    const entry = (j.entries || []).find((e) => e.key === 'checkoutCleanAtStart');
    const dirtyFiles = entry && entry.witness && entry.witness.observed && Array.isArray(entry.witness.observed.dirtyFiles) ? entry.witness.observed.dirtyFiles : [];
    if (r.status === 0 && entry && entry.value === true) record('OPEN', 'WIT-G5', 'operator git config hides untracked residue; checkout-clean witness records true');
    else if (r.status === 0 && entry && entry.value === false && dirtyFiles.some((line) => line.includes(probeName))) record('CLOSED', 'WIT-G5', 'checkout-clean witness uses pinned/sanitized git evidence semantics and names the untracked residue');
    else record('ERROR', 'WIT-G5', `inconclusive; rc=${r.status}; entry=${JSON.stringify(entry).slice(0, 180)}`);
  } finally {
    fs.rmSync(probePath, { force: true });
  }
}
{
  const f = path.join(scratch, 'g4-journal.json');
  run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', DB, '--run-id', RUN_ID]);
  const g4env = {
    APP_ENV: 'staging',
    UAT_DB_NAME: DB,
    PGPASSWORD: 'probe-not-a-secret',
    UAT_OUTPUT_DIR: path.join(scratch, 'g4-output'),
    UAT_OWNER_PW: 'probe-not-a-secret'
  };
  const r = run(JOURNAL, ['witness', '--file', f, '--kind', 'server-app-env'], { env: g4env });
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  const entry = (j.entries || []).find((e) => e.key === 'serverAppEnv');
  if (r.status === 0 && entry && entry.value === 'staging') record('OPEN', 'WIT-G4', 'server-app-env witness succeeds with no server process/readiness/proof input; it records only the witness shell APP_ENV');
  else if (/server-app-env UI witness failed|UI witness spawn failed|fails closed/.test(r.stderr + r.stdout)) record('CLOSED', 'WIT-G4', 'server-app-env witness no longer shell-captures: without a reachable authenticated server it fails closed');
  else record('ERROR', 'WIT-G4', `server-app-env witness failure did not reach the UI-witness path; inconclusive dependency/config failure: ${(r.stderr + r.stdout).slice(0, 180).replace(/\n/g, ' | ')}`);
}

const counts = results.reduce((acc, r) => { acc[r.status] = (acc[r.status] || 0) + 1; return acc; }, {});
console.log(`\nsummary: CLOSED=${counts.CLOSED || 0} OPEN=${counts.OPEN || 0} ERROR=${counts.ERROR || 0} scratch=${scratch}`);
fs.rmSync(scratch, { recursive: true, force: true });
process.exit((counts.OPEN || counts.ERROR) ? 1 : 0);
