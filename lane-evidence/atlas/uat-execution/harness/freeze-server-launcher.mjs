#!/usr/bin/env node
// freeze-server-launcher.mjs — harness-mediated binding-server lifecycle (EA-A1/A2/A5
// repair architecture). the launcher is the binding server's PARENT process: the
// server's environment is constructed here key-by-key, so controlled-credential
// absence is direct construction evidence for THE binding server itself — never
// transplanted from an ephemeral probe server, never shell-witnessed after the fact.
//
// what this machine-proves and records in server-launcher-attestation.json:
//   1. negative startup probes EXECUTED same-run: the pin-tree product probe
//      (scripts/check-request-server-env.ts) is executed live and its per-probe
//      results transcribed — real execution evidence, not a hash of a probe script
//      (EA-A1). probes use their own ephemeral ports; the binding server is unaffected.
//   2. spawn-env construction evidence: controlled keys are absent from the binding
//      server's environment BY CONSTRUCTION, machine-verified post-construction,
//      recorded per-key (EA-A2). operator-controlled env additions are explicit
//      (--set-env) and machine-verified to exclude controlled keys.
//   3. process identity binding: pid, host, port, spawn time, and exact command line
//      are machine-recorded at spawn — the launcher knows them because it spawned
//      the process; no process-table ambiguity (EA-A5).
//
// usage:
//   node freeze-server-launcher.mjs --pin <40hex> --port <n> --out <attestation.json> \
//     --server-log <path> [--set-env KEY=VALUE ...] [--git <absolute git executable>]
//
// the server is spawned detached and survives launcher exit. synthetic development
// evidence tooling only — authorizes nothing.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function die(msg) { console.error(`freeze-server-launcher fails closed: ${msg}`); process.exit(2); }
const CONTROLLED_KEYS = ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL'];
function parseArgs(argv) {
  const args = { _: [], setEnv: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--set-env') { args.setEnv.push(argv[i + 1]); i += 1; continue; }
    if (argv[i].startsWith('--')) { args[argv[i].slice(2)] = argv[i + 1]; i += 1; }
    else args._.push(argv[i]);
  }
  return args;
}
const args = parseArgs(process.argv.slice(2));
for (const key of ['pin', 'port', 'out', 'server-log']) {
  if (!args[key]) die(`--${key} is required`);
}
if (!/^[0-9a-f]{40}$/.test(args.pin)) die('--pin must be full 40-hex');
const port = Number(args.port);
if (!Number.isInteger(port) || port < 1024 || port > 65535) die('--port must be an integer in 1024..65535');
if (fs.existsSync(args.out)) die(`output '${args.out}' already exists — launcher attestations are single-run artifacts, never overwritten`);

// argument validation is fail-fast BEFORE any expensive work: malformed or
// controlled --set-env keys must refuse in milliseconds, not after probe execution.
const validatedSetEnv = [];
for (const pair of args.setEnv) {
  const eq = pair.indexOf('=');
  if (eq < 1) die(`--set-env '${pair}' malformed — expected KEY=VALUE`);
  const key = pair.slice(0, eq);
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) die(`--set-env key '${key}' malformed`);
  if (CONTROLLED_KEYS.includes(key)) die(`--set-env '${key}' is a controlled credential key — controlled keys can never enter the request-server environment, construction refused`);
  // WIT-R5: NODE_ENV chooses the framework dotenv-loadable set. operator-controllable
  // mode makes any fixed gate bypassable (.env.test under NODE_ENV=test reproduces).
  // the launcher constructs production mode deterministically — operator override refused.
  if (key === 'NODE_ENV') die(`--set-env NODE_ENV refused — the framework dotenv mode is launcher-controlled (production) for binding next start; operator-controllable mode reopens the mode-specific loadable set (WIT-R5)`);
  validatedSetEnv.push({ key, value: pair.slice(eq + 1) });
}

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');

// ---------- explicit git executable (EA-A6/SL-G5 — ambient PATH refused unconditionally) ----------
if (!args.git) die('--git <absolute executable> is required — ambient-PATH git is prohibited in binding machinery, no fallback exists');
if (!path.isAbsolute(args.git) && !/^[A-Za-z]:[\/]/.test(args.git)) die('--git must be an absolute executable path');
if (!fs.existsSync(args.git)) die(`--git '${args.git}' does not exist`);
const gitExe = args.git;
const gitProvenance = { path: gitExe, sha256: crypto.createHash('sha256').update(fs.readFileSync(args.git)).digest('hex') };

// WIT-R1/PC-R2: explicit executable is necessary but not sufficient — the measurement
// environment is whitelist-constructed. inherited GIT_DIR would redirect the pin
// measurement to a foreign repository (arman's exact reproduction); inherited
// GIT_CONFIG_* would make semantics mutable. neither exists in this env by construction.
function gitMeasurementEnv() {
  const env = {};
  for (const key of ['PATH', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP', 'TMPDIR']) {
    if (process.env[key]) env[key] = process.env[key];
  }
  env.GIT_CONFIG_NOSYSTEM = '1';
  env.GIT_CONFIG_GLOBAL = '/dev/null';
  env.GIT_CONFIG_SYSTEM = '/dev/null';
  env.LC_ALL = 'C';
  return env;
}
const menv = gitMeasurementEnv();
// repository identity: successful rev-parse output never proves the measurement
// targeted this checkout — resolve the measured git-dir and require it inside REPO.
{
  const gd = spawnSync(gitExe, ['-C', REPO, 'rev-parse', '--absolute-git-dir'], { encoding: 'utf8', timeout: 15000, env: menv });
  if (gd.status !== 0) die(`git-dir resolution failed: ${(gd.stderr || '').slice(0, 150)}`);
  const realGit = fs.realpathSync(gd.stdout.trim());
  const realRepo = fs.realpathSync(REPO);
  const inside = realGit === path.join(realRepo, '.git') || realGit.startsWith(path.join(realRepo, '.git') + path.sep);
  if (!inside) die(`measured git-dir '${realGit}' is not this checkout's repository — repository substitution refused (WIT-R1c)`);
}
const gitr = spawnSync(gitExe, ['-C', REPO, 'rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 15000, env: menv });
if (gitr.status !== 0) die(`git rev-parse HEAD failed: ${(gitr.stderr || '').slice(0, 150)}`);
const commit = gitr.stdout.trim();
if (commit !== args.pin) die(`checkout commit ${commit} != pin ${args.pin} — the launcher spawns exact-pin servers only`);

// ---------- build provenance ----------
let buildId = null;
try { buildId = fs.readFileSync(path.join(REPO, '.next', 'BUILD_ID'), 'utf8').trim(); } catch { die('.next/BUILD_ID unreadable — production build missing; never spawn an unbuilt server'); }

// ---------- phase 1: negative startup probes, executed live same-run ----------
// WIT-F3: spawn-env absence is necessary but NOT sufficient — Next production
// startup statically dotenv-loads the project root AFTER spawn. the exact
// production-mode loadable set must be absent from the worktree root, else a
// hidden dotenv file reintroduces controlled credentials behind the launcher's
// construction. measured before the probes even run — precondition-first: refuse
// fast, never spend evidence-gathering work on a run that is void by construction.
// union across every NODE_ENV mode's loadable set — the launcher constructs production
// mode deterministically, but defense-in-depth enumeration costs nothing and closes even
// a construction-bypass confusion class: .env.test/.env.development residue is exactly
// the developer-residue shape this gate exists for.
const DOTENV_LOADABLE = ['.env', '.env.local', '.env.production', '.env.production.local', '.env.development', '.env.development.local', '.env.test', '.env.test.local'];
function enumerateDotenvResidue() {
  const residue = DOTENV_LOADABLE.filter((f) => fs.existsSync(path.join(REPO, f)));
  const evidence = {};
  for (const f of residue) {
    const st = fs.statSync(path.join(REPO, f));
    evidence[f] = { sizeBytes: st.size, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(REPO, f))).digest('hex') };
  }
  return { residue, evidence, measuredAt: new Date().toISOString() };
}
const precondition = enumerateDotenvResidue();
if (precondition.residue.length > 0) {
  die(`dotenv-loadable residue present in worktree root: ${precondition.residue.join(', ')} — Next startup would load these behind the controlled spawn-env, defeating credential absence by construction (WIT-F3). remove the files and re-run; the launcher never spawns into this state`);
}
// the pin-tree product probe spawns its own throwaway servers with controlled
// credentials present and verifies fail-closed startup — this is real probe
// EXECUTION evidence on the exact-pin build the binding server will run.
console.log('phase 1: executing pin-tree negative startup probes (scripts/check-request-server-env.ts)');
const tsxCli = path.join(REPO, 'node_modules', 'tsx', 'dist', 'cli.mjs');
if (!fs.existsSync(tsxCli)) die('tsx cli not resolvable — pin-tree probe cannot execute');
// probe env: minimal system base, constructed key-by-key conditionally — keys absent
// on this platform are never materialized (undefined-value env semantics are
// platform/version-variable; conditional construction is exact on every host).
const probeEnv = {};
for (const key of ['PATH', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP', 'HOME', 'USER', 'TMPDIR']) {
  if (process.env[key]) probeEnv[key] = process.env[key];
}
const probeRun = spawnSync(process.execPath, [tsxCli, 'scripts/check-request-server-env.ts'], {
  cwd: REPO, encoding: 'utf8', timeout: 180000,
  env: probeEnv
});
if (probeRun.error) die(`negative-probe spawn failed: ${probeRun.error.message} — probes that never ran are not evidence`);
const probeOutput = `${probeRun.stdout || ''}${probeRun.stderr || ''}`;
let probeResults = null;
try {
  const jsonLine = (probeRun.stdout || '').trim();
  const parsed = JSON.parse(jsonLine);
  if (parsed && Array.isArray(parsed.probes)) probeResults = parsed.probes;
} catch { /* transcribed honestly below */ }
const negativeProbes = {
  executedAt: new Date().toISOString(),
  executor: 'scripts/check-request-server-env.ts via node tsx (pin-tree product probe)',
  exitCode: probeRun.status,
  probes: probeResults,
  outputTail: probeOutput.slice(-4000),
  allPassed: probeRun.status === 0 && Array.isArray(probeResults) && (() => {
    const required = [];
    for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) for (const vk of ['nonempty', 'empty']) required.push(`${key}:${vk}`);
    const seen = new Set();
    for (const p of probeResults) {
      const cell = `${p.key}:${p.valueKind}`;
      if (!required.includes(cell) || seen.has(cell)) return false;
      seen.add(cell);
      if (p.sawGuardEvidence !== true || p.sawReadiness !== false || p.leakedSecret !== false) return false;
    }
    return required.every((cell) => seen.has(cell));
  })()
};
if (!negativeProbes.allPassed) {
  console.error('WARNING: negative startup probes did not all pass — recorded honestly; validator fails closed downstream');
}

// ---------- phase 2: construct the binding server's spawn environment ----------
// construction rule: start from an explicit minimal system base, then add operator
// --set-env pairs. controlled keys can never be present because the env is built
// key-by-key — verified post-construction regardless (measurement, not assertion).
const spawnEnv = {};
for (const key of ['PATH', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP', 'HOME', 'USERPROFILE', 'COMSPEC']) {
  if (process.env[key]) spawnEnv[key] = process.env[key];
}
spawnEnv.NEXT_TELEMETRY_DISABLED = '1';
// WIT-R5: production mode by explicit construction — never by absence-default reliance.
// next start would default to production, but constructed determinism is stronger than
// verified absence: the mode is what the launcher says it is, recorded exactly.
spawnEnv.NODE_ENV = 'production';
const parentPresence = {};
for (const key of CONTROLLED_KEYS) parentPresence[key] = Object.prototype.hasOwnProperty.call(process.env, key);
const setEnvRecord = {};
for (const pair of validatedSetEnv) {
  setEnvRecord[pair.key] = pair.value;
  spawnEnv[pair.key] = pair.value;
}
const spawnPresence = {};
for (const key of CONTROLLED_KEYS) spawnPresence[key] = Object.prototype.hasOwnProperty.call(spawnEnv, key);
const controlledAbsenceProof = CONTROLLED_KEYS.every((key) => spawnPresence[key] === false);



// ---------- phase 3: spawn the binding server, machine-recording identity ----------
console.log(`phase 3: spawning binding server on 127.0.0.1:${port}`);
const nextBin = path.join(REPO, 'node_modules', 'next', 'dist', 'bin', 'next');
if (!fs.existsSync(nextBin)) die('next binary not resolvable — build incomplete');
fs.mkdirSync(path.dirname(path.resolve(args['server-log'])), { recursive: true });
const logFd = fs.openSync(args['server-log'], 'a');
// WIT-R2: the early precondition cannot cover the probe-phase window — residue can
// appear after it and before next start reads dotenv. re-enumerate IMMEDIATELY before
// spawn; the artifact records this measurement's actual timestamp, never a false
// at-spawn claim. the residual sub-second window between measurement and exec is
// inherent to any pre-measurement and is honestly bounded in the artifact semantics.
const preSpawn = enumerateDotenvResidue();
if (preSpawn.residue.length > 0) {
  die(`dotenv-loadable residue appeared before spawn: ${preSpawn.residue.join(', ')} — mutation during the probe window voids the run; the launcher never spawns into this state (WIT-R2)`);
}
const child = spawn(process.execPath, [nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
  cwd: REPO, env: spawnEnv, detached: true, stdio: ['ignore', logFd, logFd]
});
if (!child.pid) die('server spawn returned no pid — spawn failure is never evidence');
const spawnedAt = new Date().toISOString();
const pid = child.pid;
child.unref();
fs.closeSync(logFd);

// readiness wait — the server must genuinely serve before the attestation certifies it live
async function waitReady() {
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/login`, { redirect: 'manual' });
      return res.status;
    } catch { /* not yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  return 0;
}
const readinessStatus = await waitReady();

// ---------- attestation artifact, atomic single-write ----------
const artifact = {
  artifactType: 'server-launcher-attestation',
  schemaVersion: 1,
  syntheticDevelopmentEvidenceOnly: true,
  productionAuthorization: false,
  generatedAt: new Date().toISOString(),
  commitSha: commit,
  server: {
    pid,
    host: '127.0.0.1',
    port,
    baseUrl: `http://127.0.0.1:${port}`,
    spawnedAt,
    commandLine: [process.execPath, nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)].join(' '),
    readinessStatusAtLaunch: readinessStatus,
    buildId,
    serverLogPath: path.basename(args['server-log'])
  },
  spawnEnvironmentEvidence: {
    constructionMethod: 'key-by-key explicit construction in launcher — never inherited wholesale',
    controlledKeysPresentInParentEnv: parentPresence,
    controlledKeysPresentInSpawnEnv: spawnPresence,
    controlledAbsenceByConstruction: controlledAbsenceProof,
    operatorSetEnvKeys: Object.keys(setEnvRecord).sort(),
    operatorSetEnvValuesRedacted: true,
    // SAE-1: APP_ENV is a non-secret operational parameter, explicitly allowlisted —
    // the certification canary chain derives appEnvProduction from this value, so it
    // must be reconstructible downstream. recording the exact constructor-measured
    // value binds the journal witness to the server measurement chain instead of the
    // operator shell. absence is recorded as null honestly (never 'unset' conflation).
    nonSecretOperationalParameters: {
      APP_ENV: Object.prototype.hasOwnProperty.call(spawnEnv, 'APP_ENV') ? spawnEnv.APP_ENV : null,
      allowlistRationale: 'APP_ENV only — certification-relevant operational mode, not a credential; no other operator values recorded'
    },
    note: 'controlled credential absence is construction-direct evidence for THIS server process — the launcher is its parent and built its environment'
  },
  negativeStartupProbes: negativeProbes,
  dotenvLoadableAbsenceVerified: {
    checkedSet: DOTENV_LOADABLE,
    preconditionMeasurement: { measuredAt: precondition.measuredAt, residueFound: precondition.residue, residueEvidence: precondition.evidence },
    immediatePreSpawnMeasurement: { measuredAt: preSpawn.measuredAt, residueFound: preSpawn.residue, residueEvidence: preSpawn.evidence },
    absentAtImmediatePreSpawnMeasurement: preSpawn.residue.length === 0,
    semantics: 'absence measured at the recorded pre-spawn timestamp — never an at-spawn or at-startup claim. the residual window between measurement and execve is inherent to pre-measurement; the benign-accident class (pre-existing residue) is fully closed because residue cannot appear within that window without operator action',
    mechanism: 'Next production startup statically dotenv-loads the project root after spawn — absence of the exact loadable set closes the framework-level reintroduction path that spawn-env construction alone cannot cover (WIT-F3)'
  },
  toolProvenance: { git: gitProvenance, node: process.execPath, nodeVersion: process.version }
};
fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
const tmp = `${args.out}.tmp-${crypto.randomUUID()}`;
fs.writeFileSync(tmp, JSON.stringify(artifact, null, 1));
// atomic no-replace publication: hard-link creation fails atomically when the
// destination exists (EEXIST) on both NTFS and posix — no precheck race window (SL-G7).
try {
  fs.linkSync(tmp, args.out);
} catch (e) {
  fs.rmSync(tmp, { force: true });
  if (e.code === 'EEXIST' || e.code === 'EPERM') die(`output '${args.out}' exists at publication — atomic no-overwrite refused`);
  die(`atomic publication failed: ${e.message}`);
}
fs.rmSync(tmp, { force: true });
console.log(`binding server live: pid ${pid} port ${port} readiness ${readinessStatus}; launcher attestation at ${args.out}`);
console.log(`controlled absence by construction: ${controlledAbsenceProof}; negative probes all passed: ${negativeProbes.allPassed}`);
