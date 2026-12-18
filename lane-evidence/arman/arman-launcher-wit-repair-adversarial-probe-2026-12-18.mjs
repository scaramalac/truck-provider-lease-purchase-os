#!/usr/bin/env node
// Arman adversarial probe for the WIT-F3 launcher repair, exact shipped bytes.
// Uses disposable fixture repositories with controlled stub probe/server executables.
// The fixture proves launcher control-flow and evidence semantics only; it is not a
// real Next.js positive certification probe.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CANON = path.resolve(HERE, '..', '..');
const SRC = path.join(CANON, 'lane-evidence', 'atlas', 'uat-execution', 'harness', 'freeze-server-launcher.mjs');
const sourceBytes = fs.readFileSync(SRC);
const sourceSha256 = crypto.createHash('sha256').update(sourceBytes).digest('hex');
const gitExe = process.platform === 'win32' ? 'C:\\Program Files\\Git\\cmd\\git.exe' : '/usr/bin/git';
if (!fs.existsSync(gitExe)) throw new Error(`git executable not found at ${gitExe}`);

function runGit(argv, cwd, extraEnv = {}) {
  const r = spawnSync(gitExe, argv, { cwd, encoding: 'utf8', timeout: 30000, env: { ...process.env, ...extraEnv } });
  if (r.status !== 0) throw new Error(`git ${argv.join(' ')} failed in ${cwd}: ${(r.stderr || '').slice(0, 300)}`);
  return (r.stdout || '').trim();
}

function writeFixtureServer(file) {
  fs.writeFileSync(file, `const http = require('node:http');\nconst portIx = process.argv.indexOf('--port');\nconst hostIx = process.argv.indexOf('--hostname');\nconst port = Number(process.argv[portIx + 1]);\nconst host = process.argv[hostIx + 1] || '127.0.0.1';\nhttp.createServer((req, res) => { res.statusCode = 200; res.end('fixture-ok'); }).listen(port, host);\n`);
}

function writeFixtureProbeCli(file, { createEnvDuringProbe = false } = {}) {
  const probes = [];
  for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) {
    for (const valueKind of ['nonempty', 'empty']) probes.push({ key, valueKind, sawGuardEvidence: true, sawReadiness: false, leakedSecret: false });
  }
  fs.writeFileSync(file, `import fs from 'node:fs';\nimport path from 'node:path';\nfs.writeFileSync(path.join(process.cwd(), 'probe-executed.marker'), 'yes\\n');\n${createEnvDuringProbe ? "fs.writeFileSync(path.join(process.cwd(), '.env'), 'DATABASE_URL_SYSTEM=runtime-injected-probe\\n');\n" : ''}console.log(JSON.stringify({ probes: ${JSON.stringify(probes)} }));\n`);
}

function setupLauncherFixture({ postCommitFiles = {}, createEnvDuringProbe = false } = {}) {
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'arman-launcher-wit-probe-'));
  const root = path.join(sandbox, 'repo');
  const harness = path.join(root, 'lane-evidence', 'atlas', 'uat-execution', 'harness');
  fs.mkdirSync(harness, { recursive: true });
  const launcherScript = path.join(harness, 'freeze-server-launcher.mjs');
  fs.writeFileSync(launcherScript, sourceBytes);
  fs.mkdirSync(path.join(root, '.next'), { recursive: true });
  fs.writeFileSync(path.join(root, '.next', 'BUILD_ID'), 'fixture-build\n');
  fs.mkdirSync(path.join(root, 'node_modules', 'tsx', 'dist'), { recursive: true });
  writeFixtureProbeCli(path.join(root, 'node_modules', 'tsx', 'dist', 'cli.mjs'), { createEnvDuringProbe });
  fs.mkdirSync(path.join(root, 'node_modules', 'next', 'dist', 'bin'), { recursive: true });
  writeFixtureServer(path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next'));
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  fs.writeFileSync(path.join(root, 'scripts', 'check-request-server-env.ts'), '// fixture placeholder — cli stub emits controlled probe json\n');
  for (const [rel, content] of Object.entries(postCommitFiles)) {
    const abs = path.join(root, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content);
  }
  runGit(['init', '-q'], root);
  runGit(['config', 'user.email', 'arman-probe@example.invalid'], root);
  runGit(['config', 'user.name', 'arman-probe'], root);
  runGit(['config', 'core.autocrlf', 'false'], root);
  runGit(['add', '.'], root);
  runGit(['commit', '-qm', 'fixture'], root);
  const head = runGit(['rev-parse', 'HEAD'], root);
  return { sandbox, root, launcherScript, head };
}

function invokeLauncher(fx, { pin = fx.head, extraEnv = {}, setEnv = [], port = 47000 + Math.floor(Math.random() * 1000) } = {}) {
  const out = path.join(fx.sandbox, `launcher-${crypto.randomUUID()}.json`);
  const log = path.join(fx.sandbox, `server-${crypto.randomUUID()}.log`);
  const r = spawnSync(process.execPath, [
    fx.launcherScript,
    '--pin', pin,
    '--port', String(port),
    '--out', out,
    '--server-log', log,
    '--git', gitExe
  ].concat(setEnv.flatMap((pair) => ['--set-env', pair])), { cwd: fx.root, encoding: 'utf8', timeout: 90000, env: { ...process.env, ...extraEnv } });
  let artifact = null;
  if (fs.existsSync(out)) {
    try { artifact = JSON.parse(fs.readFileSync(out, 'utf8')); } catch { artifact = null; }
  }
  if (artifact?.server?.pid) {
    try { process.kill(artifact.server.pid); } catch { /* already gone */ }
  }
  return {
    status: r.status,
    stdout: (r.stdout || '').trim(),
    stderr: (r.stderr || '').trim(),
    outPath: out,
    artifact,
    probeExecuted: fs.existsSync(path.join(fx.root, 'probe-executed.marker')),
    envFilePresentAfter: fs.existsSync(path.join(fx.root, '.env')),
    head: fx.head,
    pin,
    port
  };
}

const results = [];
function record(name, objective, outcome, details) {
  results.push({ name, objective, outcome, details });
}

// Fixture positive: no production-loadable dotenv residue should pass the gate and emit.
{
  const fx = setupLauncherFixture();
  const r = invokeLauncher(fx);
  const a = r.artifact;
  record('launcher-fixture-positive', 'fixture positive emits with dotenv absence evidence', (r.status === 0 && (a?.dotenvLoadableAbsenceVerified?.absentAtImmediatePreSpawnMeasurement === true || a?.dotenvLoadableAbsenceVerified?.absentAtSpawnTime === true)) ? 'PASS' : 'FAIL', {
    sandbox: fx.sandbox, status: r.status, stderr: r.stderr.slice(0, 260), artifactCommit: a?.commitSha || null,
    dotenvEvidence: a?.dotenvLoadableAbsenceVerified || null, probeExecuted: r.probeExecuted, serverPid: a?.server?.pid || null
  });
}

// Negative precondition: each exact production-loadable dotenv member refuses before probe execution.
for (const f of ['.env', '.env.local', '.env.production', '.env.production.local']) {
  const fx = setupLauncherFixture({ postCommitFiles: { [f]: 'DATABASE_URL_SYSTEM=probe\n' } });
  const r = invokeLauncher(fx);
  record(`launcher-dotenv-${f}-precondition`, `${f} refuses before probes/spawn`, r.status !== 0 && r.stderr.includes(f) && r.probeExecuted === false && !fs.existsSync(r.outPath) ? 'PASS' : 'FAIL', {
    sandbox: fx.sandbox, status: r.status, stderr: r.stderr.slice(0, 320), probeExecuted: r.probeExecuted, artifactWritten: fs.existsSync(r.outPath)
  });
}

// Exactness control: legitimate pin-tracked .env.example is not in the production-loadable set and must not refuse.
{
  const fx = setupLauncherFixture({ postCommitFiles: { '.env.example': 'DATABASE_URL_SYSTEM=example\n' } });
  const r = invokeLauncher(fx);
  record('launcher-env-example-exactness', '.env.example does not trip the exact production-loadable gate', r.status === 0 ? 'PASS' : 'FAIL', {
    sandbox: fx.sandbox, status: r.status, stderr: r.stderr.slice(0, 260)
  });
}

// Adversarial race/semantic residual: create .env during the probe phase, after the precondition
// but before server spawn. Current artifact labels absence as at-spawn-time even though residue exists then.
{
  const fx = setupLauncherFixture({ createEnvDuringProbe: true });
  const r = invokeLauncher(fx);
  const a = r.artifact;
  const falseAtSpawnClaim = r.status === 0 && r.envFilePresentAfter === true && a?.dotenvLoadableAbsenceVerified?.absentAtSpawnTime === true;
  record('launcher-dotenv-race-before-spawn', 'dotenv created after precondition but before spawn must not emit/claim absent at spawn time', falseAtSpawnClaim ? 'FAIL' : 'PASS', {
    sandbox: fx.sandbox,
    status: r.status,
    stderr: r.stderr.slice(0, 260),
    envFilePresentAfter: r.envFilePresentAfter,
    probeExecuted: r.probeExecuted,
    artifactWritten: Boolean(a),
    absentAtSpawnTimeClaim: a?.dotenvLoadableAbsenceVerified?.absentAtSpawnTime ?? null,
    artifactServerSpawnedAt: a?.server?.spawnedAt || null,
    interpretation: falseAtSpawnClaim
      ? 'launcher emitted rc0; .env was created by the probe phase before spawn and exists afterward, yet artifact claims absentAtSpawnTime=true'
      : 'launcher refused or honestly did not claim at-spawn absence'
  });
}


// Critical exact-set residual: the gate assumes production mode, but launcher accepts
// NODE_ENV=test/development through operator --set-env. Next preserves a preexisting
// NODE_ENV for `next start`, and @next/env then loads the mode-specific dotenv set.
{
  const fx = setupLauncherFixture({ postCommitFiles: { '.env.test': 'DATABASE_URL_SYSTEM=test-mode-probe\n' } });
  const r = invokeLauncher(fx, { setEnv: ['NODE_ENV=test'] });
  const emitted = r.status === 0 && Boolean(r.artifact) && (r.artifact?.dotenvLoadableAbsenceVerified?.absentAtImmediatePreSpawnMeasurement === true || r.artifact?.dotenvLoadableAbsenceVerified?.absentAtSpawnTime === true);
  record('launcher-nodeenv-test-dotenv-set-bypass', 'production-only dotenv gate must not be bypassable by NODE_ENV=test and .env.test', emitted ? 'FAIL' : 'PASS', {
    sandbox: fx.sandbox,
    status: r.status,
    stderr: r.stderr.slice(0, 260),
    artifactWritten: Boolean(r.artifact),
    checkedSet: r.artifact?.dotenvLoadableAbsenceVerified?.checkedSet || null,
    envTestPresent: fs.existsSync(path.join(fx.root, '.env.test')),
    emittedGreenShaped: emitted,
    dotenvTestResidue: '.env.test',
    operatorSetEnvKeys: r.artifact?.spawnEnvironmentEvidence?.operatorSetEnvKeys || null,
    interpretation: emitted
      ? 'launcher emitted rc0: .env.test was outside the hardcoded production gate even though NODE_ENV=test makes it exactly loadable by @next/env'
      : 'launcher refused or otherwise did not emit the bypassed artifact'
  });
}

// Critical inherited-environment residual: GIT_DIR redirection makes explicit git measure another repository.
{
  const fx = setupLauncherFixture();
  const foreignSandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'arman-launcher-foreign-git-'));
  const foreign = path.join(foreignSandbox, 'foreign');
  fs.mkdirSync(foreign, { recursive: true });
  fs.writeFileSync(path.join(foreign, 'foreign.txt'), 'foreign\n');
  runGit(['init', '-q'], foreign);
  runGit(['config', 'user.email', 'arman-probe@example.invalid'], foreign);
  runGit(['config', 'user.name', 'arman-probe'], foreign);
  runGit(['add', '.'], foreign);
  runGit(['commit', '-qm', 'foreign'], foreign);
  const foreignHead = runGit(['rev-parse', 'HEAD'], foreign);
  const extraEnv = { GIT_DIR: path.join(foreign, '.git') };
  const r = invokeLauncher(fx, { pin: foreignHead, extraEnv });
  const substituted = r.status === 0 && r.artifact?.commitSha === foreignHead && fx.head !== foreignHead;
  record('launcher-git-dir-environment-substitution', 'inherited GIT_DIR must not redirect pin measurement to another repository', substituted ? 'FAIL' : 'PASS', {
    sandbox: fx.sandbox,
    foreignSandbox,
    fixtureHead: fx.head,
    foreignHead,
    status: r.status,
    artifactCommitSha: r.artifact?.commitSha || null,
    stderr: r.stderr.slice(0, 300),
    interpretation: substituted
      ? 'launcher emitted green fixture artifact pinned to foreign HEAD because inherited GIT_DIR redirected explicit git rev-parse'
      : 'launcher refused or did not bind foreign head'
  });
}

const output = {
  generatedAt: new Date().toISOString(),
  probe: 'arman WIT-F3 launcher repair adversarial probe — exact copied launcher bytes; fixture control-flow only, not real Next certification',
  platform: process.platform,
  node: process.version,
  source: 'lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs',
  sourceSha256,
  gitExe,
  results,
  passCount: results.filter((r) => r.outcome === 'PASS').length,
  failCount: results.filter((r) => r.outcome === 'FAIL').length
};
const outPath = path.join(HERE, 'arman-launcher-wit-repair-adversarial-probe-output-2026-12-18.json');
fs.writeFileSync(outPath, JSON.stringify(output, null, 1));
console.log(JSON.stringify({ passCount: output.passCount, failCount: output.failCount, outPath, sourceSha256 }, null, 1));
