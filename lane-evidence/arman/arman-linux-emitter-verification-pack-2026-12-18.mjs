#!/usr/bin/env node
// Arman Linux emitter verification pack — independent live acceptance probes for the
// final posix emitter bytes. Runs only on Linux. Produces machine evidence in an
// operator-supplied empty output directory; it neither edits nor certifies product code.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';

function die(msg) { console.error(`arman linux verification pack fails closed: ${msg}`); process.exit(2); }
function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) { args[argv[i].slice(2)] = argv[i + 1]; i += 1; }
    else args._.push(argv[i]);
  }
  return args;
}
const args = parseArgs(process.argv.slice(2));
for (const key of ['repo', 'pin', 'git', 'ss', 'getconf', 'out-dir']) {
  if (!args[key]) die(`--${key} is required`);
}
if (process.platform !== 'linux') die('this verification pack is Linux-only');
if (!/^[0-9a-f]{40}$/.test(args.pin)) die('--pin must be full 40-hex');
const REPO = path.resolve(args.repo);
const OUT = path.resolve(args['out-dir']);
const GIT = args.git;
const SS = args.ss;
const GETCONF = args.getconf;
for (const [label, p] of [['git', GIT], ['ss', SS], ['getconf', GETCONF]]) {
  if (!path.isAbsolute(p)) die(`--${label} must be absolute`);
  if (!fs.existsSync(p)) die(`--${label} does not exist: ${p}`);
}
const HARNESS = path.join(REPO, 'lane-evidence', 'atlas', 'uat-execution', 'harness');
const EMITTER = path.join(HARNESS, 'emit-environment-attestation.mjs');
const LAUNCHER = path.join(HARNESS, 'freeze-server-launcher.mjs');
if (!fs.existsSync(EMITTER)) die(`emitter missing: ${EMITTER}`);
if (!fs.existsSync(LAUNCHER)) die(`launcher missing: ${LAUNCHER}`);
const nextBin = path.join(REPO, 'node_modules', 'next', 'dist', 'bin', 'next');
if (!fs.existsSync(nextBin)) die('next binary missing; production dependencies/build precondition absent');
let buildId;
try { buildId = fs.readFileSync(path.join(REPO, '.next', 'BUILD_ID'), 'utf8').trim(); } catch { die('.next/BUILD_ID missing; production build precondition absent'); }
if (fs.existsSync(OUT) && fs.readdirSync(OUT).length !== 0) die('out-dir must be empty so every output is single-mint evidence');
fs.mkdirSync(OUT, { recursive: true });

function shaFile(p) { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); }
function writeJson(p, value) { fs.writeFileSync(p, JSON.stringify(value, null, 1)); }
function runCapture(cmd, argv, opts = {}) {
  const r = spawnSync(cmd, argv, { encoding: 'utf8', timeout: opts.timeout || 30000, cwd: opts.cwd || REPO, env: opts.env || process.env });
  return { status: r.status, signal: r.signal, stdout: r.stdout || '', stderr: r.stderr || '', error: r.error ? r.error.message : null };
}
async function fetchStatus(url) {
  try { return (await fetch(url, { redirect: 'manual' })).status; } catch { return 0; }
}
async function waitStatus(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  let status = 0;
  while (Date.now() < deadline) {
    status = await fetchStatus(url);
    if (status !== 0) return status;
    await new Promise((r) => setTimeout(r, 250));
  }
  return status;
}
function posixSpawnEnv(extra = {}) {
  const env = {};
  for (const key of ['PATH', 'HOME', 'TMPDIR', 'TEMP', 'TMP', 'USER', 'LOGNAME', 'SHELL']) {
    if (process.env[key] !== undefined) env[key] = process.env[key];
  }
  env.NEXT_TELEMETRY_DISABLED = '1';
  return { ...env, ...extra };
}
function ssRaw(port) {
  return runCapture(SS, ['-ltnp', `sport = :${port}`], { timeout: 15000 });
}
function pidsInSs(text) {
  return [...new Set([...String(text || '').matchAll(/pid=(\d+)/g)].map((m) => Number(m[1])))];
}
function commandLineOf(pid) {
  try { return fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8').replace(/\0/g, ' ').trim(); } catch { return ''; }
}
function killQuiet(pid) {
  if (!pid) return;
  try { process.kill(pid, 'SIGTERM'); } catch {}
}
const cleanupPids = new Set();
function notePid(pid) { if (pid) cleanupPids.add(pid); }
function spawnHelper(scriptPath, argv, extraEnv = {}) {
  const child = spawn(process.execPath, [scriptPath, ...argv], { stdio: 'ignore', env: posixSpawnEnv(extraEnv), cwd: REPO, detached: false });
  notePid(child.pid);
  return child;
}

const preflight = {
  artifactType: 'arman-linux-verification-preflight',
  generatedAt: new Date().toISOString(),
  platform: `${process.platform}/${process.arch}`,
  nodeVersion: process.version,
  repo: REPO,
  pin: args.pin,
  emitterSha256: shaFile(EMITTER),
  launcherSha256: shaFile(LAUNCHER),
  git: { path: GIT, sha256: shaFile(GIT), version: runCapture(GIT, ['--version']).stdout.trim() },
  ss: { path: SS, sha256: shaFile(SS), version: runCapture(SS, ['-V']).stdout.trim() },
  getconf: { path: GETCONF, sha256: shaFile(GETCONF) },
  clkTck: runCapture(GETCONF, ['CLK_TCK']).stdout.trim(),
  uname: { sysname: os.type(), release: os.release(), machine: os.machine() }
};
writeJson(path.join(OUT, 'preflight.json'), preflight);

const port = 4618;
const aliasPort = port;
const clusterPort = 4619;
const anchorPort = 4620;
const serverLog = path.join(OUT, 'main-next-server.log');
const logFd = fs.openSync(serverLog, 'a');
const serverChild = spawn(process.execPath, [nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
  cwd: REPO,
  env: posixSpawnEnv(),
  stdio: ['ignore', logFd, logFd]
});
fs.closeSync(logFd);
const serverPid = serverChild.pid;
notePid(serverPid);
const serverSpawnMs = Date.now();
if (!serverPid) die('main Next server spawn returned no pid');
const serverReadiness = await waitStatus(`http://127.0.0.1:${port}/login`, 45000);
const actualSpawnedAt = new Date(serverSpawnMs).toISOString();

const helperDir = path.join(OUT, 'helpers');
fs.mkdirSync(helperDir, { recursive: true });
const v6Script = path.join(helperDir, 'ipv6-decoy.mjs');
fs.writeFileSync(v6Script, `import http from 'node:http';\nhttp.createServer((q,s)=>{s.writeHead(200);s.end('ipv6-decoy')}).listen(${port},'::1');\nsetTimeout(()=>process.exit(0),300000);\n`);
const v6Child = spawnHelper(v6Script, []);
await new Promise((r) => setTimeout(r, 500));
const v6Readiness = await fetchStatus(`http://[::1]:${port}/login`);

const aliasScript = path.join(helperDir, 'next-shaped-alias-decoy.mjs');
fs.writeFileSync(aliasScript, `import http from 'node:http';
const i=process.argv.indexOf('--port');
const port=Number(process.argv[i+1]);
const bindHost=process.env.ARMAN_BIND_HOST || '127.0.0.1';
http.createServer((q,s)=>{ if(q.url==='/login'){s.writeHead(200);s.end('alias-decoy')}else{s.writeHead(404);s.end()} }).listen(port,bindHost);
setTimeout(()=>process.exit(0),300000);
`);
const aliasSpawnMs = Date.now();
const aliasChild = spawnHelper(aliasScript, ['start', '--hostname', '127.0.0.1', '--port', String(aliasPort), REPO], { ARMAN_BIND_HOST: '127.0.0.2' });
await new Promise((r) => setTimeout(r, 700));
const aliasReadiness = await fetchStatus(`http://127.0.0.2:${aliasPort}/login`);

const clusterScript = path.join(helperDir, 'next-shaped-cluster-decoy.mjs');
fs.writeFileSync(clusterScript, `import cluster from 'node:cluster';
import http from 'node:http';
const i=process.argv.indexOf('--port');
const port=Number(process.argv[i+1]);
if (cluster.isPrimary) {
  cluster.fork(); cluster.fork();
  setTimeout(()=>process.exit(0),300000);
} else {
  http.createServer((q,s)=>{ if(q.url==='/login'){s.writeHead(200);s.end('cluster-decoy')}else{s.writeHead(404);s.end()} }).listen(port,'127.0.0.1');
}
`);
const clusterSpawnMs = Date.now();
const clusterChild = spawnHelper(clusterScript, ['start', '--hostname', '127.0.0.1', '--port', String(clusterPort), REPO]);
const clusterReadiness = await waitStatus(`http://127.0.0.1:${clusterPort}/login`, 10000);
const clusterSs = ssRaw(clusterPort);
const clusterPids = pidsInSs(clusterSs.stdout);
for (const pid of clusterPids) notePid(pid);

function caseFlippedPath(p) {
  const flipped = p.replace(/[a-zA-Z]/g, (c) => c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase());
  return flipped === p ? `${p}-case-variant` : flipped;
}
const caseFlippedRepo = caseFlippedPath(REPO);
const anchorScript = path.join(helperDir, 'next-shaped-anchor-decoy.mjs');
fs.writeFileSync(anchorScript, `import http from 'node:http';
const i=process.argv.indexOf('--port');
const port=Number(process.argv[i+1]);
http.createServer((q,s)=>{ if(q.url==='/login'){s.writeHead(200);s.end('anchor-decoy')}else{s.writeHead(404);s.end()} }).listen(port,'127.0.0.1');
setTimeout(()=>process.exit(0),300000);
`);
const anchorSpawnMs = Date.now();
const anchorChild = spawnHelper(anchorScript, ['start', '--hostname', '127.0.0.1', '--port', String(anchorPort), caseFlippedRepo]);
await new Promise((r) => setTimeout(r, 700));
const anchorReadiness = await fetchStatus(`http://127.0.0.1:${anchorPort}/login`);

const setup = {
  port,
  clusterPort,
  anchorPort,
  serverPid,
  serverReadiness,
  actualSpawnedAt,
  serverCommandLine: commandLineOf(serverPid),
  mainPortSs: ssRaw(port),
  ipv6DecoyPid: v6Child.pid,
  ipv6Readiness: v6Readiness,
  aliasPid: aliasChild.pid,
  aliasReadiness,
  aliasCommandLine: commandLineOf(aliasChild.pid),
  clusterMasterPid: clusterChild.pid,
  clusterReadiness,
  clusterPids,
  clusterSs,
  clusterFirstPidCommandLine: commandLineOf(clusterPids[0]),
  anchorPid: anchorChild.pid,
  anchorReadiness,
  anchorCommandLine: commandLineOf(anchorChild.pid),
  caseFlippedRepo
};
writeJson(path.join(OUT, 'setup.json'), setup);

function validProbeMatrix() {
  const probes = [];
  for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) {
    for (const valueKind of ['nonempty', 'empty']) probes.push({ key, valueKind, sawGuardEvidence: true, sawReadiness: false, leakedSecret: false });
  }
  return probes;
}
function makeLauncherArtifact(options) {
  const now = Date.now();
  const spawnedMs = options.spawnedMs ?? serverSpawnMs;
  const probesMs = options.probesMs ?? (spawnedMs - 30000);
  return {
    artifactType: 'server-launcher-attestation',
    schemaVersion: 1,
    syntheticDevelopmentEvidenceOnly: true,
    productionAuthorization: false,
    generatedAt: new Date(now).toISOString(),
    commitSha: args.pin,
    server: {
      pid: options.pid,
      host: options.host || '127.0.0.1',
      port: options.port || port,
      baseUrl: options.baseUrl || `http://127.0.0.1:${options.port || port}`,
      spawnedAt: new Date(spawnedMs).toISOString(),
      commandLine: options.commandLine || [process.execPath, nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)].join(' '),
      readinessStatusAtLaunch: options.readinessStatusAtLaunch ?? serverReadiness,
      buildId,
      serverLogPath: path.basename(serverLog)
    },
    spawnEnvironmentEvidence: {
      constructionMethod: 'independent adversarial validation fixture',
      controlledKeysPresentInParentEnv: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
      controlledKeysPresentInSpawnEnv: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
      controlledAbsenceByConstruction: true,
      operatorSetEnvKeys: [],
      operatorSetEnvValuesRedacted: true
    },
    negativeStartupProbes: {
      executedAt: new Date(probesMs).toISOString(),
      executor: 'independent adversarial validation fixture',
      exitCode: 0,
      probes: validProbeMatrix(),
      outputTail: 'schema-valid matrix constructed for emitter verification',
      allPassed: true
    },
    toolProvenance: {
      git: { path: GIT, sha256: shaFile(GIT) },
      node: process.execPath,
      nodeVersion: process.version
    }
  };
}
function refusalCategory(stderr) {
  const s = String(stderr || '').toLowerCase();
  if (s.includes('ambig') || s.includes('multiple')) return 'multiplicity';
  if (s.includes('socket') || s.includes('listener')) return 'socket-identity';
  if (s.includes('provenance') || s.includes('toolchain')) return 'provenance';
  if (s.includes('creation') || s.includes('pid-reuse')) return 'creation-time';
  if (s.includes('postdates server spawn') || s.includes('probe execution')) return 'probe-ordering';
  if (s.includes('network identity') || s.includes('literal loopback') || s.includes('hostname')) return 'network-identity';
  if (s.includes('checkout')) return 'checkout-anchor';
  return 'other-or-unclassified';
}

const modes = [
  'baseline-exact',
  'ancestor-pid',
  'missing-git-provenance',
  'provenance-nonexistent-path',
  'provenance-wrong-executable',
  'postspawn-ordering',
  'creation-after-claimed-spawn',
  'creation-before-claimed-spawn',
  'host-mismatch-ipv6-readiness',
  'host-mismatch-inverse-ipv4-readiness',
  'localhost-server-host-refusal',
  'localhost-baseurl-refusal',
  'wrong-loopback-alias-pid',
  'shared-socket-multi-pid',
  'case-flipped-checkout-anchor'
];
const results = [];
try {
  for (const mode of modes) {
    const out = path.join(OUT, `${mode}-emitted-attestation.json`);
    const forgedPath = path.join(OUT, `${mode}-launcher-input.json`);
    const now = Date.now();
    let recordedPid = serverPid;
    let recordedPort = port;
    let host = '127.0.0.1';
    let baseUrl = `http://127.0.0.1:${port}`;
    let spawnedMs = serverSpawnMs;
    let probesMs = serverSpawnMs - 30000;
    let readinessAtLaunch = serverReadiness;
    let setupNote = null;

    if (mode === 'ancestor-pid') recordedPid = process.pid;
    if (mode === 'postspawn-ordering') probesMs = serverSpawnMs + 30000;
    if (mode === 'creation-after-claimed-spawn') {
      spawnedMs = serverSpawnMs - 5 * 60000;
      probesMs = spawnedMs - 30000;
    }
    if (mode === 'creation-before-claimed-spawn') {
      const waitMs = 3300 - (Date.now() - serverSpawnMs);
      if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs + 100));
      spawnedMs = Date.now();
      probesMs = spawnedMs - 30000;
    }
    if (mode === 'host-mismatch-ipv6-readiness') baseUrl = `http://[::1]:${port}`;
    if (mode === 'host-mismatch-inverse-ipv4-readiness') {
      host = '[::1]';
      baseUrl = `http://127.0.0.1:${port}`;
    }
    if (mode === 'localhost-server-host-refusal') {
      host = 'localhost';
      baseUrl = `http://localhost:${port}`;
    }
    if (mode === 'localhost-baseurl-refusal') baseUrl = `http://localhost:${port}`;
    if (mode === 'wrong-loopback-alias-pid') {
      recordedPid = aliasChild.pid;
      spawnedMs = aliasSpawnMs;
      probesMs = aliasSpawnMs - 30000;
      setupNote = `alias listener pid ${aliasChild.pid} bound 127.0.0.2 while artifact claims 127.0.0.1; genuine server remains on exact tuple`;
    }
    if (mode === 'shared-socket-multi-pid') {
      recordedPid = clusterPids[0] || 0;
      recordedPort = clusterPort;
      baseUrl = `http://127.0.0.1:${clusterPort}`;
      spawnedMs = clusterSpawnMs;
      probesMs = clusterSpawnMs - 30000;
      readinessAtLaunch = clusterReadiness;
      setupNote = `cluster/shared-socket candidates in ss order: ${clusterPids.join(',')}; artifact records first pid ${recordedPid}`;
    }
    if (mode === 'case-flipped-checkout-anchor') {
      recordedPid = anchorChild.pid;
      recordedPort = anchorPort;
      baseUrl = `http://127.0.0.1:${anchorPort}`;
      spawnedMs = anchorSpawnMs;
      probesMs = anchorSpawnMs - 30000;
      readinessAtLaunch = anchorReadiness;
      setupNote = `anchor decoy pid ${anchorChild.pid} serves the exact tuple but its command line names case-flipped checkout path ${caseFlippedRepo}; posix exact-case anchoring must refuse`;
    }

    const launcher = makeLauncherArtifact({
      pid: recordedPid,
      port: recordedPort,
      host,
      baseUrl,
      spawnedMs,
      probesMs,
      readinessStatusAtLaunch: readinessAtLaunch
    });
    if (mode === 'missing-git-provenance') delete launcher.toolProvenance;
    if (mode === 'provenance-nonexistent-path') launcher.toolProvenance.git = { path: '/definitely/not-present/git', sha256: '0'.repeat(64) };
    if (mode === 'provenance-wrong-executable') launcher.toolProvenance.git = { path: SS, sha256: shaFile(SS) };
    writeJson(forgedPath, launcher);

    const run = runCapture(process.execPath, [
      EMITTER,
      '--pin', args.pin,
      '--launcher-attestation', forgedPath,
      '--out', out,
      '--git', GIT,
      '--ss', SS,
      '--getconf', GETCONF
    ], { timeout: 60000, cwd: REPO });

    const outputExists = fs.existsSync(out);
    let emitted = null;
    if (outputExists) {
      try { emitted = JSON.parse(fs.readFileSync(out, 'utf8')); } catch {}
    }
    const positive = mode === 'baseline-exact';
    let pass;
    if (positive) {
      pass = run.status === 0 && outputExists && emitted && emitted.readinessStatus === 200 && emitted.serverIdentityCorroboration && emitted.serverIdentityCorroboration.socketOwnerCreationTime && emitted.serverIdentityCorroboration.socketOwnerCreationTime.consistentWithLauncherSpawn === true;
    } else {
      pass = run.status !== 0 && !outputExists;
    }
    const detail = {
      mode,
      pass,
      expected: positive ? 'green exact-owner emission with non-null creation evidence' : 'fail-closed nonzero refusal with no emitted output',
      recordedPid,
      recordedPort,
      artifactHost: host,
      artifactBaseUrl: baseUrl,
      artifactSpawnedAt: launcher.server.spawnedAt,
      artifactProbesExecutedAt: launcher.negativeStartupProbes.executedAt,
      setupNote,
      exitCode: run.status,
      outputExists,
      refusalCategory: run.status === 0 ? null : refusalCategory(run.stderr),
      stdout: run.stdout,
      stderr: run.stderr,
      emittedArtifactSha256: outputExists ? shaFile(out) : null,
      emittedReadinessStatus: emitted ? emitted.readinessStatus : null,
      emittedCreationEvidence: emitted && emitted.serverIdentityCorroboration ? emitted.serverIdentityCorroboration.socketOwnerCreationTime : null,
      launcherInputSha256: shaFile(forgedPath),
      executedAt: new Date().toISOString()
    };
    writeJson(path.join(OUT, `${mode}-result.json`), detail);
    results.push({
      mode,
      pass,
      exitCode: run.status,
      outputExists,
      refusalCategory: detail.refusalCategory,
      emittedReadinessStatus: detail.emittedReadinessStatus
    });
  }
} finally {
  for (const pid of cleanupPids) killQuiet(pid);
  await new Promise((r) => setTimeout(r, 500));
}

const failed = results.filter((r) => r.pass === false);
const setupComplete = serverReadiness !== 0 && aliasReadiness !== 0 && clusterReadiness !== 0 && anchorReadiness !== 0 && clusterPids.length >= 2;
const summary = {
  artifactType: 'arman-linux-emitter-verification-summary',
  syntheticDevelopmentEvidenceOnly: true,
  generatedAt: new Date().toISOString(),
  pin: args.pin,
  repo: REPO,
  emitterSha256: shaFile(EMITTER),
  launcherSha256: shaFile(LAUNCHER),
  preflight,
  setupComplete,
  setup: {
    serverPid,
    serverReadiness,
    aliasPid: aliasChild.pid,
    aliasReadiness,
    clusterMasterPid: clusterChild.pid,
    clusterReadiness,
    clusterPids,
    anchorPid: anchorChild.pid,
    anchorReadiness,
    caseFlippedRepo,
    ipv6DecoyPid: v6Child.pid,
    ipv6Readiness: v6Readiness
  },
  total: results.length,
  passed: results.length - failed.length,
  failed: failed.length,
  results
};
writeJson(path.join(OUT, 'arman-linux-verification-summary.json'), summary);
console.log(JSON.stringify({ setupComplete, total: summary.total, passed: summary.passed, failed: summary.failed, results }, null, 1));
if (!setupComplete || failed.length !== 0) process.exit(1);
