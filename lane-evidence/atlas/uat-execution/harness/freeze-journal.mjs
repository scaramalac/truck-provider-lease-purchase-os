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
//               harness-scan          runs the canon harness scanner, records parsed results
//               server-app-env        binds launcher constructor measurement of APP_ENV (never shell state)
//   verify    --file <j>                               verify hash chain + print state
//
// Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const HARNESS_DIR = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) { args[argv[i].slice(2)] = argv[i + 1]; i += 1; }
    else args._.push(argv[i]);
  }
  return args;
}

// minimal child environment, conditional construction only — keys absent on this
// platform never materialize (undefined-value env semantics are version-variable;
// conditional construction is exact everywhere). PD-3 canon pattern.
function minimalChildEnv(extra) {
  const env = { ...(extra || {}) };
  for (const key of ['PATH', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP', 'HOME', 'USER', 'TMPDIR']) {
    if (process.env[key]) env[key] = process.env[key];
  }
  return env;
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

// CI-FM-2: the chain genesis binds the journal header (pin, dbName, createdAt) —
// header mutation after the fact breaks entry 1's prevEntryHash and is detected
// by every verification. without this, createdAt (the FM-V4 lifetime anchor)
// was outside tamper evidence.
function genesisHash(journal) {
  return sha256(JSON.stringify({
    schema: journal.schema, pin: journal.pin, dbName: journal.dbName, runUuid: journal.runUuid, createdAt: journal.createdAt
  }));
}

function verifyChain(journal) {
  const problems = [];
  let prev = genesisHash(journal);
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

// WIT-F1: witness executables are explicit, sha256-recorded, never ambient-PATH.
// a PATH-shadowed git makes every witness measurement false evidence while the
// hash chain still verifies — the chain proves no post-hoc edit, never measurement
// truth. git-using witness kinds REQUIRE --git or UAT_GIT_BIN.
function explicitGitExe() {
  const g = args.git || process.env.UAT_GIT_BIN;
  if (!g) die('this witness kind requires --git or UAT_GIT_BIN — explicit executable, sha256-recorded, never ambient PATH (WIT-F1)');
  if (!fs.existsSync(g)) die(`explicit git executable '${g}' does not exist`);
  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(g)).digest('hex');
  return { path: g, sha256 };
}

// WIT-R1/PC-R2: executable identity is necessary but not sufficient — the measurement
// ENVIRONMENT must be explicit too. inherited GIT_CONFIG_* can suppress untracked
// residue or fabricate config values; inherited GIT_DIR redirects measurement to a
// foreign repository; ambient global/system config alters certification semantics.
// this environment is whitelist-constructed: every inherited GIT_*/LD_*/locale variable
// is absent by construction, host config channels are explicitly disabled, output is
// deterministic. recorded in evidence (values only — no secrets exist in this set).
function gitMeasurementEnv() {
  const env = {};
  for (const key of ['PATH', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP', 'TMPDIR']) {
    if (process.env[key]) env[key] = process.env[key];
  }
  // HOME/USERPROFILE/XDG_CONFIG_HOME deliberately absent — global config undiscoverable.
  // explicit belt-and-braces disables regardless:
  env.GIT_CONFIG_NOSYSTEM = '1';
  env.GIT_CONFIG_GLOBAL = '/dev/null'; // git ≥2.32: special-cased as no-file on every platform
  env.GIT_CONFIG_SYSTEM = '/dev/null';
  env.LC_ALL = 'C';
  return env;
}

// repository-identity verification: successful output alone never proves the measurement
// targeted the intended checkout — GIT_DIR redirection is exactly the class this closes.
// resolves the measured git-dir and requires it inside the intended REPO.
function verifyRepoIdentity(gitExe, REPO) {
  const r = spawnSync(gitExe.path, ['-C', REPO, 'rev-parse', '--absolute-git-dir'], { encoding: 'utf8', timeout: 15000, env: gitMeasurementEnv() });
  if (r.status !== 0) die(`git-dir resolution failed: ${(r.stderr || '').slice(0, 150)}`);
  const gitDir = (r.stdout || '').trim();
  let realGit, realRepo;
  try { realGit = fs.realpathSync(gitDir); } catch { die(`measured git-dir '${gitDir}' unresolvable — repository identity unverifiable, fail closed`); }
  try { realRepo = fs.realpathSync(REPO); } catch { die(`intended checkout '${REPO}' unresolvable`); }
  const inside = realGit === path.join(realRepo, '.git') || realGit.startsWith(path.join(realRepo, '.git') + path.sep);
  if (!inside) die(`measured git-dir '${realGit}' is not the intended checkout's repository '${realRepo}' — repository substitution refused (WIT-R1c)`);
  return { gitDirResolved: realGit };
}

const args = parseArgs(process.argv.slice(2));
const command = args._[0];
if (!command || !['init', 'mark', 'fact', 'witness', 'verify'].includes(command)) die('usage: freeze-journal.mjs <init|mark|fact|witness|verify> --file <path> [options]');
if (!args.file) die('--file required');

if (command === 'init') {
  if (!args.pin || !/^[0-9a-f]{40}$/.test(args.pin)) die('init requires --pin <full lowercase 40-hex>');
  if (!args.db) die('init requires --db <name>');
  // CI-CN-2: single execution identity. the runUuid is minted ONCE per execution
  // (operator input), recorded in the journal header — genesis binding makes it
  // tamper-evident — and compositionally bound into the database/output names.
  // drivers and member production consume the same identity; nothing re-mints.
  if (!args['run-id'] || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(args['run-id'])) die('init requires --run-id <lowercase uuid> — the single execution identity minted once per binding attempt');
  if (fs.existsSync(args.file)) die(`journal '${args.file}' already exists — freeze journals are single-run artifacts; a new run gets a new journal, never an overwrite`);
  writeAtomic(args.file, {
    schema: 'freeze-execution-journal/2',
    pin: args.pin,
    dbName: args.db,
    runUuid: args['run-id'],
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
  // FM-V2: prototype-pollution guard — dotted keys walk object graphs downstream;
  // these segments can never be legitimate evidence facts.
  const FORBIDDEN_SEGMENTS = ['__proto__', 'constructor', 'prototype'];
  if (key.split('.').some((seg) => FORBIDDEN_SEGMENTS.includes(seg))) {
    die(`key '${key}' carries a prototype-pollution segment — refused unconditionally`);
  }
  const state = currentState(journal);
  if (key in state) die(`key '${key}' already recorded — journal facts are immutable; a contradicting fact means the run is void, not editable`);
  const entries = journal.entries || [];
  const prevEntryHash = entries.length ? entries[entries.length - 1].entryHash : genesisHash(journal);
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
  // certification-shaping keys are witness-only — operator entry is never accepted.
  // FM-V1: the scans.* namespace is certification-shaping in its entirety — scan
  // results feed validator gates (result/v1ImportCount/forbiddenLiteralCount) and
  // operator self-certification of them is a certification-forgery channel.
  const CERTIFICATION_KEYS = ['checkoutCleanAtStart', 'freshDisposable', 'priorLifecycle', 'appEnv', 'dbAbsentAtInit', 'dbPresentAfterProvisioning'];
  if (CERTIFICATION_KEYS.includes(args.key) || args.key === 'scans' || args.key.startsWith('scans.')) {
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
  if (!kind) die('witness requires --kind <checkout-clean|db-absent|db-present|server-app-env|harness-scan|autocrlf-input|harness-contract|driver-complete|emitter-used>');
  const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../../..');
  if (kind === 'checkout-clean') {
    const gitExe = explicitGitExe();
    const menv = gitMeasurementEnv();
    const repoIdentity = verifyRepoIdentity(gitExe, REPO);
    // measurement-critical behavior explicit on the command line — never config-dependent
    const r = spawnSync(gitExe.path, ['-C', REPO, 'status', '--porcelain', '--untracked-files=all'], { encoding: 'utf8', timeout: 30000, env: menv });
    if (r.status !== 0) die(`git status failed: ${(r.stderr || '').slice(0, 150)}`);
    const dirty = (r.stdout || '').split('\n').filter(Boolean);
    const head = spawnSync(gitExe.path, ['-C', REPO, 'rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 30000, env: menv });
    const headSha = (head.stdout || '').trim();
    // WIT-R3: cleanliness is certified AT THE PIN CHECKOUT — a witness whose HEAD
    // differs from the journal pin witnesses false, never merely records the mismatch.
    const headBindsToPin = headSha === journal.pin;
    // WIT-F2/F3: status-clean is not exact-worktree clean — pin ignore rules hide
    // residue, and Next production startup statically dotenv-loads the project root.
    // the exact loadable set for production mode (.env, .env.local, .env.production,
    // .env.production.local) must be ABSENT — these files reintroduce controlled
    // credentials behind the launcher's spawn-env construction. measured by direct
    // filesystem enumeration (stronger than git semantics — no ignore-rule dependence).
    const DOTENV_LOADABLE = ['.env', '.env.local', '.env.production', '.env.production.local'];
    const dotenvResidue = DOTENV_LOADABLE.filter((f) => fs.existsSync(path.join(REPO, f)));
    // WIT-R4: exact-worktree means zero residue beyond an explicit operational whitelist —
    // ignored files outside the whitelist witness FALSE, not merely inventory. whitelist
    // rationale: node_modules/.next are build-mandatory operational residue; scratch is
    // the canonical operator-output location. the whitelist itself is recorded evidence,
    // operator-overridable only by explicit visible parameter, never by ambient state.
    const RESIDUE_WHITELIST = (args['residue-whitelist'] ? args['residue-whitelist'].split(',') : ['node_modules/', '.next/', 'scratch/']).map((p) => p.replace(/\\/g, '/').replace(/\/*$/, '') + '/');
    // git ls-files emits posix-separator paths on every platform — compare in that form
    const whitelisted = (rel) => RESIDUE_WHITELIST.some((w) => rel === w.replace(/\/$/, '') || rel.startsWith(w));
    const ignoredEnum = spawnSync(gitExe.path, ['-C', REPO, 'ls-files', '--others', '--ignored', '--exclude-standard'], { encoding: 'utf8', timeout: 30000, env: menv });
    const ignoredFiles = (ignoredEnum.stdout || '').split('\n').filter(Boolean);
    const nonWhitelistedResidue = ignoredFiles.filter((f) => !whitelisted(f));
    const clean = dirty.length === 0 && dotenvResidue.length === 0 && headBindsToPin && nonWhitelistedResidue.length === 0;
    appendEntry('checkoutCleanAtStart', clean, {
      type: 'machine',
      kind,
      command: 'git status --porcelain --untracked-files=all (explicit measurement env) + exact dotenv-loadable absence enumeration + pin-bound HEAD + whitelist-bounded residue',
      observed: {
        dirtyFileCount: dirty.length, headSha, dirtyFiles: dirty.slice(0, 20),
        headBindsToPin, journalPin: journal.pin,
        dotenvLoadableResidue: dotenvResidue,
        ignoredResidueInventoryCount: ignoredFiles.length,
        nonWhitelistedResidueCount: nonWhitelistedResidue.length, nonWhitelistedResidue: nonWhitelistedResidue.slice(0, 50),
        residueWhitelist: RESIDUE_WHITELIST,
        repoIdentity,
        measurementEnvironment: menv,
        gitExecutable: gitExe
      }
    });
  } else if (kind === 'db-absent' || kind === 'db-present') {
    const psql = args.psql || process.env.UAT_PSQL_BIN;
    if (!psql) die('db witnesses require --psql or UAT_PSQL_BIN — executable location is explicit, never defaulted');
    const dbName = journal.dbName;
    const r = spawnSync(psql, ['-U', 'postgres', '-h', 'localhost', '-d', 'postgres', '-At', '-c', `select count(*) from pg_database where datname='${dbName.replace(/'/g, '')}'`], {
      encoding: 'utf8',
      env: minimalChildEnv({ PGPASSWORD: process.env.PGPASSWORD || '' }),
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
  } else if (kind === 'harness-scan') {
    // FM-V1: scan results are machine-produced, never operator-reported. the
    // witness RUNS the canon harness scanner itself, parses per-check finding
    // counts from its output, writes the structured evidence artifact, and
    // records the scalar gates + hash-bound artifact ref as witnessed entries.
    if (!args.out) die('harness-scan witness requires --out <artifact-path> — the scan evidence artifact location');
    const repoRoot = path.resolve(HARNESS_DIR, '../../../..');
    // invoke tsx through its node entrypoint directly — the npx/.bin shims are
    // platform shell wrappers that spawnSync cannot exec without a shell, and a
    // silently-failed scan must never read as a scan result.
    const tsxCli = path.join(repoRoot, 'node_modules', 'tsx', 'dist', 'cli.mjs');
    if (!fs.existsSync(tsxCli)) die(`tsx cli not resolvable at ${tsxCli} — canon scanner cannot execute`);
    const scan = spawnSync(process.execPath, [tsxCli, 'scripts/uat-harness-scan.ts'], {
      cwd: repoRoot, encoding: 'utf8', timeout: 300000,
      env: minimalChildEnv()
    });
    if (scan.error) die(`harness scanner spawn failed: ${scan.error.message} — a scan that never ran is not evidence`);
    const scanOutput = `${scan.stdout || ''}
${scan.stderr || ''}`;
    const passed = scan.status === 0;
    // per-check finding counts parsed from scanner output lines '<UH-xxx> <file>: <detail>'
    const countFindings = (checkId) => (scanOutput.match(new RegExp(`${checkId} `, 'g')) || []).length;
    const v1ImportCount = countFindings('UH-001');
    const forbiddenLiteralCount = countFindings('UH-005');
    const checksRunMatch = scanOutput.match(/checks ran \(([^)]+)\)/) || scanOutput.match(/across checks ([^:)]+)/);
    const artifact = {
      schema: 'uat-harness-scan-evidence/1',
      generatedAt: new Date().toISOString(),
      scannerCommand: 'node node_modules/tsx/dist/cli.mjs scripts/uat-harness-scan.ts',
      scannerExitCode: scan.status,
      result: passed ? 'pass' : 'fail',
      v1ImportCount,
      forbiddenLiteralCount,
      checksRun: checksRunMatch ? checksRunMatch[1].split(',').map((x) => x.trim()) : [],
      verbatimOutputBounded: scanOutput.slice(-50000),
      syntheticDevelopmentEvidenceOnly: true
    };
    // atomic artifact write — never a truncated scan artifact presenting as complete
    const tmpOut = `${args.out}.tmp-${crypto.randomUUID()}`;
    fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
    fs.writeFileSync(tmpOut, JSON.stringify(artifact, null, 1));
    fs.renameSync(tmpOut, args.out);
    const artifactSha = sha256(fs.readFileSync(args.out));
    const witnessMeta = {
      type: 'machine',
      kind,
      command: artifact.scannerCommand,
      observed: { exitCode: scan.status, v1ImportCount, forbiddenLiteralCount, artifactSha256: artifactSha }
    };
    appendEntry('scans.result', artifact.result, witnessMeta);
    appendEntry('scans.v1ImportCount', v1ImportCount, witnessMeta);
    appendEntry('scans.forbiddenLiteralCount', forbiddenLiteralCount, witnessMeta);
    appendEntry('scans.harnessScanRef', { path: path.basename(args.out), sha256: artifactSha, byteLength: fs.statSync(args.out).size, contentType: 'application/json' }, witnessMeta);
    if (!passed) console.error('WARNING: harness scanner reported FAIL — witness recorded honestly; validator fails closed downstream');
  } else if (kind === 'server-app-env') {
    // SAE-1: this witness is bound to the SERVER measurement chain, never the shell.
    // the launcher constructs the server environment key-by-key as the server's parent
    // and records the non-secret APP_ENV value in its attestation; this witness reads
    // that constructor measurement, verifying pin continuity with the journal. the old
    // shell-env capture measured procedural state — a server need not even exist.
    const launcherPath = args['launcher-attestation'];
    if (!launcherPath) die('server-app-env requires --launcher-attestation <path> — the witness binds the launcher construction record, never the shell environment (SAE-1)');
    if (!fs.existsSync(launcherPath)) die(`launcher attestation '${launcherPath}' does not exist — no server measurement chain to bind`);
    let launcherArtifact;
    try { launcherArtifact = JSON.parse(fs.readFileSync(launcherPath, 'utf8')); } catch (e) { die(`launcher attestation unparseable: ${e.message}`); }
    if (launcherArtifact.artifactType !== 'server-launcher-attestation') die(`artifact '${launcherPath}' is not a server-launcher attestation — wrong-class source refused`);
    if (launcherArtifact.commitSha !== journal.pin) die(`launcher artifact commit ${launcherArtifact.commitSha} != journal pin ${journal.pin} — the witness binds exact-pin server measurement only`);
    const nsp = launcherArtifact.spawnEnvironmentEvidence && launcherArtifact.spawnEnvironmentEvidence.nonSecretOperationalParameters;
    if (!nsp || !Object.prototype.hasOwnProperty.call(nsp, 'APP_ENV')) die('launcher artifact carries no non-secret APP_ENV record — the measurement chain is incomplete, witness refuses rather than falling back to shell state');
    const observed = nsp.APP_ENV === null ? 'absent-from-spawn-env' : nsp.APP_ENV;
    appendEntry('serverAppEnv', observed, {
      type: 'machine',
      kind,
      command: 'launcher-attestation constructor measurement, pin-bound',
      observed: {
        APP_ENV: observed,
        source: 'launcher spawnEnvironmentEvidence.nonSecretOperationalParameters — constructed by the server parent, never the operator shell',
        launcherArtifactSha256: crypto.createHash('sha256').update(fs.readFileSync(launcherPath)).digest('hex'),
        launcherCommitSha: launcherArtifact.commitSha
      }
    });
  } else if (kind === 'autocrlf-input') {
    // pin-restriction compliance: Windows-host binding evidence requires verified
    // autocrlf=input, machine-witnessed in the execution record — never narrative.
    // two machine measurements: the effective config value, and a CR-byte scan of
    // every tracked text file in the checkout (config is necessary but not
    // sufficient — a tree checked out under a different config keeps its CRLF).
    const gitExe = explicitGitExe();
    const menv = gitMeasurementEnv();
    const repoIdentity = verifyRepoIdentity(gitExe, REPO);
    // --local scope explicit: the witness measures how THIS checkout was configured,
    // never host-global leakage; combined with the scrubbed measurement environment
    // effective == local by construction. GIT_CONFIG_* fabrication impossible (WIT-R1b).
    const cfg = spawnSync(gitExe.path, ['-C', REPO, 'config', '--local', 'core.autocrlf'], { encoding: 'utf8', timeout: 30000, env: menv });
    if (cfg.status !== 0 && cfg.status !== 1) die(`git config read failed: ${(cfg.stderr || '').slice(0, 150)}`);
    const configValue = (cfg.stdout || '').trim() || 'unset';
    const ls = spawnSync(gitExe.path, ['-C', REPO, 'ls-files'], { encoding: 'utf8', timeout: 60000, env: menv });
    if (ls.status !== 0) die(`git ls-files failed: ${(ls.stderr || '').slice(0, 150)}`);
    const tracked = (ls.stdout || '').split('\n').filter(Boolean);
    const crFiles = [];
    let scannedFiles = 0;
    let binarySkipped = 0;
    for (const rel of tracked) {
      const abs = path.join(REPO, rel);
      let buf;
      try { buf = fs.readFileSync(abs); } catch { continue; }
      if (buf.includes(0)) { binarySkipped++; continue; } // binary heuristic — CR bytes occur naturally
      scannedFiles++;
      if (buf.includes(13)) crFiles.push(rel);
      if (crFiles.length > 20) break;
    }
    // Linux pivot: core.autocrlf=input is a Windows-host requirement; on posix the
    // structural-absence fact is certified by the CR scan alone, config value recorded
    // as evidence either way.
    const configOk = process.platform === 'win32' ? configValue === 'input' : true;
    const pass = configOk && crFiles.length === 0;
    appendEntry('autocrlfInputVerified', pass, {
      type: 'machine',
      kind,
      command: 'git config core.autocrlf + tracked-file CR-byte scan',
      observed: { configValue, configScope: 'local-explicit', platform: process.platform, trackedFileCount: tracked.length, scannedTextFiles: scannedFiles, binarySkipped, crContaminatedFiles: crFiles.slice(0, 20), repoIdentity, measurementEnvironment: menv, gitExecutable: gitExe }
    });
    if (!pass) console.error('WARNING: autocrlf verification FAILED — witness recorded honestly; pin restriction makes this evidence non-certifying');
  } else if (kind === 'harness-contract') {
    // pre-execution harness pinning: machine-hash every harness file and classify
    // provenance against the pin tree. the contract recorded here is re-verified
    // fail-closed at member production — mid-run mutation or introduction of any
    // harness file voids the run instead of passing silently.
    const gitExeHc = explicitGitExe();
    const menvHc = gitMeasurementEnv();
    const repoIdentityHc = verifyRepoIdentity(gitExeHc, REPO);
    const harnessDir = path.join(REPO, 'lane-evidence/atlas/uat-execution/harness');
    const files = {};
    for (const f of fs.readdirSync(harnessDir).filter((x) => x.endsWith('.mjs') || x.endsWith('.sh')).sort()) {
      const rel = `lane-evidence/atlas/uat-execution/harness/${f}`;
      const workingHash = sha256(fs.readFileSync(path.join(harnessDir, f)));
      const blob = spawnSync(gitExeHc.path, ['-C', REPO, 'show', `${journal.pin}:${rel}`], { encoding: 'buffer', timeout: 30000, maxBuffer: 16 * 1024 * 1024, env: menvHc });
      let provenance;
      if (blob.status === 0) {
        const blobHash = sha256(Buffer.isBuffer(blob.stdout) ? blob.stdout : Buffer.from(blob.stdout || ''));
        provenance = blobHash === workingHash ? 'pin-tree-exact' : 'divergent-from-pin';
      } else {
        provenance = 'absent-at-pin-canon-supplement';
      }
      files[rel] = { sha256: workingHash, provenance };
    }
    const divergent = Object.entries(files).filter(([, v]) => v.provenance !== 'pin-tree-exact').map(([k]) => k);
    appendEntry('harnessContract', { fileCount: Object.keys(files).length, files, divergentFromPin: divergent, gitExecutable: gitExeHc, repoIdentity: repoIdentityHc }, {
      type: 'machine',
      kind,
      command: 'sha256 of every harness file + git show <pin>:<path> provenance classification',
      observed: { fileCount: Object.keys(files).length, divergentCount: divergent.length }
    });
  } else if (kind === 'driver-complete') {
    // driver completion is a certification fact and machine-witnessed: the driver
    // file and output artifact are hashed at witness time; the exit code is
    // runner-reported inside the harness trust boundary (the harness is itself
    // pinned by the harness contract). member production derives the contributing
    // driver list exclusively from these entries — never operator-entered lists.
    if (!args.driver) die('driver-complete requires --driver <harness-relative driver filename>');
    if (!args.role) die('driver-complete requires --role <descriptive role>');
    if (args['exit-code'] === undefined) die('driver-complete requires --exit-code <n>');
    const driverRel = `lane-evidence/atlas/uat-execution/harness/${path.basename(args.driver)}`;
    const driverAbs = path.join(REPO, driverRel);
    if (!fs.existsSync(driverAbs)) die(`driver '${driverRel}' not present in checkout`);
    const driverHash = sha256(fs.readFileSync(driverAbs));
    const exitCode = Number(args['exit-code']);
    if (!Number.isInteger(exitCode)) die('exit-code must be an integer');
    const key = `driver.${path.basename(args.driver, '.mjs').replace(/-/g, '_')}.completed`;
    appendEntry(key, exitCode === 0, {
      type: 'machine',
      kind,
      command: 'driver file + completion machine witness',
      observed: { driver: driverRel, driverSha256: driverHash, role: args.role, exitCode }
    });
  } else if (kind === 'emitter-used') {
    // emission machinery pinning: which emitters produced this run's evidence,
    // machine-hashed at use time. member production derives the emitters list
    // exclusively from these entries.
    if (!args.emitter) die('emitter-used requires --emitter <harness-relative emitter filename>');
    const emitterRel = `lane-evidence/atlas/uat-execution/harness/${path.basename(args.emitter)}`;
    const emitterAbs = path.join(REPO, emitterRel);
    if (!fs.existsSync(emitterAbs)) die(`emitter '${emitterRel}' not present in checkout`);
    const emitterHash = sha256(fs.readFileSync(emitterAbs));
    const key = `emitter.${path.basename(args.emitter, '.mjs').replace(/-/g, '_')}.used`;
    appendEntry(key, true, {
      type: 'machine',
      kind,
      command: 'emitter file machine witness at use time',
      observed: { emitter: emitterRel, emitterSha256: emitterHash }
    });
  } else {
    die(`unknown witness kind '${kind}'`);
  }
  process.exit(0);
}
