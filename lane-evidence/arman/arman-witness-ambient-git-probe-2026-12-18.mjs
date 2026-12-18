#!/usr/bin/env node
// Mechanical probe: current freeze-journal git witnesses resolve 'git' through ambient PATH.
// Constructs an isolated disposable repo, proves real residue exists, then reruns the
// exact shipped witness bytes with a controlled fake git earlier in PATH. Lane evidence only.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) { args[argv[i].slice(2)] = argv[i + 1]; i += 1; }
    else args._.push(argv[i]);
  }
  return args;
}
const args = parseArgs(process.argv.slice(2));
if (!args.out) throw new Error('--out <json> required');
const here = path.dirname(fileURLToPath(import.meta.url));
const canonJournal = path.resolve(here, '../atlas/uat-execution/harness/freeze-journal.mjs');
const journalBytes = fs.readFileSync(canonJournal);
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arman-witness-git-probe-'));
const repo = path.join(root, 'repo');
const harnessDir = path.join(repo, 'lane-evidence', 'atlas', 'uat-execution', 'harness');
fs.mkdirSync(harnessDir, { recursive: true });
const probeJournalScript = path.join(harnessDir, 'freeze-journal.mjs');
fs.writeFileSync(probeJournalScript, journalBytes);
fs.writeFileSync(path.join(repo, '.gitignore'), '*.log\n');

function run(cmd, argv, opts = {}) {
  const r = spawnSync(cmd, argv, { encoding: 'utf8', timeout: 30000, cwd: opts.cwd || repo, env: opts.env || process.env });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '', error: r.error ? r.error.message : null };
}
function shaFile(p) { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); }
function writeFakeGit(fakeDir) {
  fs.mkdirSync(fakeDir, { recursive: true });
  if (process.platform === 'win32') {
    const cs = path.join(fakeDir, 'FakeGit.cs');
    const exe = path.join(fakeDir, 'git.exe');
    fs.writeFileSync(cs, `using System;
class FakeGit {
  static int Main(string[] args) {
    string s = string.Join(" ", args);
    if (s.Contains("rev-parse")) { Console.WriteLine("0000000000000000000000000000000000000000"); return 0; }
    if (s.Contains("status") && s.Contains("--porcelain")) { return 0; }
    if (s.Contains("config") && s.Contains("core.autocrlf")) { Console.WriteLine("input"); return 0; }
    if (s.Contains("ls-files")) { return 0; }
    if (s.Contains(" show ")) { Console.Error.WriteLine("controlled fake git: show unavailable"); return 1; }
    return 0;
  }
}
`);
    const csc = 'C:/Windows/Microsoft.NET/Framework64/v4.0.30319/csc.exe';
    const c = run(csc, ['-nologo', `/out:${exe}`, cs], { cwd: fakeDir });
    if (c.status !== 0 || !fs.existsSync(exe)) throw new Error(`fake git compile failed: status=${c.status} error=${c.error} stdout=${c.stdout} stderr=${c.stderr}`);
    return exe;
  }
  const exe = path.join(fakeDir, 'git');
  fs.writeFileSync(exe, `#!/bin/sh
case "$*" in
  *rev-parse*) echo 0000000000000000000000000000000000000000; exit 0;;
  *status*--porcelain*) exit 0;;
  *config*core.autocrlf*) echo input; exit 0;;
  *ls-files*) exit 0;;
  *show*) echo 'controlled fake git: show unavailable' >&2; exit 1;;
esac
exit 0
`);
  fs.chmodSync(exe, 0o755);
  return exe;
}

const setup = [];
for (const [name, argv] of [
  ['git-init', ['init']],
  ['git-add', ['add', '.gitignore', 'lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs']],
  ['git-commit', ['-c', 'user.name=arman-probe', '-c', 'user.email=probe@example.invalid', 'commit', '-m', 'probe fixture']]
]) {
  const r = run('git', argv);
  setup.push({ name, ...r, stdout: r.stdout.slice(0, 500), stderr: r.stderr.slice(0, 500) });
  if (r.status !== 0) throw new Error(`${name} failed: ${r.stderr}`);
}
fs.writeFileSync(path.join(repo, 'residue.txt'), 'untracked residue the checkout-clean witness must not hide\n');
fs.writeFileSync(path.join(repo, 'hidden.log'), 'ignored residue hidden by pin-bound ignore rules\n');
const realIgnored = run('git', ['ls-files', '--others', '--ignored', '--exclude-standard', '--directory']);
const realStatus = run('git', ['status', '--porcelain']);
const realHead = run('git', ['rev-parse', 'HEAD']);

const fakeDir = path.join(root, 'fakebin');
const fakeGit = writeFakeGit(fakeDir);
const controlledEnv = { ...process.env, PATH: `${fakeDir}${path.delimiter}${process.env.PATH || ''}` };
const journalPath = path.join(root, 'freeze-journal.json');
const pin = '4d5fb191232258b5ee9a7cea54bb2a2f4ef45810';
const init = run(process.execPath, [probeJournalScript, 'init', '--file', journalPath, '--pin', pin, '--db', 'arman_witness_probe', '--run-id', crypto.randomUUID()], { env: controlledEnv });
const witness = run(process.execPath, [probeJournalScript, 'witness', '--file', journalPath, '--kind', 'checkout-clean'], { env: controlledEnv });
const autocrlf = run(process.execPath, [probeJournalScript, 'witness', '--file', journalPath, '--kind', 'autocrlf-input'], { env: controlledEnv });
const verify = run(process.execPath, [probeJournalScript, 'verify', '--file', journalPath], { env: controlledEnv });
const journal = fs.existsSync(journalPath) ? JSON.parse(fs.readFileSync(journalPath, 'utf8')) : null;
const checkoutEntry = journal?.entries?.find((e) => e.key === 'checkoutCleanAtStart') || null;
const autocrlfEntry = journal?.entries?.find((e) => e.key === 'autocrlfInputVerified') || null;
const realResidueVisible = /\?\? residue\.txt/.test(realStatus.stdout);
const checkoutDefect = realResidueVisible && checkoutEntry && checkoutEntry.value === true && checkoutEntry.witness?.observed?.dirtyFileCount === 0 && checkoutEntry.witness?.observed?.headSha === '0'.repeat(40);
const autocrlfDefect = autocrlfEntry && autocrlfEntry.value === true && autocrlfEntry.witness?.observed?.configValue === 'input' && autocrlfEntry.witness?.observed?.trackedFileCount === 0;
// XW-G1 control with the REAL git: after removing the visible residue, status is clean
// even though ignored hidden.log remains in the worktree. A fresh journal is required
// because journal keys are immutable by design.
try { fs.rmSync(path.join(repo, 'residue.txt'), { force: true }); } catch {}
const realStatusAfterVisibleResidueRemoval = run('git', ['status', '--porcelain']);
const realJournalPath = path.join(root, 'freeze-journal-real-git.json');
const realInit = run(process.execPath, [probeJournalScript, 'init', '--file', realJournalPath, '--pin', pin, '--db', 'arman_witness_probe_real', '--run-id', crypto.randomUUID()]);
const realWitness = run(process.execPath, [probeJournalScript, 'witness', '--file', realJournalPath, '--kind', 'checkout-clean']);
const realJournal = fs.existsSync(realJournalPath) ? JSON.parse(fs.readFileSync(realJournalPath, 'utf8')) : null;
const realCheckoutEntry = realJournal?.entries?.find((e) => e.key === 'checkoutCleanAtStart') || null;
const ignoredResidueVisible = /hidden\.log/.test(realIgnored.stdout);
const exactWorktreeDefect = ignoredResidueVisible && realStatusAfterVisibleResidueRemoval.stdout.trim() === '' && realCheckoutEntry && realCheckoutEntry.value === true;

const result = {
  artifactType: 'arman-witness-ambient-git-probe-result',
  generatedAt: new Date().toISOString(),
  canonJournalPath: 'lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs',
  canonJournalSha256: shaFile(canonJournal),
  platform: `${process.platform}/${process.arch}`,
  defectReproduced: checkoutDefect === true,
  checkoutCleanAmbientGitSubstitution: {
    realResidueVisible,
    realStatusStdout: realStatus.stdout,
    realHeadStdout: realHead.stdout.trim(),
    fakeGitPath: fakeGit,
    witnessExitCode: witness.status,
    witnessStdout: witness.stdout,
    witnessedValue: checkoutEntry ? checkoutEntry.value : null,
    witnessedObserved: checkoutEntry ? checkoutEntry.witness?.observed : null,
    interpretation: checkoutDefect ? 'real untracked residue existed, yet the exact witness bytes recorded checkoutCleanAtStart=true with zero dirty files and zero head because ambient PATH selected the controlled fake git' : 'defect shape not reproduced'
  },
  exactWorktreeIgnoredResidue: {
    ignoredResidueVisible,
    realIgnoredStdout: realIgnored.stdout,
    realStatusAfterVisibleResidueRemoval: realStatusAfterVisibleResidueRemoval.stdout,
    witnessExitCode: realWitness.status,
    witnessStdout: realWitness.stdout,
    witnessedValue: realCheckoutEntry ? realCheckoutEntry.value : null,
    witnessedObserved: realCheckoutEntry ? realCheckoutEntry.witness?.observed : null,
    defectReproduced: exactWorktreeDefect === true,
    interpretation: exactWorktreeDefect ? 'real git status was clean only because pin-bound ignore rules hid hidden.log; the witness nevertheless records checkoutCleanAtStart=true with no exact-worktree qualification' : 'exact-worktree defect shape not reproduced'
  },
  autocrlfAmbientGitSubstitution: {
    witnessExitCode: autocrlf.status,
    witnessStdout: autocrlf.stdout,
    witnessedValue: autocrlfEntry ? autocrlfEntry.value : null,
    witnessedObserved: autocrlfEntry ? autocrlfEntry.witness?.observed : null,
    defectCorroborated: autocrlfDefect === true
  },
  journalVerify: { status: verify.status, stdout: verify.stdout, stderr: verify.stderr },
  init: { status: init.status, stdout: init.stdout, stderr: init.stderr },
  setup,
  stderrBounded: { witness: witness.stderr.slice(-2000), autocrlf: autocrlf.stderr.slice(-2000) }
};
fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
fs.writeFileSync(args.out, JSON.stringify(result, null, 1));
try { fs.rmSync(root, { recursive: true, force: true }); } catch {}
console.log(JSON.stringify({ defectReproduced: result.defectReproduced, autocrlfDefectCorroborated: result.autocrlfAmbientGitSubstitution.defectCorroborated, exactWorktreeDefectReproduced: result.exactWorktreeIgnoredResidue.defectReproduced, out: args.out }, null, 1));
if (!result.defectReproduced) process.exit(1);
