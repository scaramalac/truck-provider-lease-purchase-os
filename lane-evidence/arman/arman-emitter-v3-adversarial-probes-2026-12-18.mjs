// arman-emitter-v3-adversarial-probes-2026-12-18.mjs — independent second-lane
// adversarial probes against Atlas emitter v3. The probe constructs structurally
// non-genuine launcher artifacts and observes whether the emitter accepts them.
// Synthetic development evidence tooling only — authorizes nothing.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync, spawn } from 'node:child_process';

const mode = process.argv[2];
if (!['baseline-exact', 'ancestor-pid', 'missing-git-provenance', 'postspawn-ordering', 'decoy-nonowner'].includes(mode)) {
  console.error('usage: node arman-emitter-v3-adversarial-probes-2026-12-18.mjs <baseline-exact|ancestor-pid|missing-git-provenance|postspawn-ordering|decoy-nonowner>');
  process.exit(2);
}
const RC_REPO = 'C:/Users/scara/lane-work/rc-binding-repo';
const EMITTER = path.join(RC_REPO, 'lane-evidence', 'atlas', 'uat-execution', 'harness', 'zz-arman-emit-v3-test.mjs');
const LANE = 'C:/Users/scara/lane-work/arman/lane-evidence/arman';
const PIN = '4d5fb191232258b5ee9a7cea54bb2a2f4ef45810';
const GIT = 'C:/Program Files/Git/cmd/git.exe';
const POWERSHELL = 'C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe';
const buildId = fs.readFileSync(path.join(RC_REPO, '.next', 'BUILD_ID'), 'utf8').trim();
const stamp = '2026-12-18';
const out = path.join(LANE, `arman-v3-${mode}-emitted-attestation-${stamp}.json`);
const resultPath = path.join(LANE, `arman-v3-${mode}-probe-result-${stamp}.json`);
const forgedPath = path.join(LANE, `arman-v3-${mode}-forged-launcher-${stamp}.json`);
for (const p of [out, resultPath, forgedPath]) {
  if (fs.existsSync(p)) {
    console.error(`refusing to overwrite existing probe artifact: ${p}`);
    process.exit(2);
  }
}

let decoy = null;
let recordedPid = 20764; // live socket-owning Next server observed on 127.0.0.1:3110
if (mode === 'ancestor-pid') recordedPid = 25872; // live cmd.exe parent of pid 20764 at probe design time
if (mode === 'decoy-nonowner') {
  decoy = spawn(process.execPath, ['-e', 'setTimeout(()=>{},120000)'], { stdio: 'ignore' });
  recordedPid = decoy.pid;
}

const now = Date.now();
const spawnedMs = now - 120000;
let probesMs = spawnedMs - 60000;
if (mode === 'postspawn-ordering') probesMs = spawnedMs + 30000; // after spawn, inside v3's 60s tolerance
const probes = [];
for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) {
  for (const valueKind of ['nonempty', 'empty']) {
    probes.push({ key, valueKind, sawGuardEvidence: true, sawReadiness: false, leakedSecret: false });
  }
}
const launcher = {
  artifactType: 'server-launcher-attestation',
  schemaVersion: 1,
  syntheticDevelopmentEvidenceOnly: true,
  productionAuthorization: false,
  generatedAt: new Date(now - 110000).toISOString(),
  commitSha: PIN,
  server: {
    pid: recordedPid,
    host: '127.0.0.1',
    port: 3110,
    baseUrl: 'http://127.0.0.1:3110',
    spawnedAt: new Date(spawnedMs).toISOString(),
    commandLine: 'node next start -p 3110 -H 127.0.0.1',
    readinessStatusAtLaunch: 200,
    buildId,
    serverLogPath: 'forged-log.log'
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
    git: { path: GIT, sha256: crypto.createHash('sha256').update(fs.readFileSync(GIT)).digest('hex') },
    node: process.execPath,
    nodeVersion: process.version
  }
};
if (mode === 'missing-git-provenance') delete launcher.toolProvenance;
fs.writeFileSync(forgedPath, JSON.stringify(launcher, null, 1));

const run = spawnSync(process.execPath, [
  EMITTER,
  '--pin', PIN,
  '--launcher-attestation', forgedPath,
  '--out', out,
  '--git', GIT,
  '--powershell', POWERSHELL
], { encoding: 'utf8', cwd: RC_REPO, timeout: 60000 });
if (decoy) decoy.kill();
const result = {
  mode,
  pin: PIN,
  recordedPid,
  intendedLiveSocketOwnerPidAtDesignTime: 20764,
  intendedAncestorPidAtDesignTime: 25872,
  probeOrderingDeltaMs: probesMs - spawnedMs,
  gitProvenanceOmitted: mode === 'missing-git-provenance',
  emitterPath: EMITTER,
  emitterSha256: crypto.createHash('sha256').update(fs.readFileSync(EMITTER)).digest('hex'),
  forgedLauncherSha256: crypto.createHash('sha256').update(fs.readFileSync(forgedPath)).digest('hex'),
  outputExists: fs.existsSync(out),
  emittedArtifactSha256: fs.existsSync(out) ? crypto.createHash('sha256').update(fs.readFileSync(out)).digest('hex') : null,
  exitCode: run.status,
  stdout: run.stdout,
  stderr: run.stderr,
  executedAt: new Date().toISOString()
};
fs.writeFileSync(resultPath, JSON.stringify(result, null, 1));
console.log(JSON.stringify({ mode, exitCode: run.status, outputExists: result.outputExists, resultPath }, null, 1));
process.exit(run.status === null ? 2 : 0);
