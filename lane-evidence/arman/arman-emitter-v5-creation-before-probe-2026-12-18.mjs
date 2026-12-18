// arman-emitter-v5-creation-before-probe-2026-12-18.mjs — tests the opposite
// creation/spawn direction against the long-lived exact-owner test server on
// 127.0.0.1:3110. Synthetic development evidence tooling only — authorizes nothing.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const RC_REPO = 'C:/Users/scara/lane-work/rc-binding-repo';
const HARNESS = path.join(RC_REPO, 'lane-evidence', 'atlas', 'uat-execution', 'harness-v5-arman');
const EMITTER = path.join(HARNESS, 'emit-environment-attestation.mjs');
const LANE = 'C:/Users/scara/lane-work/arman/lane-evidence/arman';
const PIN = '4d5fb191232258b5ee9a7cea54bb2a2f4ef45810';
const GIT = 'C:/Program Files/Git/cmd/git.exe';
const POWERSHELL = 'C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe';
const stamp = '2026-12-18';
const port = 3110;
const buildId = fs.readFileSync(path.join(RC_REPO, '.next', 'BUILD_ID'), 'utf8').trim();
const gitSha = crypto.createHash('sha256').update(fs.readFileSync(GIT)).digest('hex');

function shaFile(p) { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); }
function writeJson(p, value) { fs.writeFileSync(p, JSON.stringify(value, null, 1)); }
function psScalar(script) {
  const r = spawnSync(POWERSHELL, ['-NoProfile', '-Command', script], { encoding: 'utf8', timeout: 20000 });
  return r.status === 0 ? (r.stdout || '').trim() : '';
}

const owner = Number(psScalar(`Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalAddress -eq '127.0.0.1' } | Select-Object -First 1 -ExpandProperty OwningProcess`).split(/\r?\n/)[0]);
if (!Number.isInteger(owner) || owner <= 0) throw new Error('no IPv4 owner on test port');
const createdAt = psScalar(`(Get-Process -Id ${owner} -ErrorAction SilentlyContinue).StartTime.ToUniversalTime().ToString('o')`);
const createdMs = Date.parse(createdAt);
if (!Number.isFinite(createdMs)) throw new Error('owner creation time unreadable');
const commandLine = psScalar(`(Get-CimInstance Win32_Process -Filter "ProcessId=${owner}").CommandLine`);
const claimedSpawnMs = createdMs + 5 * 60000;
const probesMs = claimedSpawnMs - 60000;

const out = path.join(LANE, `arman-v5-creation-before-claimed-spawn-emitted-attestation-${stamp}.json`);
const resultPath = path.join(LANE, `arman-v5-creation-before-claimed-spawn-probe-result-${stamp}.json`);
const forgedPath = path.join(LANE, `arman-v5-creation-before-claimed-spawn-forged-launcher-${stamp}.json`);
for (const p of [out, resultPath, forgedPath]) {
  if (fs.existsSync(p)) throw new Error(`refusing to overwrite existing probe artifact: ${p}`);
}
const probes = [];
for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) {
  for (const valueKind of ['nonempty', 'empty']) probes.push({ key, valueKind, sawGuardEvidence: true, sawReadiness: false, leakedSecret: false });
}
const launcher = {
  artifactType: 'server-launcher-attestation',
  schemaVersion: 1,
  syntheticDevelopmentEvidenceOnly: true,
  productionAuthorization: false,
  generatedAt: new Date().toISOString(),
  commitSha: PIN,
  server: {
    pid: owner,
    host: '127.0.0.1',
    port,
    baseUrl: `http://127.0.0.1:${port}`,
    spawnedAt: new Date(claimedSpawnMs).toISOString(),
    commandLine,
    readinessStatusAtLaunch: 200,
    buildId,
    serverLogPath: 'preexisting-test-server-log.log'
  },
  spawnEnvironmentEvidence: {
    constructionMethod: 'forged for adversarial validation',
    controlledKeysPresentInParentEnv: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
    controlledKeysPresentInSpawnEnv: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
    controlledAbsenceByConstruction: true,
    operatorSetEnvKeys: [],
    operatorSetEnvValuesRedacted: true
  },
  negativeStartupProbes: {
    executedAt: new Date(probesMs).toISOString(),
    executor: 'forged adversarial matrix',
    exitCode: 0,
    probes,
    outputTail: 'forged but schema-valid matrix',
    allPassed: true
  },
  toolProvenance: {
    git: { path: GIT, sha256: gitSha },
    node: process.execPath,
    nodeVersion: process.version
  }
};
writeJson(forgedPath, launcher);
const run = spawnSync(process.execPath, [
  EMITTER,
  '--pin', PIN,
  '--launcher-attestation', forgedPath,
  '--out', out,
  '--git', GIT,
  '--powershell', POWERSHELL,
  '--max-age-minutes', '300'
], { encoding: 'utf8', cwd: RC_REPO, timeout: 60000 });
const result = {
  mode: 'creation-before-claimed-spawn',
  pin: PIN,
  port,
  actualSocketOwnerPid: owner,
  recordedPid: owner,
  processCreatedAtObserved: createdAt,
  artifactSpawnedAt: launcher.server.spawnedAt,
  artifactProbesExecutedAt: launcher.negativeStartupProbes.executedAt,
  actualMinusClaimedSpawnMs: createdMs - claimedSpawnMs,
  liveCommandLine: commandLine,
  emitterPath: EMITTER,
  emitterSha256: shaFile(EMITTER),
  forgedLauncherSha256: shaFile(forgedPath),
  outputExists: fs.existsSync(out),
  emittedArtifactSha256: fs.existsSync(out) ? shaFile(out) : null,
  exitCode: run.status,
  stdout: run.stdout,
  stderr: run.stderr,
  executedAt: new Date().toISOString()
};
writeJson(resultPath, result);
console.log(JSON.stringify({ mode: result.mode, exitCode: result.exitCode, outputExists: result.outputExists, stderr: result.stderr }, null, 1));
