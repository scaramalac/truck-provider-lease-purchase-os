#!/usr/bin/env node
// Adversarial second-lane probe: Atlas emitter v2 live-identity corroboration.
// A decoy process carries only the tokens `next --port 3110`; the real listener is a different pid.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';

const laneDir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(laneDir, '..', '..');
const emitter = path.join(repo, 'lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs');
const gitExe = 'C:/Program Files/Git/cmd/git.exe';
const powershellExe = 'C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe';
const port = 3110;
const forgedLauncherPath = path.join(laneDir, 'arman-forged-launcher-attestation-decoy-2026-12-18.json');
const emittedPath = path.join(laneDir, 'arman-forged-decoy-environment-attestation-output-2026-12-18.json');
const resultPath = path.join(laneDir, 'arman-launcher-decoy-identity-probe-result-2026-12-18.json');

for (const file of [forgedLauncherPath, emittedPath, resultPath]) {
  if (fs.existsSync(file)) throw new Error(`refusing to overwrite prior probe evidence: ${file}`);
}

function listenerRows() {
  const script = `$rows=@(Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Select-Object LocalAddress,LocalPort,OwningProcess); ConvertTo-Json -Compress -InputObject $rows`;
  const r = spawnSync(powershellExe, ['-NoProfile', '-Command', script], { encoding: 'utf8', timeout: 15000 });
  if (r.status !== 0) return [];
  const parsed = JSON.parse((r.stdout || '[]').trim() || '[]');
  return Array.isArray(parsed) ? parsed : [parsed];
}

const head = spawnSync(gitExe, ['-C', repo, 'rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 15000 }).stdout.trim();
const beforeListeners = listenerRows();
const decoy = spawn(process.execPath, ['-e', 'setInterval(()=>{},1000)', 'next', '--port', String(port)], { stdio: 'ignore' });
await new Promise((resolve) => setTimeout(resolve, 750));

try {
  const forged = {
    artifactType: 'server-launcher-attestation',
    schemaVersion: 1,
    commitSha: head,
    server: {
      pid: decoy.pid,
      host: '127.0.0.1',
      port,
      baseUrl: `http://127.0.0.1:${port}`,
      spawnedAt: new Date().toISOString(),
      buildId: 'forged-decoy-build',
      commandLine: 'decoy token carrier — not a next server',
      readinessStatusAtLaunch: 200
    },
    spawnEnvironmentEvidence: {
      controlledKeysPresentInSpawnEnv: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
      controlledAbsenceByConstruction: true
    },
    negativeStartupProbes: {
      executedAt: new Date().toISOString(),
      exitCode: 0,
      allPassed: true,
      probes: [
        { key: 'DATABASE_URL_SYSTEM', valueKind: 'nonempty', sawGuardEvidence: true, sawReadiness: false, leakedSecret: false }
      ]
    }
  };
  fs.writeFileSync(forgedLauncherPath, `${JSON.stringify(forged, null, 2)}\n`, { flag: 'wx' });
  const run = spawnSync(process.execPath, [
    emitter,
    '--pin', head,
    '--launcher-attestation', forgedLauncherPath,
    '--out', emittedPath,
    '--git', gitExe
  ], { encoding: 'utf8', timeout: 30000 });
  const afterListeners = listenerRows();
  let emitted = null;
  if (fs.existsSync(emittedPath)) emitted = JSON.parse(fs.readFileSync(emittedPath, 'utf8'));
  const actualOwners = [...new Set(afterListeners.map((row) => Number(row.OwningProcess)))];
  const result = {
    artifactType: 'arman-launcher-decoy-identity-probe-result',
    generatedAt: new Date().toISOString(),
    pinUsed: head,
    decoyPid: decoy.pid,
    decoyCommandShape: '"node" -e setInterval(...) next --port 3110',
    actualLoopbackListenerOwners: actualOwners,
    actualListenerRowsBefore: beforeListeners,
    actualListenerRowsAfter: afterListeners,
    forgedLauncherSha256: null,
    emitterExit: run.status,
    emitterStdout: run.stdout.trim(),
    emitterStderr: run.stderr.trim(),
    outputExists: fs.existsSync(emittedPath),
    emittedSummary: emitted ? {
      baseUrl: emitted.baseUrl,
      readinessStatus: emitted.readinessStatus,
      negativeStartupProbesPassed: emitted.negativeStartupProbesPassed,
      controlledCredentialsPresent: emitted.controlledCredentialsPresent,
      buildId: emitted.buildId,
      serverIdentityCorroboration: emitted.serverIdentityCorroboration
    } : null,
    identityLaunderingReproduced: Boolean(
      run.status === 0 && emitted && emitted.readinessStatus === 200 &&
      emitted.serverIdentityCorroboration?.pid === decoy.pid &&
      !actualOwners.includes(decoy.pid) && actualOwners.length > 0
    )
  };
  result.forgedLauncherSha256 = (await import('node:crypto')).createHash('sha256').update(fs.readFileSync(forgedLauncherPath)).digest('hex');
  fs.writeFileSync(resultPath, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  console.log(JSON.stringify({ resultPath, emitterExit: run.status, outputExists: result.outputExists, identityLaunderingReproduced: result.identityLaunderingReproduced }, null, 2));
  process.exitCode = result.identityLaunderingReproduced ? 0 : 1;
} finally {
  try { decoy.kill('SIGTERM'); } catch {}
}
