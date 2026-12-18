#!/usr/bin/env node
// emit-environment-attestation.mjs — machine emitter for environment-attestation.json
// in the contract shape the R24 assembler/validator consume (baseUrl/nodeVersion/
// platform/buildId/serverStartedAt/readinessStatus/controlledCredentialsPresent/
// negativeStartupProbesPassed).
//
// THREAT MODEL (angel terminal analysis 2026-12-18, adopted as machinery contract):
// the emitter, server, process table, socket inspection, and probes all execute on
// the same operator-controlled host. a sufficiently motivated operator can fabricate
// ANY local attestation — no process-shape enumeration closes this, because the
// adversary would control the measurement layer itself. this emitter therefore
// certifies exactly two things and no more:
//   1. ACCIDENT-PROOFING: benign environment confusion (stale artifacts, wrong-pin
//      checkouts, mixed identity, wrapper-shell process shapes, pid reuse,
//      provenance substitution) cannot silently corrupt binding evidence;
//   2. DILIGENCE EVIDENCE: the operator demonstrably executed the correct procedure.
// malice-proofing is supplied by a different layer entirely — the fleet's
// independent-corroboration layer, where lanes re-execute verification against the
// produced artifacts. the identity invariant is a whitelist construction: the socket-
// OWNING process is the single machine-truth anchor the OS provides; everything
// attested is measured off that anchor or fails closed.
//
// v5 — arman round-3 closure: symmetric creation/spawn consistency (V4-F1),
//   single-pinned-toolchain provenance doctrine (V4-F2), real green positive control
//   + honest wording (V4-F3). v4 — exact pid equality, family relaxation deleted
//   (V3-F1), mandatory measured git provenance (V3-F2), strict probe ordering (V3-F3).
// v3 — arman second-lane SL-G1..G9 closure on top of the v2 launcher architecture:
//   SL-G1  server identity is bound by SOCKET OWNERSHIP: the launcher-recorded pid
//          must exactly own the loopback listener socket on the
//          exact recorded host/port — command-line token matching alone is identity
//          laundering surface (arman decoy reproduction)
//   SL-G2  negative-probe evidence is validated non-vacuously: exit 0 plus exactly
//          the required 2x2 key/value-kind matrix, guard evidence true, readiness
//          false, leak false per probe, no duplicates, consistency with allPassed
//   SL-G3  .next/BUILD_ID is re-read live and must exactly equal the launcher-recorded
//          buildId; timestamp ordering is machine-validated (probes before spawn,
//          spawn before emission) with a bounded freshness window
//   SL-G4  controlled absence is recomputed from the per-key map and must be
//          consistent with the artifact's assertion
//   SL-G5  launcher artifacts produced through ambient-PATH git are refused
//          unconditionally — explicit-executable doctrine is end-to-end
//   SL-G6  process/socket inspection executables are explicit (--powershell / posix
//          ss|lsof explicit paths), sha256-pinned, recorded in toolProvenance
//   SL-G7  publication is true atomic never-overwrite: staging write + hard-link
//          publication (atomic no-replace on both NTFS and posix), never precheck+rename
//   SL-G9  freshness: emission within --max-age-minutes of probe execution and spawn
//          (default 240); stale launcher artifacts are structurally reusable otherwise
//
// v2 lineage (arman EA-A1..A6 closure) retained: strict source validation, exact-pin
// enforcement, launcher-bound baseUrl, negative probes from same-run execution.
//
// Synthetic development evidence tooling only — authorizes nothing.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function die(msg) { console.error(`emit-environment-attestation fails closed: ${msg}`); process.exit(2); }
function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) { args[argv[i].slice(2)] = argv[i + 1]; i += 1; }
    else args._.push(argv[i]);
  }
  return args;
}
const args = parseArgs(process.argv.slice(2));
for (const key of ['pin', 'launcher-attestation', 'out', 'git']) {
  if (!args[key]) die(`--${key} is required`);
}
if (!/^[0-9a-f]{40}$/.test(args.pin)) die('--pin must be full 40-hex');
function explicitExe(value, label) {
  if (!path.isAbsolute(value) && !/^[A-Za-z]:[\\/]/.test(value)) die(`--${label} must be an absolute executable path — ambient PATH executables are prohibited in binding machinery (SL-G6/EA-A6)`);
  if (!fs.existsSync(value)) die(`--${label} '${value}' does not exist`);
  return { path: value, sha256: crypto.createHash('sha256').update(fs.readFileSync(value)).digest('hex') };
}
const gitProvenance = explicitExe(args.git, 'git');
// process/socket inspection executable: explicit on every platform. windows uses
// powershell for both process and socket queries; posix uses ss (or lsof).
const psProvenance = process.platform === 'win32'
  ? explicitExe(args.powershell || '', 'powershell')
  : explicitExe(args.ss || '', 'ss');
if (!args.powershell && process.platform === 'win32') die('--powershell is required on this platform — explicit inspection executable');
if (!args.ss && process.platform !== 'win32') die('--ss is required on this platform — explicit inspection executable');
// PX-F2: clock-tick units are MEASURED, never assumed. proc_pid_stat(5) licenses
// dividing field 22 by sysconf(_SC_CLK_TCK) — not by a hardcoded constant. the
// measurement executes through an explicit sha256-pinned getconf with the same
// provenance discipline as git/ss, recorded in toolProvenance.
let clkTck = null;
let getconfProvenance = null;
if (process.platform !== 'win32') {
  if (!args.getconf) die('--getconf is required on this platform — clock-tick units are measured, never assumed (PX-F2)');
  getconfProvenance = explicitExe(args.getconf, 'getconf');
  const gr = spawnSync(args.getconf, ['CLK_TCK'], { encoding: 'utf8', timeout: 10000, env: measurementEnv() });
  clkTck = Number((gr.stdout || '').trim());
  if (gr.status !== 0 || !Number.isInteger(clkTck) || clkTck <= 0 || clkTck > 100000) die(`getconf CLK_TCK measurement failed or implausible ('${(gr.stdout || '').trim()}') — creation-time units unmeasurable, fail closed`);
}
const maxAgeMinutes = Number(args['max-age-minutes'] || 240);
if (!Number.isFinite(maxAgeMinutes) || maxAgeMinutes <= 0 || maxAgeMinutes > 1440) die('--max-age-minutes must be in (0, 1440]');
if (fs.existsSync(args.out)) die(`output '${args.out}' already exists — attestation emission never overwrites evidence`);

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');

// ---------- exact-pin verification with the explicit git ----------
// PC-R2/WIT-R1: explicit executable identity is necessary but not sufficient — every
// measurement tool runs under a whitelist-constructed environment. inherited GIT_DIR
// redirects repository measurement; GIT_CONFIG_* mutates git semantics; LD_*/locale
// variables mutate tool loading and output formats on posix. none exist here by
// construction.
function measurementEnv() {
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
const MEASUREMENT_ENV = measurementEnv();
// repository identity: successful output never proves the measurement targeted this
// checkout — resolve the measured git-dir, require it inside REPO (WIT-R1c).
{
  const gd = spawnSync(args.git, ['-C', REPO, 'rev-parse', '--absolute-git-dir'], { encoding: 'utf8', timeout: 15000, env: MEASUREMENT_ENV });
  if (gd.status !== 0) die(`git-dir resolution failed: ${(gd.stderr || '').slice(0, 150)}`);
  let realGit, realRepo;
  try { realGit = fs.realpathSync(gd.stdout.trim()); realRepo = fs.realpathSync(REPO); } catch (e) { die(`repository identity resolution failed: ${e.message}`); }
  const inside = realGit === path.join(realRepo, '.git') || realGit.startsWith(path.join(realRepo, '.git') + path.sep);
  if (!inside) die(`measured git-dir '${realGit}' is not this checkout's repository — repository substitution refused (WIT-R1c)`);
}
const gitr = spawnSync(args.git, ['-C', REPO, 'rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 15000, env: MEASUREMENT_ENV });
if (gitr.status !== 0) die(`git rev-parse HEAD failed: ${(gitr.stderr || '').slice(0, 150)}`);
const commit = gitr.stdout.trim();
if (commit !== args.pin) die(`checkout commit ${commit} != pin ${args.pin} — attestation is exact-pin evidence only`);

// ---------- live build identity (SL-G3 — measured, never transcribed) ----------
let liveBuildId = null;
try { liveBuildId = fs.readFileSync(path.join(REPO, '.next', 'BUILD_ID'), 'utf8').trim(); } catch { die('.next/BUILD_ID unreadable in emitting checkout — build identity unmeasurable'); }

// ---------- source artifact validation ----------
if (!fs.existsSync(args['launcher-attestation'])) die('launcher attestation artifact missing — the binding server must be spawned through freeze-server-launcher.mjs');
const launcherRaw = fs.readFileSync(args['launcher-attestation'], 'utf8');
const launcherSha256 = crypto.createHash('sha256').update(launcherRaw).digest('hex');
let launcher;
try { launcher = JSON.parse(launcherRaw); } catch { die('launcher attestation does not parse — unverifiable source never certifies'); }
if (launcher.artifactType !== 'server-launcher-attestation') die(`source artifactType '${launcher.artifactType}' is not server-launcher-attestation — forged or wrong-class source refused`);
if (launcher.schemaVersion !== 1) die(`launcher attestation schemaVersion ${launcher.schemaVersion} unsupported`);
if (launcher.commitSha !== args.pin) die(`launcher attestation commitSha ${launcher.commitSha || 'missing'} != pin — the server it describes was not launched at the exact pin`);
// SL-G5/V3-F2: launcher git provenance is MANDATORY and fully validated — absence,
// ambient fallback, non-absolute paths, and malformed hashes all refuse. the
// launcher's pin-establishment chain must be auditable end-to-end.
if (!launcher.toolProvenance || typeof launcher.toolProvenance !== 'object') die('launcher artifact carries no toolProvenance — the pin-establishment chain is unauditable, refused unconditionally (V3-F2)');
const gitProv = launcher.toolProvenance.git;
if (!gitProv || typeof gitProv !== 'object') die('launcher toolProvenance.git missing — provenance incomplete (V3-F2)');
if (gitProv.ambientPathFallback === true) die('launcher artifact was produced through ambient-PATH git — degraded provenance refused unconditionally (SL-G5)');
if (typeof gitProv.path !== 'string' || (!path.isAbsolute(gitProv.path) && !/^[A-Za-z]:[\\/]/.test(gitProv.path))) die('launcher git provenance path missing or non-absolute — ambient-resolution shapes refused (V3-F2)');
if (typeof gitProv.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(gitProv.sha256)) die('launcher git provenance sha256 missing or malformed — executable identity unverifiable (V3-F2)');
// V4-F2: single-pinned-toolchain doctrine — the launcher and emitter execute in the
// same binding run on the same host, so there is exactly ONE pinned git executable
// per run. the launcher-recorded path must equal the emitter's explicit --git exactly;
// any deviation is provenance substitution (arman's wrong-executable vector: truthful
// powershell bytes falsely labeled git — measurement alone cannot prove an executable
// is git; identity pinning can). hash equality is then enforced against live bytes.
if (path.resolve(gitProv.path) !== path.resolve(args.git)) {
  die(`launcher-recorded git '${gitProv.path}' is not the run-pinned emitter --git '${args.git}' — single-pinned-toolchain doctrine: one git executable per binding run, deviation is provenance substitution (V4-F2)`);
}
if (!fs.existsSync(gitProv.path)) die(`launcher-recorded git executable '${gitProv.path}' does not exist — unverifiable provenance never certifies (V4-F2)`);
const measuredGitSha = crypto.createHash('sha256').update(fs.readFileSync(gitProv.path)).digest('hex');
if (gitProv.sha256 !== measuredGitSha) die(`launcher-recorded git sha256 does not match the live bytes at '${gitProv.path}' — provenance transcription never substitutes for measurement (V3-F2/V4-F2)`);
if (!launcher.server || typeof launcher.server !== 'object') die('launcher attestation carries no server block');
const srv = launcher.server;
for (const key of ['pid', 'port', 'host', 'baseUrl', 'spawnedAt', 'buildId']) {
  if (srv[key] === undefined || srv[key] === null) die(`launcher server.${key} missing — source artifact incomplete`);
}
if (!Number.isInteger(srv.pid) || srv.pid <= 0) die('launcher server.pid malformed');
if (!Number.isInteger(srv.port)) die('launcher server.port malformed');
// CTO v6 canon: measurements bind exactly one resolved network identity — the exact
// connection tuple (family, address, port). hostnames ('localhost') are refused outright:
// they carry a resolution layer (dual-stack divergence is the V5-F1 accident class), so
// only literal IP forms certify. the launcher constructs 127.0.0.1 always.
if (srv.host !== '127.0.0.1' && srv.host !== '[::1]') die(`launcher host '${srv.host}' is not a literal loopback IP — hostname resolution layers never certify (CTO v6 exact-tuple canon)`);
if (!/^https?:\/\/(127\.0\.0\.1|\[::1\])(:\d+)?$/.test(srv.baseUrl)) die(`launcher baseUrl '${srv.baseUrl}' is not a literal-loopback-IP URL — hostname resolution layers never certify (CTO v6 exact-tuple canon)`);
if (!/^https?:\/\/(127\.0\.0\.1|\[::1\]):(\d+)$/.test(srv.baseUrl) || Number(srv.baseUrl.match(/:(\d+)$/)[1]) !== srv.port) {
  die(`launcher baseUrl '${srv.baseUrl}' does not bind the recorded port ${srv.port} — mixed-identity source refused`);
}
// V5-F1: the baseUrl HOST must exactly equal srv.host — socket ownership is measured
// on srv.host and readiness is fetched from baseUrl; any divergence means the two
// measurements observe different network identities (IPv4 vs IPv6 loopback are
// different sockets, potentially different processes — arman's [::1]-decoy
// reproduction). one network identity per attested server, exact string equality.
{
  const baseUrlHost = (srv.baseUrl.match(/^https?:\/\/(127\.0\.0\.1|\[::1\])/) || [])[1];
  if (baseUrlHost !== srv.host) {
    die(`launcher baseUrl host '${baseUrlHost}' != server host '${srv.host}' — readiness and socket ownership must measure the SAME network identity; split-identity attestation refused (V5-F1)`);
  }
}
if (srv.buildId !== liveBuildId) {
  die(`launcher buildId '${srv.buildId}' != live checkout .next/BUILD_ID '${liveBuildId}' — build identity is measured live, never transcribed (SL-G3)`);
}

// ---------- spawn-environment evidence: recompute, never trust assertion (SL-G4) ----------
if (!launcher.spawnEnvironmentEvidence || typeof launcher.spawnEnvironmentEvidence !== 'object') die('launcher attestation carries no spawnEnvironmentEvidence block');
const see = launcher.spawnEnvironmentEvidence;
const spawnPresence = see.controlledKeysPresentInSpawnEnv || {};
const controlledCredentialsPresent = {};
for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) {
  if (typeof spawnPresence[key] !== 'boolean') die(`launcher spawn-env evidence lacks per-key presence for ${key} — transcription impossible, never defaulted`);
  controlledCredentialsPresent[key] = spawnPresence[key];
}
const recomputedAbsence = Object.values(controlledCredentialsPresent).every((v) => v === false);
if (see.controlledAbsenceByConstruction !== recomputedAbsence) {
  die(`controlled-absence assertion ${see.controlledAbsenceByConstruction} inconsistent with per-key evidence (recomputed ${recomputedAbsence}) — internally inconsistent artifact refused (SL-G4)`);
}
if (recomputedAbsence !== true) die('controlled credential present in the binding server spawn environment — boundary violated; honest negative evidence only');

// ---------- negative-probe evidence: full 2x2 matrix validation (SL-G2) ----------
if (!launcher.negativeStartupProbes || typeof launcher.negativeStartupProbes !== 'object') die('launcher attestation carries no negativeStartupProbes block — probes that never ran are not evidence');
const nsp = launcher.negativeStartupProbes;
if (nsp.exitCode !== 0) die(`negative-probe execution exit code ${nsp.exitCode} != 0 — failed probe execution can never pass`);
if (!Array.isArray(nsp.probes)) die('launcher negative-probe block carries no per-probe execution results — execution evidence absent');
const REQUIRED_MATRIX = [];
for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) {
  for (const valueKind of ['nonempty', 'empty']) REQUIRED_MATRIX.push(`${key}:${valueKind}`);
}
const seenCells = new Set();
const matrixProblems = [];
for (const probe of nsp.probes) {
  const cell = `${probe.key}:${probe.valueKind}`;
  if (!REQUIRED_MATRIX.includes(cell)) { matrixProblems.push(`unexpected probe cell '${cell}'`); continue; }
  if (seenCells.has(cell)) matrixProblems.push(`duplicate probe cell '${cell}' — substitution surface`);
  seenCells.add(cell);
  if (probe.sawGuardEvidence !== true) matrixProblems.push(`${cell}: guard evidence absent`);
  if (probe.sawReadiness !== false) matrixProblems.push(`${cell}: probe became READY under controlled credentials — fail-closed startup violated`);
  if (probe.leakedSecret !== false) matrixProblems.push(`${cell}: controlled material leaked into output`);
}
for (const cell of REQUIRED_MATRIX) {
  if (!seenCells.has(cell)) matrixProblems.push(`missing required probe cell '${cell}' — incomplete matrix never certifies`);
}
if (matrixProblems.length) die(`negative-probe matrix validation failed: ${matrixProblems[0]}${matrixProblems.length > 1 ? ` (+${matrixProblems.length - 1} more)` : ''} (SL-G2)`);
const recomputedAllPassed = true; // matrix fully validated above
if (nsp.allPassed !== recomputedAllPassed) die('launcher allPassed inconsistent with validated probe matrix — internal inconsistency refused (SL-G2)');
const negativeStartupProbesPassed = true;

// ---------- timestamp ordering + freshness (SL-G3/SL-G9) ----------
const nowMs = Date.now();
const spawnedMs = Date.parse(srv.spawnedAt);
const probesMs = Date.parse(nsp.executedAt || '');
if (!Number.isFinite(spawnedMs)) die('launcher server.spawnedAt unparseable — timestamp evidence malformed');
if (!Number.isFinite(probesMs)) die('launcher negative-probe executedAt unparseable — probe timing evidence malformed');
if (spawnedMs > nowMs + 60000) die('spawnedAt is in the future — clock-skew or forged timestamp refused');
if (probesMs > spawnedMs) die('probe execution completion postdates server spawn — the probes must establish fail-closed startup BEFORE the binding server launches; both timestamps are produced by the same launcher on the same host clock, no tolerance exists (V3-F3)');
const ageMinutes = (nowMs - spawnedMs) / 60000;
if (ageMinutes > maxAgeMinutes) die(`launcher artifact is ${ageMinutes.toFixed(1)} minutes old (limit ${maxAgeMinutes}) — stale launcher evidence is structurally reusable and never certifies a current server (SL-G9)`);

// ---------- live server-identity corroboration: SOCKET OWNERSHIP (SL-G1) ----------
// identity laundering resistance: the listener socket on the exact recorded
// host/port must be owned by exactly the launcher-recorded pid — no family relaxation exists (V3-F1).
// command-line tokens merely corroborate — they are never the binding evidence.
function psQuery(script) {
  const r = spawnSync(args.powershell, ['-NoProfile', '-Command', script], { encoding: 'utf8', timeout: 30000 });
  if (r.status !== 0) return null;
  return (r.stdout || '').trim();
}
function windowsSocketOwnerPid(port, host) {
  // exact-address matching (residual-1): the listener must bind the EXACT host the
  // launcher recorded — dual-stack loopback ambiguity is not evidence.
  const exact = host === '[::1]' ? '::1' : host;
  const out = psQuery(`Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalAddress -eq '${exact}' } | Select-Object -First 1 -ExpandProperty OwningProcess`);
  if (!out) return null;
  const pid = Number(out.split(/\r?\n/)[0].trim());
  return Number.isInteger(pid) && pid > 0 ? pid : null;
}
function posixSocketOwnerPid(port, exactHost) {
  const r = spawnSync(args.ss, ['-ltnp', `sport = :${port}`], { encoding: 'utf8', timeout: 15000, env: measurementEnv() });
  if (r.status !== 0) return null;
  // exact-tuple binding (CTO v6 canon, PD-1 repair): the listener's local address
  // must be exactly the attested host. `ss sport = :port` matches listeners on ANY
  // address — a same-port listener on another family/address is a different network
  // identity and must neither satisfy nor confuse the measurement. filter the exact
  // tuple first, extract the pid from that line only.
  const wantedHost = exactHost.replace(/^\[/, '').replace(/\]$/, '');
  // PX-F1: ambiguity refuses. every pid= entry across EVERY exact-tuple row is
  // collected — shared-ownership shapes (SO_REUSEPORT groups, socket inheritance,
  // forked holders) are a real benign-confusion class, and first-match-wins would
  // silently bind whichever holder ss happened to list first. exactly ONE distinct
  // pid may hold the exact tuple; zero or several both fail closed (one pid with
  // multiple fds is one holder, not ambiguity).
  const distinctPids = new Set();
  let tupleSeen = false;
  for (const line of (r.stdout || '').split('\n')) {
    const cols = line.trim().split(/\s+/);
    if (cols.length < 4) continue;
    const local = cols[3];
    if (!local.endsWith(`:${port}`)) continue;
    const localHost = local.slice(0, local.length - `:${port}`.length).replace(/^\[/, '').replace(/\]$/, '');
    if (localHost !== wantedHost) continue;
    tupleSeen = true;
    // PX-F1-R1: an exact-tuple row WITHOUT visible pid evidence is an unknown
    // additional exact-listener surface — never evidence of absence. ss -p omits
    // process info under permissions/ownership/proc-visibility races, so a pid-less
    // exact row means the ownership measurement is incomplete: refuse as
    // unmeasurable rather than bind the one visible pid and ignore the shadow listener.
    const rowPids = [...line.matchAll(/pid=(\d+)/g)].map((m) => Number(m[1]));
    if (rowPids.length === 0) return null;
    for (const pid of rowPids) distinctPids.add(pid);
  }
  if (!tupleSeen) return null;
  if (distinctPids.size !== 1) return null;
  return [...distinctPids][0];
}
function posixProcessCreationMs(pid, clkTckMeasured) {
  // PD-2 repair: process creation time on posix. /proc/<pid>/stat field 22
  // (starttime) is clock ticks since boot; the divisor is sysconf(_SC_CLK_TCK)
  // MEASURED on this host via pinned getconf (PX-F2 — never a hardcoded constant).
  // combined with /proc/stat btime this yields epoch milliseconds on the same
  // host clock the launcher recorded spawn with.
  try {
    const statTxt = fs.readFileSync(`/proc/${pid}/stat`, 'utf8');
    const closeParen = statTxt.lastIndexOf(')');
    if (closeParen === -1) return null;
    const fields = statTxt.slice(closeParen + 2).split(/\s+/);
    // after the comm field, slice index 0 == field 3 (state); starttime is field 22 => index 19
    const startTicks = Number(fields[19]);
    if (!Number.isFinite(startTicks) || startTicks <= 0) return null;
    const btimeLine = fs.readFileSync('/proc/stat', 'utf8').split('\n').find((l) => l.startsWith('btime '));
    if (!btimeLine) return null;
    const bootEpochSec = Number(btimeLine.split(/\s+/)[1]);
    if (!Number.isFinite(bootEpochSec) || bootEpochSec <= 0) return null;
    return Math.round(bootEpochSec * 1000 + (startTicks / clkTckMeasured) * 1000);
  } catch { return null; }
}
const socketOwnerPid = process.platform === 'win32' ? windowsSocketOwnerPid(srv.port, srv.host) : posixSocketOwnerPid(srv.port, srv.host);
if (socketOwnerPid === null) die(`no loopback listener socket exists on ${srv.host}:${srv.port} — the recorded server does not own its claimed surface; attestation of a non-serving process never certifies`);
// V3-F1: EXACT pid equality — the launcher spawns the server directly and records
// child.pid; in this architecture the recorded pid IS the socket-owning process.
// any family relaxation re-opens identity laundering: a shell-wrapper ancestor can
// mutate the environment before spawning its child, so controlled absence in the
// ancestor's spawn env proves nothing about the server actually serving readiness.
if (socketOwnerPid !== srv.pid) {
  die(`listener socket on ${srv.host}:${srv.port} is owned by pid ${socketOwnerPid}, not the launcher-recorded pid ${srv.pid} — exact-identity binding refused: readiness would come from a different process than the one whose environment is attested (SL-G1/V3-F1)`);
}
// corroborating process identity of the socket owner — measured live for the exact process.
// POSIX-CMDLINE-GAP (security-reviewer live repro): the next production server self-renames
// its process title at startup ('next-server (vX)'), destroying the original argv memory —
// /proc/pid/cmdline post-rename carries no port/hostname tokens, forever. the posix
// corroboration therefore uses measurements the self-rename CANNOT destroy, and they are
// strictly stronger than cmdline tokens for what this attestation certifies:
//   1. /proc/pid/exe — exact equality with the launcher-recorded node executable binds
//      executable identity of the live process
//   2. /proc/pid/environ — the exec-time environment is a SEPARATE memory region the title
//      rewrite does not touch. verifying it directly measures the certification property
//      itself on the live process: controlled keys absent AT RUNTIME (stronger than
//      construction-time evidence), plus positive launcher-construction markers.
// win32 keeps Win32_Process.CommandLine corroboration (windows has no self-rename class).
let processIdentityEvidence;
let liveCmdline = '';
if (process.platform === 'win32') {
  liveCmdline = psQuery(`(Get-CimInstance Win32_Process -Filter "ProcessId=${socketOwnerPid}").CommandLine`) || '';
  if (!liveCmdline) die(`socket-owning pid ${socketOwnerPid} command line unreadable — corroboration incomplete, fail closed`);
  const cmdTokens = liveCmdline.split(/\s+/);
  const portFlagIndex = cmdTokens.findIndex((t) => t === '--port' || t === '-p');
  const portTokenBinds = portFlagIndex >= 0 && cmdTokens[portFlagIndex + 1] === String(srv.port);
  const hostnameBinds = cmdTokens.some((t, i) => (t === '--hostname' || t === '-H') && /^127\.0\.0\.1$|^localhost$|^\[::1\]$/.test(cmdTokens[i + 1] || ''));
  if (!liveCmdline.includes('next') || !portTokenBinds) {
    die(`socket-owning pid ${socketOwnerPid} command line is not the next start server binding --port ${srv.port} — process identity mismatch refused`);
  }
  if (!hostnameBinds) {
    die(`socket-owning pid ${socketOwnerPid} command line carries no explicit loopback --hostname token — wildcard/external listener surfaces never certify (SL-G repair 2)`);
  }
  processIdentityEvidence = { method: 'win32-cmdline-corroboration', portTokenBinds, hostnameBinds };
} else {
  // posix: exe-link + exec-time-environ corroboration (self-rename-immune by construction)
  let exeTarget;
  try { exeTarget = fs.readlinkSync(`/proc/${socketOwnerPid}/exe`); } catch { die(`socket-owning pid ${socketOwnerPid} /proc exe link unreadable — corroboration incomplete, fail closed`); }
  const expectedNode = launcher.toolProvenance && launcher.toolProvenance.node;
  if (!expectedNode) die('launcher artifact carries no toolProvenance.node — posix exe-link corroboration has no provenance anchor, refused');
  if (exeTarget.endsWith(' (deleted)')) die(`socket-owning pid ${socketOwnerPid} executable is deleted-replaced — binary substitution surface, refused unconditionally`);
  // PC-R3: /proc/pid/exe is a fully-resolved target while process.execPath may be a
  // symlink spelling of the same file. canonicalize both sides — exact equality of
  // canonical paths, never host-specific spelling dependence.
  let exeCanon, nodeCanon;
  try { exeCanon = fs.realpathSync(exeTarget); } catch { die(`exe target '${exeTarget}' unresolvable — canonical identity unmeasurable, fail closed`); }
  try { nodeCanon = fs.realpathSync(expectedNode); } catch { die(`launcher-recorded node '${expectedNode}' unresolvable — provenance anchor broken, fail closed`); }
  if (exeCanon !== nodeCanon) {
    die(`socket-owning pid ${socketOwnerPid} executable '${exeCanon}' is not the launcher-recorded node '${nodeCanon}' — process executable identity mismatch refused`);
  }
  let environRaw;
  try { environRaw = fs.readFileSync(`/proc/${socketOwnerPid}/environ`); } catch { die(`socket-owning pid ${socketOwnerPid} /proc environ unreadable — runtime controlled-absence unmeasurable, fail closed`); }
  const envPairs = {};
  for (const e of environRaw.toString('utf8').split('\0').filter(Boolean)) {
    const eq = e.indexOf('=');
    if (eq > 0) envPairs[e.slice(0, eq)] = e.slice(eq + 1);
  }
  // controlled keys: the names come from the launcher artifact's own presence map —
  // measurement anchored in recorded construction, never a hardcoded list here.
  const controlledNames = Object.keys((launcher.spawnEnvironmentEvidence && launcher.spawnEnvironmentEvidence.controlledKeysPresentInSpawnEnv) || {});
  if (controlledNames.length === 0) die('launcher artifact carries no controlled-keys presence map — runtime absence verification unanchored, refused');
  const controlledPresentLive = controlledNames.filter((k) => Object.prototype.hasOwnProperty.call(envPairs, k));
  if (controlledPresentLive.length > 0) {
    die(`controlled keys present in the exec-time environment of the socket-owning process: ${controlledPresentLive.join(', ')} — the process was exec-ed with controlled credentials regardless of construction claims, refused unconditionally`);
  }
  if (envPairs.NEXT_TELEMETRY_DISABLED !== '1') {
    die('live process environ lacks NEXT_TELEMETRY_DISABLED=1 — the launcher-construction positive marker is absent; this process environment was not built by the launcher, refused');
  }
  // WIT-R5 end-to-end proof: the launcher constructs production mode; verifying it in the
  // exec environment proves the production dotenv set was the operative loadable set —
  // the mode-bypass class is closed at measurement, not just at construction.
  if (envPairs.NODE_ENV !== 'production') {
    die(`exec-time NODE_ENV '${envPairs.NODE_ENV}' is not launcher-constructed 'production' — framework mode substitution, refused (WIT-R5)`);
  }
  const setEnvKeys = (launcher.spawnEnvironmentEvidence && launcher.spawnEnvironmentEvidence.operatorSetEnvKeys) || [];
  const missingSetEnv = setEnvKeys.filter((k) => !Object.prototype.hasOwnProperty.call(envPairs, k));
  if (missingSetEnv.length > 0) {
    die(`live process environ missing launcher-recorded set-env keys: ${missingSetEnv.join(', ')} — environment continuity with the launcher construction broken, refused`);
  }
  // SAE-1 strictener: exact-value corroboration for the non-secret operational parameters
  // the launcher records. exec-time value comparison — correctly labeled per PC-R1; for
  // server-start configuration like APP_ENV the exec-time value IS the operative one.
  const nsp = (launcher.spawnEnvironmentEvidence && launcher.spawnEnvironmentEvidence.nonSecretOperationalParameters) || {};
  const nonSecretValueMismatches = [];
  for (const k of Object.keys(nsp)) {
    if (k === 'allowlistRationale') continue;
    if (nsp[k] === null) continue;
    if (envPairs[k] !== nsp[k]) nonSecretValueMismatches.push(k);
  }
  if (nonSecretValueMismatches.length > 0) {
    die(`exec-time values differ from launcher-constructed values for: ${nonSecretValueMismatches.join(', ')} — environment substitution between construction and exec, refused`);
  }
  let comm = '';
  try { comm = fs.readFileSync(`/proc/${socketOwnerPid}/comm`, 'utf8').trim(); } catch { /* informational only */ }
  processIdentityEvidence = {
    method: 'posix-exe-environ-corroboration',
    exeLinkBindsLauncherNodeCanonical: true,
    controlledKeysAbsentInExecEnvironment: true,
    telemetryMarkerPresentInExecEnvironment: true,
    operatorSetEnvKeysPresentInExecEnvironment: setEnvKeys,
    nodeEnvProductionVerifiedInExecEnvironment: true,
    nonSecretOperationalValuesExactMatch: Object.keys(nsp).filter((k) => k !== 'allowlistRationale' && nsp[k] !== null),
    commObserved: comm,
    semantics: 'proc_pid_environ(5): /proc/pid/environ is the INITIAL exec-time environment — post-exec mutation is not reflected here and this measurement never claims otherwise. it corroborates that the process was EXEC-ed with the launcher-constructed environment. post-exec dotenv reintroduction is closed by the independent launcher dotenv gate (WIT-F3 immediate pre-spawn measurement), not by this measurement',
    note: 'environ content never recorded — presence/absence booleans only; the self-rename cannot touch the exec-time environ region'
  };
}
// residual-2: path-boundary-aware checkout anchor — prefix lookalikes refuse
// (C:\evidence-copy must not anchor C:\evidence)
// PX-F4: case folding is platform-semantics, not a universal. win32 filesystems are
// case-insensitive so case-insensitive comparison is correct there; posix filesystems
// are case-sensitive — /HOME/BUILD is a DIFFERENT path than /home/build, and
// case-folding the comparison would certify cross-checkout surfaces exactly like the
// class the Linux pivot eliminated. comparison case-sensitivity follows the platform.
const caseSensitive = process.platform !== 'win32';
const normalize = (s) => (caseSensitive ? s : s.toLowerCase());
let anchored;
let checkoutAnchorMethod;
if (process.platform === 'win32') {
  const repoVariants = [REPO.replace(/\//g, '\\'), REPO.replace(/\\/g, '/')].map((r) => normalize(r).replace(/[\\/]+$/, ''));
  const cmdNorm = normalize(liveCmdline);
  anchored = repoVariants.some((rv) => {
    let idx = cmdNorm.indexOf(rv);
    while (idx !== -1) {
      const after = cmdNorm.charAt(idx + rv.length);
      if (after === '' || after === '\\' || after === '/' || after === '"' || after === "'" || after === ' ') return true;
      idx = cmdNorm.indexOf(rv, idx + 1);
    }
    return false;
  });
  checkoutAnchorMethod = 'win32-cmdline-path-anchor';
} else {
  // posix: cmdline anchoring is impossible post-self-rename — but the launcher spawns
  // with cwd=REPO and next-server never chdirs. /proc/pid/cwd exact equality is the
  // stronger measurement: exact path identity, no substring/boundary reasoning at all.
  let cwdTarget;
  try { cwdTarget = fs.readlinkSync(`/proc/${socketOwnerPid}/cwd`); } catch { die(`socket-owning pid ${socketOwnerPid} /proc cwd link unreadable — checkout anchoring unmeasurable, fail closed`); }
  // PC-R3: canonicalize both sides — symlink spellings never cause false inequality.
  // PC-R4 honesty: cwd is current mutable process state, not immutable spawn provenance;
  // for the accident-proofing threat model it is a strong corroborator (nothing in the
  // benign-confusion class chdirs a next server), while the PRIMARY identity anchor
  // remains exact socket-owner pid + creation-time binding + launcher provenance.
  let cwdCanon, repoCanon;
  try { cwdCanon = fs.realpathSync(cwdTarget); } catch { die(`cwd target '${cwdTarget}' unresolvable — fail closed`); }
  try { repoCanon = fs.realpathSync(REPO); } catch { die(`checkout '${REPO}' unresolvable — fail closed`); }
  anchored = normalize(cwdCanon).replace(/[\\/]+$/, '') === normalize(repoCanon).replace(/[\\/]+$/, '');
  checkoutAnchorMethod = 'posix-cwd-canonical-exact-equality';
  processIdentityEvidence.cwdIsMutableCurrentState = true;
  if (!anchored) processIdentityEvidence.cwdObserved = cwdTarget;
}
if (!anchored) {
  die(`socket-owning pid ${socketOwnerPid} is not anchored to this checkout (${checkoutAnchorMethod}) — cross-checkout server surfaces never certify`);
}
processIdentityEvidence.checkoutAnchorMethod = checkoutAnchorMethod;

// residual-3: process creation-time binding — a pid is not a durable identity
// across exit/reuse. the socket owner's creation time must not predate the
// launcher-recorded spawn (same host clock); pid-reuse substitution is detectable.
let socketOwnerCreationVerified = null;
{
  let createdMs;
  if (process.platform === 'win32') {
    const createdRaw = psQuery(`(Get-Process -Id ${socketOwnerPid} -ErrorAction SilentlyContinue).StartTime.ToUniversalTime().ToString('o')`);
    if (!createdRaw) die(`socket-owning pid ${socketOwnerPid} creation time unreadable — pid-identity durability unverifiable, fail closed`);
    createdMs = Date.parse(createdRaw);
  } else {
    createdMs = posixProcessCreationMs(socketOwnerPid, clkTck);
    if (createdMs === null) die(`socket-owning pid ${socketOwnerPid} creation time unreadable via /proc — pid-identity durability unverifiable, fail closed`);
  }
  if (!Number.isFinite(createdMs)) die('socket-owner creation timestamp unparseable');
  // V4-F1 symmetric binding: process creation must be consistent with the launcher-
  // recorded spawn in BOTH directions. creation long before spawn = pid reuse of a
  // predecessor; creation AFTER spawn-return is impossible for the spawned process
  // itself (it must exist before spawn() returns) and is the classic pid-reuse
  // direction — original exits, replacement reuses the pid later. tolerance is
  // documented clock granularity only, never a semantic window.
  if (createdMs < spawnedMs - 2000) die(`socket-owner creation time predates launcher-recorded spawn ${srv.spawnedAt} — pid-reuse substitution class refused: the process owning the socket is not the process the launcher spawned`);
  if (createdMs > spawnedMs + 1000) die(`socket-owner creation time postdates launcher-recorded spawn return by ${((createdMs - spawnedMs) / 1000).toFixed(1)}s — impossible for the spawned process itself: pid-reuse substitution class refused (V4-F1)`);
  if (createdMs > nowMs + 5000) die('socket-owner creation time implausibly in the future — clock incoherence refused');
  socketOwnerCreationVerified = { processCreatedAt: new Date(createdMs).toISOString(), spawnedAt: new Date(spawnedMs).toISOString(), deltaMs: createdMs - spawnedMs, consistentWithLauncherSpawn: true };
}

// ---------- readiness: live probe of the identity-bound URL ----------
async function probe() {
  try {
    const res = await fetch(`${srv.baseUrl}/login`, { redirect: 'manual' });
    return res.status;
  } catch { return 0; }
}
const readinessStatus = await probe();

// ---------- emission: atomic true never-overwrite publication (SL-G7) ----------
const artifact = {
  artifactType: 'environment-attestation',
  schemaVersion: 1,
  syntheticDevelopmentEvidenceOnly: true,
  productionAuthorization: false,
  generatedAt: new Date().toISOString(),
  commitSha: commit,
  baseUrl: srv.baseUrl,
  nodeVersion: process.version,
  platform: `${process.platform}/${process.arch}`,
  buildId: liveBuildId,
  serverStartedAt: new Date(spawnedMs).toISOString(),
  readinessStatus,
  controlledCredentialsPresent,
  negativeStartupProbesPassed,
  fieldProvenance: {
    commitSha: 'git rev-parse HEAD in emitting checkout via explicit sha256-pinned --git executable, equality with --pin enforced',
    buildId: '.next/BUILD_ID re-read live in emitting checkout; exact equality with launcher artifact enforced — never transcription',
    serverStartedAt: 'transcribed from launcher server.spawnedAt after ordering/freshness validation — machine-recorded at spawn by the server parent',
    readinessStatus: `live GET ${srv.baseUrl}/login at emission time, against the socket-ownership-bound server identity`,
    controlledCredentialsPresent: 'recomputed from launcher spawn-env per-key construction evidence with internal consistency enforced',
    negativeStartupProbesPassed: 'full 2x2 matrix machine-validated from launcher same-run execution of the pin-tree probe — never the self-asserted summary',
    baseUrl: 'transcribed from launcher attestation after exact socket-ownership binding — the launcher-recorded pid itself owns the listener socket on the exact host/port, exact equality, no family relaxation'
  },
  serverIdentityCorroboration: {
    pid: srv.pid,
    socketOwnerPid,
    socketOwnershipBinding: 'listener socket owned by exactly the launcher-recorded pid — measured via explicit inspection executables; no family relaxation exists',
    exactPidEquality: true,
    socketOwnerCreationTime: socketOwnerCreationVerified,
    processIdentityEvidence,
    checkoutAnchored: true,
    verifiedAt: new Date().toISOString()
  },
  freshnessEvidence: {
    spawnedAt: new Date(spawnedMs).toISOString(),
    probesExecutedAt: new Date(probesMs).toISOString(),
    emittedAt: new Date().toISOString(),
    spawnAgeMinutesAtEmission: Number(ageMinutes.toFixed(2)),
    maxAgeMinutes
  },
  sourceEvidence: {
    launcherAttestationPath: path.basename(args['launcher-attestation']),
    launcherAttestationSha256: launcherSha256,
    launcherAttestationByteLength: Buffer.byteLength(launcherRaw)
  },
  toolProvenance: { git: gitProvenance, processInspection: psProvenance, ...(getconfProvenance ? { getconf: getconfProvenance, measuredClockTicksPerSecond: clkTck } : {}) }
};
fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
const tmp = `${args.out}.tmp-${crypto.randomUUID()}`;
fs.writeFileSync(tmp, JSON.stringify(artifact, null, 1));
// atomic no-replace publication: hard-link creation fails atomically when the
// destination exists (EEXIST) on both NTFS and posix — no precheck race window.
try {
  fs.linkSync(tmp, args.out);
} catch (e) {
  fs.rmSync(tmp, { force: true });
  if (e.code === 'EEXIST' || e.code === 'EPERM') die(`output '${args.out}' exists at publication — atomic no-overwrite refused (never a race window)`);
  die(`atomic publication failed: ${e.message}`);
}
fs.rmSync(tmp, { force: true });
console.log(`environment attestation emitted: ${args.out} — readiness ${readinessStatus}, negative-probes ${negativeStartupProbesPassed}, server pid ${srv.pid} socket-owner ${socketOwnerPid} started ${artifact.serverStartedAt}`);
