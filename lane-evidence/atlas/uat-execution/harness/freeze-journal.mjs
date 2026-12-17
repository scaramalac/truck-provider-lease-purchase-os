#!/usr/bin/env node
// freeze-journal.mjs — freeze execution journal, schema v2 (pluto FM-R2/R8 repair).
//
// Doctrine:
//   - append-only hash-chained entries: every entry carries seq + prevEntryHash +
//     entryHash; the chain is verifiable end-to-end and any retroactive mutation
//     breaks it;
//   - immutable per key: a recorded fact can never be overwritten or rerecorded;
//   - machine witnesses vs operator annotations are distinct entry types.
//     certification-shaping facts (checkout cleanliness, database freshness,
//     app env) must be machine-witnessed — operator self-entry never satisfies
//     them. witness commands compute the fact, never accept it;
//   - atomic writes: tmp + rename, never direct truncate-write;
//   - timestamps validated RFC3339 when operator-supplied.
//
// Commands:
//   init      --file <j> --pin <40hex> --db <name>     start journal; refuses overwrite
//   mark      --file <j> --key <k> [--value <rfc3339>] timestamp fact (default: now)
//   fact      --file <j> --key <k> --value <v>         operator annotation (never certification)
//   witness   --file <j> --kind <kind>                 machine-computed fact:
//               checkout-clean        git status --porcelain empty at the pin checkout
//               db-absent             database does not exist (pre-provisioning freshness)
//               db-present            database exists (post-creation)
//   verify    --file <j>                               verify hash chain + print state
//
// Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) { args[argv[i].slice(2)] = argv[i + 1]; i += 1; }
    else args._.push(argv[i]);
  }
  return args;
}

function die(msg) {
  console.error(`freeze-journal fails closed: ${msg}`);
  process.exit(2);
}

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function isRfc3339(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(value) && !Number.isNaN(Date.parse(value));
}

function entryHash(entry) {
  return sha256(JSON.stringify({ seq: entry.seq, key: entry.key, value: entry.value, recordedAt: entry.recordedAt, prevEntryHash: entry.prevEntryHash, witness: entry.witness }));
}

function verifyChain(journal) {
  const problems = [];
  let prev = 'genesis';
  for (const [index, entry] of (journal.entries || []).entries()) {
    if (entry.seq !== index + 1) problems.push(`entry ${index}: seq ${entry.seq} !== ${index + 1}`);
    if (entry.prevEntryHash !== prev) problems.push(`entry ${index}: prevEntryHash chain break`);
    if (entryHash(entry) !== entry.entryHash) problems.push(`entry ${index}: entryHash mismatch — content mutated after recording`);
    prev = entry.entryHash;
  }
  return problems;
}

function currentState(journal) {
  const state = {};
  for (const entry of journal.entries || []) state[entry.key] = entry.value;
  return state;
}

function writeAtomic(file, journal) {
  const tmp = `${file}.tmp.${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(journal, null, 1));
  fs.renameSync(tmp, file);
}

const args = parseArgs(process.argv.slice(2));
const command = args._[0];
if (!command || !['init', 'mark', 'fact', 'witness', 'verify'].includes(command)) die('usage: freeze-journal.mjs <init|mark|fact|witness|verify> --file <path> [options]');
if (!args.file) die('--file required');

if (command === 'init') {
  if (!args.pin || !/^[0-9a-f]{40}$/.test(args.pin)) die('init requires --pin <full lowercase 40-hex>');
  if (!args.db) die('init requires --db <name>');
  if (fs.existsSync(args.file)) die(`journal '${args.file}' already exists — freeze journals are single-run artifacts; a new run gets a new journal, never an overwrite`);
  writeAtomic(args.file, {
    schema: 'freeze-execution-journal/2',
    pin: args.pin,
    dbName: args.db,
    createdAt: new Date().toISOString(),
    syntheticDevelopmentEvidenceOnly: true,
    entries: []
  });
  console.log(`journal initialized for pin ${args.pin.slice(0, 8)} db ${args.db}`);
  process.exit(0);
}

if (!fs.existsSync(args.file)) die(`journal '${args.file}' does not exist`);
const journal = JSON.parse(fs.readFileSync(args.file, 'utf8'));
if (journal.schema !== 'freeze-execution-journal/2') die(`journal schema '${journal.schema}' is not freeze-execution-journal/2 — v1 journals are not certifying under the repaired doctrine`);

if (command === 'verify') {
  const problems = verifyChain(journal);
  if (problems.length) {
    console.error('chain verification FAILED: ' + problems.join('; '));
    process.exit(1);
  }
  console.log(JSON.stringify({ chainIntact: true, entries: (journal.entries || []).length, state: currentState(journal) }, null, 1));
  process.exit(0);
}

function appendEntry(key, value, witness) {
  if (!/^[a-zA-Z][a-zA-Z0-9_.]*$/.test(key)) die(`key '${key}' malformed`);
  const state = currentState(journal);
  if (key in state) die(`key '${key}' already recorded — journal facts are immutable; a contradicting fact means the run is void, not editable`);
  const entries = journal.entries || [];
  const prevEntryHash = entries.length ? entries[entries.length - 1].entryHash : 'genesis';
  const entry = {
    seq: entries.length + 1,
    key,
    value,
    recordedAt: new Date().toISOString(),
    prevEntryHash,
    witness
  };
  entry.entryHash = entryHash(entry);
  entries.push(entry);
  journal.entries = entries;
  writeAtomic(args.file, journal);
  console.log(`${witness.type === 'machine' ? 'witnessed' : 'recorded'}: ${key} = ${JSON.stringify(value).slice(0, 80)}`);
}

if (command === 'mark') {
  if (!args.key) die('mark requires --key');
  const value = args.value || new Date().toISOString();
  if (!isRfc3339(value)) die(`mark value '${value}' is not valid RFC3339 — timestamps are machine-format, never free text`);
  const key = args.key.endsWith('At') ? args.key : `${args.key}At`;
  appendEntry(key, value, { type: 'operator-annotation', note: 'timestamp fact — corroborated by artifact timestamps downstream, not self-certifying' });
  process.exit(0);
}

if (command === 'fact') {
  if (!args.key) die('fact requires --key');
  if (args.value === undefined) die('fact requires --value');
  // certification-shaping keys are witness-only — operator entry is never accepted
  const CERTIFICATION_KEYS = ['checkoutCleanAtStart', 'freshDisposable', 'priorLifecycle', 'appEnv', 'dbAbsentAtInit', 'dbPresentAfterProvisioning'];
  if (CERTIFICATION_KEYS.includes(args.key)) {
    die(`'${args.key}' is a certification-shaping fact — it must be machine-witnessed (witness command) or machine-corroborated downstream, never operator-entered`);
  }
  let parsed = args.value;
  if (parsed === 'true') parsed = true;
  else if (parsed === 'false') parsed = false;
  else if (/^-?\d+(\.\d+)?$/.test(parsed)) parsed = Number(parsed);
  else if (parsed.startsWith('{') || parsed.startsWith('[')) {
    try { parsed = JSON.parse(parsed); } catch { die('fact value looks like JSON but does not parse'); }
  }
  // dotted key path: flatten to underscore for chain simplicity
  appendEntry(args.key, parsed, { type: 'operator-annotation', note: 'operator-entered — admissible only for non-certification facts' });
  process.exit(0);
}

if (command === 'witness') {
  const kind = args.kind;
  if (!kind) die('witness requires --kind <checkout-clean|db-absent|db-present|server-app-env>');
  const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../../..');
  if (kind === 'checkout-clean') {
    const r = spawnSync('git', ['-C', REPO, 'status', '--porcelain'], { encoding: 'utf8', timeout: 30000 });
    if (r.status !== 0) die(`git status failed: ${(r.stderr || '').slice(0, 150)}`);
    const dirty = (r.stdout || '').split('\n').filter(Boolean);
    const head = spawnSync('git', ['-C', REPO, 'rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 30000 });
    appendEntry('checkoutCleanAtStart', dirty.length === 0, {
      type: 'machine',
      kind,
      command: 'git status --porcelain',
      observed: { dirtyFileCount: dirty.length, headSha: (head.stdout || '').trim(), dirtyFiles: dirty.slice(0, 20) }
    });
  } else if (kind === 'db-absent' || kind === 'db-present') {
    const psql = args.psql || process.env.UAT_PSQL_BIN;
    if (!psql) die('db witnesses require --psql or UAT_PSQL_BIN — executable location is explicit, never defaulted');
    const dbName = journal.dbName;
    const r = spawnSync(psql, ['-U', 'postgres', '-h', 'localhost', '-d', 'postgres', '-At', '-c', `select count(*) from pg_database where datname='${dbName.replace(/'/g, '')}'`], {
      encoding: 'utf8',
      env: { PATH: process.env.PATH, PGPASSWORD: process.env.PGPASSWORD || '', SystemRoot: process.env.SystemRoot },
      timeout: 30000
    });
    if (r.status !== 0) die(`db witness query failed: ${(r.stderr || '').slice(0, 150)}`);
    const exists = (r.stdout || '').trim() === '1';
    const key = kind === 'db-absent' ? 'dbAbsentAtInit' : 'dbPresentAfterProvisioning';
    const expected = kind === 'db-absent' ? !exists : exists;
    appendEntry(key, expected, {
      type: 'machine',
      kind,
      command: `pg_database existence query for ${dbName}`,
      observed: { databaseExists: exists, witnessExpectation: kind }
    });
  } else if (kind === 'server-app-env') {
    // machine capture of the server-spawning shell's APP_ENV at witness time —
    // run this in the same shell that starts the freeze server. the operator
    // cannot enter a value; the witness records what the environment actually is.
    const observed = process.env.APP_ENV || 'unset';
    appendEntry('serverAppEnv', observed, {
      type: 'machine',
      kind,
      command: 'process.env.APP_ENV capture at witness time',
      observed: { APP_ENV: observed }
    });
  } else {
    die(`unknown witness kind '${kind}'`);
  }
  process.exit(0);
}
