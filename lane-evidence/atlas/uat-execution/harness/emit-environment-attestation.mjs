#!/usr/bin/env node
// emit-environment-attestation.mjs — machine emitter for environment-attestation.json
// in the contract shape the R24 assembler/validator consume (baseUrl/nodeVersion/
// platform/buildId/serverStartedAt/readinessStatus/controlledCredentialsPresent/
// negativeStartupProbesPassed).
//
// v2 — launcher-architecture redesign closing arman EA-A1..A6:
//   EA-A1  negativeStartupProbesPassed is transcribed from same-run probe EXECUTION
//          evidence recorded in the server-launcher attestation (the pin-tree product
//          probe scripts/check-request-server-env.ts, executed live at server launch)
//   EA-A2  controlledCredentialsPresent derives from the binding server's OWN spawn-env
//          construction evidence — the launcher is the server's parent and built its
//          environment key-by-key; nothing is transplanted from any other process
//   EA-A3  the source artifact is strictly validated — artifactType, schemaVersion,
//          exact-pin commit equality, required blocks — before any transcription
//   EA-A4  emission is atomic and never overwrites: staging write + rename, refusal
//          when the output path already exists
//   EA-A5  server identity is corroborated live: the launcher-recorded pid must still
//          exist AND its command line must bind the same port; readiness is probed
//          against the launcher-recorded baseUrl — never an operator-supplied URL
//   EA-A6  git is explicit: --git <absolute executable> with sha256 provenance,
//          never ambient PATH
//
// Synthetic development evidence tooling only — authorizes nothing.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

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
if (!path.isAbsolute(args.git) && !/^[A-Za-z]:[\\/]/.test(args.git)) die('--git must be an absolute executable path — ambient PATH git is prohibited in binding machinery (EA-A6)');
if (!fs.existsSync(args.git)) die(`--git '${args.git}' does not exist`);
const gitProvenance = { path: args.git, sha256: crypto.createHash('sha256').update(fs.readFileSync(args.git)).digest('hex') };
if (fs.existsSync(args.out)) die(`output '${args.out}' already exists — attestation emission never overwrites evidence (EA-A4)`);

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../../..');

// ---------- exact-pin verification with the explicit git ----------
const gitr = spawnSync(args.git, ['-C', REPO, 'rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 15000 });
if (gitr.status !== 0) die(`git rev-parse HEAD failed: ${(gitr.stderr || '').slice(0, 150)}`);
const commit = gitr.stdout.trim();
if (commit !== args.pin) die(`checkout commit ${commit} != pin ${args.pin} — attestation is exact-pin evidence only`);

// ---------- source artifact validation (EA-A3) ----------
if (!fs.existsSync(args['launcher-attestation'])) die('launcher attestation artifact missing — the binding server must be spawned through freeze-server-launcher.mjs');
const launcherRaw = fs.readFileSync(args['launcher-attestation'], 'utf8');
const launcherSha256 = crypto.createHash('sha256').update(launcherRaw).digest('hex');
let launcher;
try { launcher = JSON.parse(launcherRaw); } catch { die('launcher attestation does not parse — unverifiable source never certifies'); }
if (launcher.artifactType !== 'server-launcher-attestation') die(`source artifactType '${launcher.artifactType}' is not server-launcher-attestation — forged or wrong-class source refused (EA-A3)`);
if (launcher.schemaVersion !== 1) die(`launcher attestation schemaVersion ${launcher.schemaVersion} unsupported`);
if (launcher.commitSha !== args.pin) die(`launcher attestation commitSha ${launcher.commitSha || 'missing'} != pin — the server it describes was not launched at the exact pin`);
if (!launcher.server || typeof launcher.server !== 'object') die('launcher attestation carries no server block');
const srv = launcher.server;
for (const key of ['pid', 'port', 'host', 'baseUrl', 'spawnedAt', 'buildId']) {
  if (srv[key] === undefined || srv[key] === null) die(`launcher server.${key} missing — source artifact incomplete`);
}
if (!Number.isInteger(srv.pid) || srv.pid <= 0) die('launcher server.pid malformed');
if (!Number.isInteger(srv.port)) die('launcher server.port malformed');
if (!/^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(srv.baseUrl)) die(`launcher baseUrl '${srv.baseUrl}' is not loopback-only`);
if (!/^https?:\/\/(127\.0\.0\.1|localhost|\[::1\]):(\d+)$/.test(srv.baseUrl) || Number(srv.baseUrl.match(/:(\d+)$/)[1]) !== srv.port) {
  die(`launcher baseUrl '${srv.baseUrl}' does not bind the recorded port ${srv.port} — mixed-identity source refused`);
}
if (!launcher.spawnEnvironmentEvidence || typeof launcher.spawnEnvironmentEvidence !== 'object') die('launcher attestation carries no spawnEnvironmentEvidence block');
const see = launcher.spawnEnvironmentEvidence;
if (see.controlledAbsenceByConstruction !== true) die('launcher spawn-env evidence does not assert controlled absence by construction — the controlled boundary is unproven for this server');
if (!launcher.negativeStartupProbes || typeof launcher.negativeStartupProbes !== 'object') die('launcher attestation carries no negativeStartupProbes block — probes that never ran are not evidence (EA-A1)');
const nsp = launcher.negativeStartupProbes;
if (!Array.isArray(nsp.probes) || nsp.probes.length === 0) die('launcher negative-probe block carries no per-probe execution results — execution evidence absent, not merely failing (EA-A1)');

// ---------- controlled-credential transcription: the binding server's own evidence (EA-A2) ----------
const spawnPresence = see.controlledKeysPresentInSpawnEnv || {};
const controlledCredentialsPresent = {};
for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) {
  if (typeof spawnPresence[key] !== 'boolean') die(`launcher spawn-env evidence lacks per-key presence for ${key} — transcription impossible, never defaulted`);
  controlledCredentialsPresent[key] = spawnPresence[key];
}

// ---------- negative-probe transcription: same-run execution results (EA-A1) ----------
const negativeStartupProbesPassed = nsp.allPassed === true;


// ---------- live server-identity corroboration (EA-A5) ----------
// the launcher-recorded pid must still exist and its command line must bind the
// same port — start time and readiness can never come from different processes.
function windowsCommandLineForPid(pid) {
  const ps = `$p = Get-CimInstance Win32_Process -Filter "ProcessId=${pid}"; if ($p) { Write-Output $p.CommandLine }`;
  const r = spawnSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8', timeout: 30000 });
  if (r.status !== 0) return null;
  return (r.stdout || '').trim() || null;
}
function posixCommandLineForPid(pid) {
  const r = spawnSync('ps', ['-p', String(pid), '-o', 'args='], { encoding: 'utf8', timeout: 15000 });
  if (r.status !== 0) return null;
  return (r.stdout || '').trim() || null;
}
const liveCmdline = process.platform === 'win32' ? windowsCommandLineForPid(srv.pid) : posixCommandLineForPid(srv.pid);
if (liveCmdline === null) die(`launcher-recorded server pid ${srv.pid} is not running — the binding server is dead; attestation of a dead server never certifies`);
const cmdTokens = liveCmdline.split(/\s+/);
const portFlagIndex = cmdTokens.findIndex((t) => t === '--port' || t === '-p');
const portTokenBinds = portFlagIndex >= 0 && cmdTokens[portFlagIndex + 1] === String(srv.port);
if (!liveCmdline.includes('next') || !portTokenBinds) {
  die(`live pid ${srv.pid} command line does not bind port ${srv.port} as an exact --port token — process identity mismatch; mixed-identity attestation refused (EA-A5)`);
}

// ---------- readiness: live probe of the launcher-bound URL ----------
async function probe() {
  try {
    const res = await fetch(`${srv.baseUrl}/login`, { redirect: 'manual' });
    return res.status;
  } catch { return 0; }
}
const readinessStatus = await probe();

// ---------- emission: atomic, never-overwrite (EA-A4) ----------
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
  buildId: srv.buildId,
  serverStartedAt: new Date(srv.spawnedAt).toISOString(),
  readinessStatus,
  controlledCredentialsPresent,
  negativeStartupProbesPassed,
  fieldProvenance: {
    commitSha: 'git rev-parse HEAD in emitting checkout via explicit --git executable, equality with --pin enforced',
    buildId: 'transcribed from launcher attestation (recorded at server spawn from .next/BUILD_ID)',
    serverStartedAt: 'transcribed from launcher attestation server.spawnedAt — machine-recorded at spawn by the server parent',
    readinessStatus: `live GET ${srv.baseUrl}/login at emission time`,
    controlledCredentialsPresent: 'transcribed from launcher spawn-env construction evidence — the binding server\'s own environment, built key-by-key by its parent process',
    negativeStartupProbesPassed: 'transcribed from launcher same-run execution of pin-tree probe scripts/check-request-server-env.ts',
    baseUrl: 'transcribed from launcher attestation — never operator-supplied; corroborated by live pid/port/process-identity verification'
  },
  serverIdentityCorroboration: {
    pid: srv.pid,
    port: srv.port,
    liveCommandLineBindsPort: true,
    verifiedAt: new Date().toISOString()
  },
  sourceEvidence: {
    launcherAttestationPath: path.basename(args['launcher-attestation']),
    launcherAttestationSha256: launcherSha256,
    launcherAttestationByteLength: Buffer.byteLength(launcherRaw)
  },
  toolProvenance: { git: gitProvenance }
};
fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
const tmp = `${args.out}.tmp-${crypto.randomUUID()}`;
fs.writeFileSync(tmp, JSON.stringify(artifact, null, 1));
try {
  fs.renameSync(tmp, args.out);
} catch (e) {
  fs.rmSync(tmp, { force: true });
  die(`atomic publish failed: ${e.message}`);
}
console.log(`environment attestation emitted: ${args.out} — readiness ${readinessStatus}, negative-probes ${negativeStartupProbesPassed}, server pid ${srv.pid} started ${artifact.serverStartedAt}`);
