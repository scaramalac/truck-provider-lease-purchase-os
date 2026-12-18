#!/usr/bin/env node
// ci-doctor independent live probes for atlas emitter v4 (2026-12-18).
// Copies the canonical emitter byte-for-byte into the binding clone harness path so
// its derived checkout anchor matches the live server, then executes exact-owner and
// adversarial launcher-artifact shapes against the live 127.0.0.1:3110 server.
// Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const reviewRoot = process.cwd();
const bindingRepo = 'C:\\Users\\scara\\lane-work\\rc-binding-repo';
const emitterSource = path.join(reviewRoot, 'lane-evidence', 'atlas', 'uat-execution', 'harness', 'emit-environment-attestation.mjs');
const emitterBytes = fs.readFileSync(emitterSource);
const emitterSha256 = crypto.createHash('sha256').update(emitterBytes).digest('hex');
const expectedEmitterSha256 = '905a3158f9a43946743092783b689871a4b32c65dc9d16da63d0bcb26fd3cb9f';
if (emitterSha256 !== expectedEmitterSha256) throw new Error(`canonical emitter hash mismatch: ${emitterSha256}`);

const gitExe = 'C:\\Program Files\\Git\\cmd\\git.exe';
const powershellExe = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';
for (const exe of [gitExe, powershellExe]) {
  if (!fs.existsSync(exe)) throw new Error(`required explicit executable missing: ${exe}`);
}
const gitSha256 = crypto.createHash('sha256').update(fs.readFileSync(gitExe)).digest('hex');

function ps(script) {
  const r = spawnSync(powershellExe, ['-NoProfile', '-Command', script], { encoding: 'utf8', timeout: 30000 });
  if (r.status !== 0) throw new Error(`powershell query failed: ${r.stderr}`);
  return (r.stdout || '').trim();
}
function shaFile(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

const pin = spawnSync(gitExe, ['-C', bindingRepo, 'rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 15000 }).stdout.trim();
if (!/^[0-9a-f]{40}$/.test(pin)) throw new Error(`binding clone pin malformed: ${pin}`);
const buildId = fs.readFileSync(path.join(bindingRepo, '.next', 'BUILD_ID'), 'utf8').trim();
const socketPid = Number(ps(`Get-NetTCPConnection -LocalPort 3110 -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalAddress -eq '127.0.0.1' } | Select-Object -First 1 -ExpandProperty OwningProcess`).split(/\r?\n/)[0]);
if (!Number.isInteger(socketPid) || socketPid <= 0) throw new Error('live 127.0.0.1:3110 socket owner not measurable');
const processRow = JSON.parse(ps(`Get-CimInstance Win32_Process -Filter "ProcessId=${socketPid}" | Select-Object ProcessId,ParentProcessId,CommandLine | ConvertTo-Json -Compress`));
const createdRaw = ps(`(Get-Process -Id ${socketPid} -ErrorAction Stop).StartTime.ToUniversalTime().ToString('o')`);
const createdMs = Date.parse(createdRaw);
if (!Number.isFinite(createdMs)) throw new Error(`process creation time unparseable: ${createdRaw}`);

function probeMatrix() {
  const rows = [];
  for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) {
    for (const valueKind of ['nonempty', 'empty']) {
      rows.push({ key, valueKind, sawGuardEvidence: true, sawReadiness: false, leakedSecret: false });
    }
  }
  return rows;
}
function baseLauncher() {
  const spawnedMs = createdMs + 100;
  return {
    artifactType: 'server-launcher-attestation',
    schemaVersion: 1,
    syntheticDevelopmentEvidenceOnly: true,
    productionAuthorization: false,
    generatedAt: new Date().toISOString(),
    commitSha: pin,
    server: {
      pid: socketPid,
      host: '127.0.0.1',
      port: 3110,
      baseUrl: 'http://127.0.0.1:3110',
      spawnedAt: new Date(spawnedMs).toISOString(),
      commandLine: processRow.CommandLine,
      readinessStatusAtLaunch: 200,
      buildId,
      serverLogPath: 'probe-live-server.log'
    },
    spawnEnvironmentEvidence: {
      constructionMethod: 'probe fixture shaped like launcher output',
      controlledKeysPresentInParentEnv: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
      controlledKeysPresentInSpawnEnv: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
      controlledAbsenceByConstruction: true,
      operatorSetEnvKeys: [],
      operatorSetEnvValuesRedacted: true
    },
    negativeStartupProbes: {
      executedAt: new Date(spawnedMs - 60000).toISOString(),
      executor: 'probe fixture matrix',
      exitCode: 0,
      probes: probeMatrix(),
      outputTail: 'fixture matrix only — emitter validation under test',
      allPassed: true
    },
    toolProvenance: { git: { path: gitExe, sha256: gitSha256 }, node: process.execPath, nodeVersion: process.version }
  };
}

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-doctor-v4-live-'));
const copyPath = path.join(bindingRepo, 'lane-evidence', 'atlas', 'uat-execution', 'harness', 'zz-ci-doctor-emit-v4-review.mjs');
if (fs.existsSync(copyPath)) throw new Error(`temporary emitter copy already exists: ${copyPath}`);
fs.writeFileSync(copyPath, emitterBytes, { flag: 'wx' });

function runProbe(name, mutate) {
  const doc = baseLauncher();
  if (mutate) mutate(doc);
  const input = path.join(scratch, `${name}-launcher.json`);
  const output = path.join(scratch, `${name}-emitted.json`);
  fs.writeFileSync(input, JSON.stringify(doc, null, 1));
  const args = [
    copyPath,
    '--pin', pin,
    '--launcher-attestation', input,
    '--out', output,
    '--git', gitExe,
    '--powershell', powershellExe
  ];
  const started = Date.now();
  const r = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 90000 });
  const result = {
    probe: name,
    inputSha256: shaFile(input),
    exitCode: r.status,
    elapsedMs: Date.now() - started,
    stdoutTail: (r.stdout || '').slice(-1000),
    stderrTail: (r.stderr || '').slice(-1000),
    artifactWritten: fs.existsSync(output),
    emittedSha256: fs.existsSync(output) ? shaFile(output) : null
  };
  if (fs.existsSync(output)) {
    const emitted = JSON.parse(fs.readFileSync(output, 'utf8'));
    result.emittedSummary = {
      readinessStatus: emitted.readinessStatus,
      negativeStartupProbesPassed: emitted.negativeStartupProbesPassed,
      controlledCredentialsPresent: emitted.controlledCredentialsPresent,
      pid: emitted.serverIdentityCorroboration && emitted.serverIdentityCorroboration.pid,
      socketOwnerPid: emitted.serverIdentityCorroboration && emitted.serverIdentityCorroboration.socketOwnerPid,
      exactPidEquality: emitted.serverIdentityCorroboration && emitted.serverIdentityCorroboration.exactPidEquality,
      socketOwnerCreationTime: emitted.serverIdentityCorroboration && emitted.serverIdentityCorroboration.socketOwnerCreationTime
    };
  }
  return result;
}

const results = [];
try {
  results.push(runProbe('baseline-exact-owner'));
  results.push(runProbe('ancestor-pid', (doc) => { doc.server.pid = processRow.ParentProcessId; }));
  results.push(runProbe('missing-git-provenance', (doc) => { delete doc.toolProvenance; }));
  results.push(runProbe('postspawn-ordering', (doc) => {
    const spawn = Date.parse(doc.server.spawnedAt);
    doc.negativeStartupProbes.executedAt = new Date(spawn + 30000).toISOString();
  }));
  results.push(runProbe('creation-before-claimed-spawn', (doc) => {
    // Opposite-direction control: the live process was created 30 minutes before
    // the claimed spawn. v4 explicitly checks this direction and must refuse.
    const impossibleSpawnMs = createdMs + 30 * 60000;
    doc.server.spawnedAt = new Date(impossibleSpawnMs).toISOString();
    doc.negativeStartupProbes.executedAt = new Date(impossibleSpawnMs - 60000).toISOString();
  }));
  results.push(runProbe('creation-after-claimed-spawn', (doc) => {
    // Simulate stale-artifact/pid-reuse substitution: the live socket-owner process
    // was created 30 minutes AFTER the launcher artifact claims the spawn occurred.
    // Correct creation-time binding must reject both sides of impossibility, not only
    // a process created before the claimed spawn.
    const impossibleSpawnMs = createdMs - 30 * 60000;
    doc.server.spawnedAt = new Date(impossibleSpawnMs).toISOString();
    doc.negativeStartupProbes.executedAt = new Date(impossibleSpawnMs - 60000).toISOString();
  }));
  results.push(runProbe('unmeasured-different-git-provenance', (doc) => {
    doc.toolProvenance.git = { path: 'C:\\definitely-not-the-emitter-git\\git.exe', sha256: '0'.repeat(64) };
  }));
} finally {
  fs.rmSync(copyPath, { force: true });
}

const report = {
  schema: 'ci-doctor/emitter-v4-independent-live-probes/v1',
  generatedAt: new Date().toISOString(),
  reviewer: 'ci-doctor',
  emitterUnderTest: {
    source: 'lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs',
    sha256: emitterSha256,
    byteLength: emitterBytes.length,
    temporaryCopyRemoved: !fs.existsSync(copyPath)
  },
  liveTruth: {
    bindingRepo,
    pin,
    socket: '127.0.0.1:3110',
    socketOwnerPid: socketPid,
    socketOwnerParentPid: processRow.ParentProcessId,
    socketOwnerCommandLine: processRow.CommandLine,
    socketOwnerCreatedAtObserved: new Date(createdMs).toISOString(),
    buildId
  },
  results
};
const reportPath = path.join(scratch, 'emitter-v4-independent-live-probe-report.json');
fs.writeFileSync(reportPath, JSON.stringify(report, null, 1));
console.log(reportPath);
console.log(JSON.stringify(results.map(({ probe, exitCode, artifactWritten, stderrTail }) => ({ probe, exitCode, artifactWritten, stderrTail: stderrTail.slice(0, 180) })), null, 1));
