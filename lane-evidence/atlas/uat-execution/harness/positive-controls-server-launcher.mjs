// positive-controls-server-launcher.mjs — direct positive controls for the server
// launcher (arman SL-G8 closure evidence: the launcher previously had no direct
// control suite; its behavior was only observable through the emitter).
//
// every control asserts fail-closed behavior. controls exercise the launcher's
// argument/construction validations, which run BEFORE any probe execution or
// server spawn — cheap, deterministic, no network.
//
// usage: node positive-controls-server-launcher.mjs
// exit 0 = all controls pass; exit 1 = at least one control failed.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';

const HARNESS = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const LAUNCHER = path.join(HARNESS, 'freeze-server-launcher.mjs');
const results = [];
function control(id, description, fn) {
  try {
    fn();
    results.push({ id, pass: true });
    console.log(`PASS ${id}: ${description}`);
  } catch (e) {
    results.push({ id, pass: false, detail: e.message });
    console.error(`FAIL ${id}: ${description} — ${e.message}`);
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'launcher-ctrl-'));
const REPO = path.resolve(HARNESS, '../../../..');
const head = spawnSync('git', ['-C', REPO, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
const GITEXE = process.platform === 'win32' ? 'C:\\Program Files\\Git\\cmd\\git.exe' : '/usr/bin/git';

function run(args) {
  const r = spawnSync(process.execPath, [LAUNCHER, ...args], { encoding: 'utf8', timeout: 30000, cwd: REPO });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '' };
}
function baseArgs(outName) {
  return ['--pin', head, '--port', '4299', '--out', path.join(scratch, outName), '--server-log', path.join(scratch, `${outName}.log`), '--git', GITEXE];
}

control('LA-C1', 'SL-G5: launcher refuses to run without explicit --git — no ambient fallback exists', () => {
  const args = baseArgs('c1.json').filter((a, i, arr) => arr[i - 1] !== '--git' && a !== '--git');
  const r = run(args);
  assert(r.status !== 0, 'launcher ran without explicit git — ambient fallback alive');
  assert(/ambient-PATH git is prohibited/.test(r.stderr), `refusal does not name the prohibition: ${r.stderr.slice(0, 160)}`);
});

control('LA-C2', 'SL-G5: launcher refuses relative --git path — ambient-resolution shape refused', () => {
  const r = run([...baseArgs('c2.json').slice(0, -1), 'git']);
  assert(r.status !== 0, 'relative git path accepted');
  assert(/absolute executable path/.test(r.stderr), `refusal does not name absolute-path doctrine: ${r.stderr.slice(0, 160)}`);
});

control('LA-C3', 'launcher refuses nonexistent --git executable', () => {
  // ORACLE-PORTABILITY-REPAIR (CTO R1 2026-12-19): the nonexistent-path oracle input
  // must be ABSOLUTE on the measuring platform — the win32 spelling is not absolute
  // on posix, where the launcher would refuse on relative-path basis instead of the
  // asserted nonexistent-path basis. posix equivalent primitive: absolute nonexistent
  // path. Asserted property identical: refusal with does-not-exist basis, rc nonzero.
  const nonexistentGit = process.platform === 'win32' ? 'C:\\nonexistent\\git.exe' : '/nonexistent-atlas-oracle-path/git';
  const r = run([...baseArgs('c3.json').slice(0, -1), nonexistentGit]);
  assert(r.status !== 0, 'nonexistent git executable accepted');
  assert(/does not exist/.test(r.stderr), `unexpected refusal basis: ${r.stderr.slice(0, 160)}`);
});

control('LA-C4', 'launcher refuses when output artifact already exists — fail-fast before any work (SL-G7)', () => {
  const out = path.join(scratch, 'c4.json');
  fs.writeFileSync(out, '{}');
  const r = run(baseArgs('c4.json'));
  assert(r.status !== 0, 'launcher proceeded with existing output');
  assert(/never overwrites|never overwritten/.test(r.stderr), `refusal does not name no-overwrite doctrine: ${r.stderr.slice(0, 160)}`);
});

control('LA-C5', 'launcher refuses controlled credential keys in --set-env — construction-level exclusion', () => {
  const r = run([...baseArgs('c5.json'), '--set-env', 'DATABASE_URL_SYSTEM=postgres://x']);
  assert(r.status !== 0, 'controlled key accepted into spawn env construction');
  assert(/controlled credential key/.test(r.stderr), `refusal does not name the construction rule: ${r.stderr.slice(0, 160)}`);
});

control('LA-C6', 'launcher refuses malformed --pin — exact-pin evidence requires exact shape', () => {
  const args = baseArgs('c6.json');
  args[1] = 'notasha';
  const r = run(args);
  assert(r.status !== 0, 'malformed pin accepted');
  assert(/pin/.test(r.stderr), `unexpected refusal basis: ${r.stderr.slice(0, 160)}`);
});

control('LA-C7', 'launcher refuses malformed --set-env pairs — key shape validated', () => {
  const r = run([...baseArgs('c7.json'), '--set-env', '1BAD=1']);
  assert(r.status !== 0, 'malformed env key accepted');
  assert(/malformed/.test(r.stderr), `unexpected refusal basis: ${r.stderr.slice(0, 160)}`);
});
control('LA-C8', 'WIT-F3 static: dotenv-loadable absence gate present, precondition-ordered before spawn, artifact-recorded', () => {
  const srcL = fs.readFileSync(LAUNCHER, 'utf8');
  for (const f of ['.env', '.env.local', '.env.production', '.env.production.local']) {
    assert(srcL.includes(`'${f}'`), `loadable set member ${f} missing from launcher gate`);
  }
  const gateIdx = srcL.indexOf('dotenv-loadable residue present in worktree root');
  const spawnIdx = srcL.indexOf('const child = spawn(');
  const probeIdx = srcL.indexOf('negative startup probes EXECUTED') >= 0 ? srcL.indexOf('probeRun = spawnSync') : -1;
  assert(gateIdx > 0, 'gate refusal text absent');
  assert(gateIdx < spawnIdx, 'gate is not positioned before the server spawn — residue could reach spawn');
  assert(probeIdx < 0 || gateIdx < probeIdx, 'gate is not precondition-ordered before the expensive probes');
  assert(/dotenvLoadableAbsenceVerified/.test(srcL), 'artifact does not record dotenv absence verification');
  assert(/fs\.existsSync\(path\.join\(REPO, f\)\)/.test(srcL), 'gate is not direct filesystem enumeration (git-ignore-independent)');
  assert(/never spawns into this state/.test(srcL), 'gate refusal does not carry fail-closed doctrine');
  // WIT-R2/R1 residuals: immediate pre-spawn re-enumeration + honest timing + measurement env
  assert(/enumerateDotenvResidue\(\)/.test(srcL), 'enumeration not factored — WIT-R2 repair absent');
  assert((srcL.match(/enumerateDotenvResidue\(\)/g) || []).length >= 3, 'enumeration must execute at least twice (precondition + immediate pre-spawn) plus definition');
  assert(/absentAtImmediatePreSpawnMeasurement/.test(srcL), 'honest pre-spawn timestamp semantics absent — WIT-R2 open');
  assert(!/absentAtSpawnTime/.test(srcL), 'false at-spawn claim still present — WIT-R2 open');
  assert(/GIT_CONFIG_NOSYSTEM/.test(srcL), 'launcher git measurement env absent — WIT-R1 open');
  assert(/--absolute-git-dir/.test(srcL), 'launcher repository identity verification absent — WIT-R1c open');
});


const passed = results.filter((r) => r.pass).length;
console.log(`\n${passed}/${results.length} controls pass`);
process.exit(passed === results.length ? 0 : 1);
