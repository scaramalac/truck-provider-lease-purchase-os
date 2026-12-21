#!/usr/bin/env node
// Probe: server-app-env witness is not bound to any server process/artifact.
// Exact copied freeze-journal bytes are invoked in a disposable fixture with no server running.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CANON = path.resolve(HERE, '..', '..');
const SRC = path.join(CANON, 'lane-evidence', 'atlas', 'uat-execution', 'harness', 'freeze-journal.mjs');
const sourceBytes = fs.readFileSync(SRC);
const sourceSha256 = crypto.createHash('sha256').update(sourceBytes).digest('hex');
const gitExe = process.platform === 'win32' ? 'C:\\Program Files\\Git\\cmd\\git.exe' : '/usr/bin/git';

function runGit(argv, cwd) {
  const r = spawnSync(gitExe, argv, { cwd, encoding: 'utf8', timeout: 30000 });
  if (r.status !== 0) throw new Error(`git ${argv.join(' ')} failed: ${(r.stderr || '').slice(0, 200)}`);
  return (r.stdout || '').trim();
}

function setup() {
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'arman-server-app-env-probe-'));
  const root = path.join(sandbox, 'repo');
  const harness = path.join(root, 'lane-evidence', 'atlas', 'uat-execution', 'harness');
  fs.mkdirSync(harness, { recursive: true });
  const journalScript = path.join(harness, 'freeze-journal.mjs');
  fs.writeFileSync(journalScript, sourceBytes);
  fs.writeFileSync(path.join(root, 'tracked.txt'), 'tracked\n');
  runGit(['init', '-q'], root);
  runGit(['config', 'user.email', 'arman-probe@example.invalid'], root);
  runGit(['config', 'user.name', 'arman-probe'], root);
  runGit(['add', '.'], root);
  runGit(['commit', '-qm', 'fixture'], root);
  return { sandbox, root, journalScript, head: runGit(['rev-parse', 'HEAD'], root) };
}

function invoke(fx, appEnv) {
  const journalFile = path.join(fx.sandbox, `journal-${appEnv || 'unset'}.json`);
  const init = spawnSync(process.execPath, [fx.journalScript, 'init', '--file', journalFile, '--pin', fx.head, '--db', 'probe_db', '--run-id', crypto.randomUUID()], { cwd: fx.root, encoding: 'utf8' });
  const env = { ...process.env };
  delete env.APP_ENV;
  if (appEnv) env.APP_ENV = appEnv;
  const r = spawnSync(process.execPath, [fx.journalScript, 'witness', '--file', journalFile, '--kind', 'server-app-env'], { cwd: fx.root, encoding: 'utf8', env });
  const journal = JSON.parse(fs.readFileSync(journalFile, 'utf8'));
  return {
    initStatus: init.status,
    witnessStatus: r.status,
    shellAppEnv: appEnv || null,
    entryValue: journal.entries?.[0]?.value ?? null,
    witnessType: journal.entries?.[0]?.witness?.type || null,
    witnessCommand: journal.entries?.[0]?.witness?.command || null,
    noServerProcessLaunched: true,
    noLauncherAttestationConsulted: true,
    stderr: (r.stderr || '').slice(0, 200)
  };
}

const fx = setup();
const cases = [invoke(fx, 'production'), invoke(fx, 'test'), invoke(fx, null)];
const output = {
  generatedAt: new Date().toISOString(),
  probe: 'server-app-env unbound witness probe — exact copied freeze-journal bytes',
  sourceSha256,
  sandbox: fx.sandbox,
  cases,
  reproductionSummary: 'all invocations record a machine serverAppEnv fact even though no server was launched and no launcher/server artifact is consulted'
};
const outPath = path.join(HERE, 'arman-server-app-env-unbound-probe-output-2026-12-18.json');
fs.writeFileSync(outPath, JSON.stringify(output, null, 1));
console.log(JSON.stringify({ outPath, values: cases.map((c) => c.entryValue), sourceSha256 }, null, 1));
