// positive-controls-env-attestation.mjs — positive controls for the environment
// attestation emitter v3 (launcher architecture + arman SL-G1..G9 closure evidence).
//
// every control asserts fail-closed behavior: the machinery must REFUSE in exactly
// the adversarial/degraded conditions the reviews reproduced. a control that passes
// vacuously is itself a failure.
//
// usage: node positive-controls-env-attestation.mjs
// exit 0 = all controls pass; exit 1 = at least one control failed.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const HARNESS = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const EMITTER = path.join(HARNESS, 'emit-environment-attestation.mjs');
const results = [];
function control(id, description, fn) {
  try {
    fn();
    results.push({ id, description, pass: true });
    console.log(`PASS ${id}: ${description}`);
  } catch (e) {
    results.push({ id, description, pass: false, detail: e.message });
    console.error(`FAIL ${id}: ${description} — ${e.message}`);
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'env-att-ctrl-'));
const REPO = path.resolve(HARNESS, '../../../..');
const head = spawnSync('git', ['-C', REPO, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
const GITEXE = process.platform === 'win32' ? 'C:\\Program Files\\Git\\cmd\\git.exe' : '/usr/bin/git';
const PSEXE = process.platform === 'win32' ? 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe' : '/usr/bin/ss';
if (!fs.existsSync(GITEXE)) throw new Error(`control host git not at ${GITEXE}`);
if (!fs.existsSync(PSEXE)) throw new Error(`control host inspection executable not at ${PSEXE}`);
const liveBuildId = fs.readFileSync(path.join(REPO, '.next', 'BUILD_ID'), 'utf8').trim();
const psArgs = process.platform === 'win32' ? ['--powershell', PSEXE] : ['--ss', PSEXE];

function run(args) {
  const r = spawnSync(process.execPath, [EMITTER, ...args], { encoding: 'utf8', timeout: 60000 });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '' };
}
let fixtureCounter = 0;
function fixtureLauncher(mutate) {
  fixtureCounter++;
  const now = Date.now();
  const validProbes = [];
  for (const key of ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL']) {
    for (const valueKind of ['nonempty', 'empty']) {
      validProbes.push({ key, valueKind, sawGuardEvidence: true, sawReadiness: false, leakedSecret: false });
    }
  }
  const base = {
    artifactType: 'server-launcher-attestation',
    schemaVersion: 1,
    commitSha: head,
    generatedAt: new Date(now - 5 * 60000).toISOString(),
    server: {
      pid: 99999999, // certainly-dead pid — socket corroboration refuses unless mutated
      host: '127.0.0.1',
      port: 4199,
      baseUrl: 'http://127.0.0.1:4199',
      spawnedAt: new Date(now - 4 * 60000).toISOString(),
      buildId: liveBuildId,
      commandLine: 'node next start --hostname 127.0.0.1 --port 4199',
      readinessStatusAtLaunch: 200
    },
    spawnEnvironmentEvidence: {
      controlledKeysPresentInSpawnEnv: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
      controlledAbsenceByConstruction: true
    },
    negativeStartupProbes: {
      executedAt: new Date(now - 5 * 60000 + 30000).toISOString(),
      exitCode: 0,
      allPassed: true,
      probes: validProbes
    },
    toolProvenance: { git: { path: GITEXE, sha256: 'x'.repeat(64) } }
  };
  if (mutate) mutate(base);
  const file = path.join(scratch, `fixture-launcher-${fixtureCounter}.json`);
  fs.writeFileSync(file, JSON.stringify(base, null, 1));
  return file;
}
function emitterArgs(launcherFile, outName) {
  return ['--pin', head, '--launcher-attestation', launcherFile, '--out', path.join(scratch, outName), '--git', GITEXE, ...psArgs];
}

control('EA-C1', 'emitter refuses ambient-PATH git — explicit executable mandatory', () => {
  const f = fixtureLauncher();
  const r = run(['--pin', head, '--launcher-attestation', f, '--out', path.join(scratch, 'c1.json'), '--git', 'git', ...psArgs]);
  assert(r.status !== 0, 'ambient git accepted');
  assert(/absolute executable path/.test(r.stderr), `refusal does not name the absolute-path doctrine: ${r.stderr.slice(0, 160)}`);
});

control('EA-C2', 'emitter refuses overwrite of an existing attestation — atomic no-overwrite (SL-G7)', () => {
  const f = fixtureLauncher();
  const out = path.join(scratch, 'c2.json');
  fs.writeFileSync(out, '{}');
  const r = run(emitterArgs(f, 'c2.json'));
  assert(r.status !== 0, 'emission overwrote existing evidence');
  assert(/never overwrites/.test(r.stderr), `refusal does not name the no-overwrite doctrine: ${r.stderr.slice(0, 160)}`);
});

control('EA-C3', 'emitter refuses forged artifactType — wrong-class source', () => {
  const f = fixtureLauncher((d) => { d.artifactType = 'deployment-attestation'; });
  const r = run(emitterArgs(f, 'c3.json'));
  assert(r.status !== 0, 'foreign artifact accepted as launcher attestation');
  assert(/artifactType/.test(r.stderr), `refusal does not name artifactType: ${r.stderr.slice(0, 160)}`);
});

control('EA-C4', 'emitter refuses source artifact pinned to a different commit', () => {
  const f = fixtureLauncher((d) => { d.commitSha = '0'.repeat(40); });
  const r = run(emitterArgs(f, 'c4.json'));
  assert(r.status !== 0, 'cross-commit source accepted');
  assert(/exact pin|!= pin/.test(r.stderr), `refusal does not name pin equality: ${r.stderr.slice(0, 160)}`);
});

control('EA-C5', 'SL-G2: emitter refuses incomplete probe matrix — one probe record is not execution evidence', () => {
  // arman's exact reproduction vector: the forged artifact carried only one probe record
  const f = fixtureLauncher((d) => { d.negativeStartupProbes.probes = [d.negativeStartupProbes.probes[0]]; });
  const r = run(emitterArgs(f, 'c5.json'));
  assert(r.status !== 0, 'single-probe artifact passed matrix validation — SL-G2 reproduction open');
  assert(/missing required probe cell/.test(r.stderr), `refusal does not name the matrix incompleteness: ${r.stderr.slice(0, 160)}`);
});

control('EA-C5b', 'SL-G2: emitter refuses duplicate probe cells — substitution surface closed', () => {
  const f = fixtureLauncher((d) => {
    d.negativeStartupProbes.probes.push({ ...d.negativeStartupProbes.probes[0] });
  });
  const r = run(emitterArgs(f, 'c5b.json'));
  assert(r.status !== 0, 'duplicate probe cell accepted');
  assert(/duplicate probe cell/.test(r.stderr), `refusal does not name duplication: ${r.stderr.slice(0, 160)}`);
});

control('EA-C5c', 'SL-G2: emitter refuses probe readiness=true — fail-closed startup violation surfaced', () => {
  const f = fixtureLauncher((d) => { d.negativeStartupProbes.probes[0].sawReadiness = true; });
  const r = run(emitterArgs(f, 'c5c.json'));
  assert(r.status !== 0, 'probe that became ready under controlled credentials accepted');
  assert(/READY/.test(r.stderr), `refusal does not name the readiness violation: ${r.stderr.slice(0, 160)}`);
});

control('EA-C5d', 'SL-G2: emitter refuses nonzero probe exit code', () => {
  const f = fixtureLauncher((d) => { d.negativeStartupProbes.exitCode = 1; });
  const r = run(emitterArgs(f, 'c5d.json'));
  assert(r.status !== 0, 'failed probe execution accepted as passing');
  assert(/exit code/.test(r.stderr), `refusal does not name exit code: ${r.stderr.slice(0, 160)}`);
});

control('EA-C6', 'SL-G4: emitter refuses controlled-absence assertion inconsistent with per-key evidence', () => {
  const f = fixtureLauncher((d) => { d.spawnEnvironmentEvidence.controlledKeysPresentInSpawnEnv.DATABASE_URL_SYSTEM = true; });
  const r = run(emitterArgs(f, 'c6.json'));
  assert(r.status !== 0, 'inconsistent controlled evidence accepted');
  assert(/inconsistent|controlled credential present/.test(r.stderr), `refusal does not name consistency: ${r.stderr.slice(0, 160)}`);
});

control('EA-C7', 'SL-G1: emitter refuses when no listener socket exists — socket-ownership binding mandatory', () => {
  const f = fixtureLauncher(); // dead pid, no listener on fixture port 4199
  const r = run(emitterArgs(f, 'c7.json'));
  assert(r.status !== 0, 'attestation emitted without socket ownership verification');
  assert(/no loopback listener socket|not the launcher-recorded pid/.test(r.stderr), `refusal does not name socket ownership: ${r.stderr.slice(0, 160)}`);
});

control('EA-C8', 'emitter refuses mixed-identity source — baseUrl not binding the recorded port', () => {
  const f = fixtureLauncher((d) => { d.server.baseUrl = 'http://127.0.0.1:5555'; });
  const r = run(emitterArgs(f, 'c8.json'));
  assert(r.status !== 0, 'mixed-identity artifact accepted');
  assert(/does not bind the recorded port|mixed-identity/.test(r.stderr), `refusal does not name the identity doctrine: ${r.stderr.slice(0, 160)}`);
});

control('EA-C9', 'emitter refuses wrong-pin checkout even with valid artifacts — exact-pin evidence only', () => {
  const f = fixtureLauncher();
  const wrongPin = crypto.createHash('sha256').update('not-the-pin').digest('hex').slice(0, 40);
  const r = run(['--pin', wrongPin, '--launcher-attestation', f, '--out', path.join(scratch, 'c9.json'), '--git', GITEXE, ...psArgs]);
  assert(r.status !== 0, 'off-pin emission accepted');
  assert(/exact-pin|!= pin/.test(r.stderr), `refusal does not name exact-pin doctrine: ${r.stderr.slice(0, 160)}`);
});

control('EA-C10', 'emitter refuses launcher artifact missing per-key spawn presence — never defaulted', () => {
  const f = fixtureLauncher((d) => { delete d.spawnEnvironmentEvidence.controlledKeysPresentInSpawnEnv.MIGRATION_DATABASE_URL; });
  const r = run(emitterArgs(f, 'c10.json'));
  assert(r.status !== 0, 'missing per-key presence silently defaulted');
  assert(/per-key presence|transcription impossible/.test(r.stderr), `unexpected refusal basis: ${r.stderr.slice(0, 160)}`);
});

control('EA-C11', 'SL-G3: emitter refuses forged buildId — build identity measured live, never transcribed', () => {
  // arman's reproduction carried buildId "forged-decoy-build" into the emitted artifact
  const f = fixtureLauncher((d) => { d.server.buildId = 'forged-decoy-build'; });
  const r = run(emitterArgs(f, 'c11.json'));
  assert(r.status !== 0, 'forged build identity transcribed — SL-G3 reproduction open');
  assert(/BUILD_ID|build identity/.test(r.stderr), `refusal does not name live build measurement: ${r.stderr.slice(0, 160)}`);
});

control('EA-C12', 'SL-G5: emitter refuses launcher artifact produced through ambient-PATH git', () => {
  const f = fixtureLauncher((d) => { d.toolProvenance.git = { path: 'git', ambientPathFallback: true }; });
  const r = run(emitterArgs(f, 'c12.json'));
  assert(r.status !== 0, 'ambient-git launcher artifact accepted — degraded provenance laundered');
  assert(/ambient-PATH git/.test(r.stderr), `refusal does not name the ambient-git doctrine: ${r.stderr.slice(0, 160)}`);
});

control('EA-C13', 'SL-G9: emitter refuses stale launcher artifact beyond the freshness window', () => {
  const f = fixtureLauncher((d) => {
    const stale = Date.now() - 10 * 3600000; // 10 hours old
    d.server.spawnedAt = new Date(stale).toISOString();
    d.negativeStartupProbes.executedAt = new Date(stale - 30000).toISOString();
  });
  const r = run(emitterArgs(f, 'c13.json'));
  assert(r.status !== 0, 'stale launcher artifact accepted — structural reuse surface open');
  assert(/minutes old|stale/.test(r.stderr), `refusal does not name freshness: ${r.stderr.slice(0, 160)}`);
});

control('EA-C14', 'SL-G3: emitter refuses inverted probe/spawn ordering — probes must precede server launch', () => {
  const f = fixtureLauncher((d) => {
    d.negativeStartupProbes.executedAt = new Date(Date.now()).toISOString(); // probes AFTER spawn
  });
  const r = run(emitterArgs(f, 'c14.json'));
  assert(r.status !== 0, 'post-spawn probe execution accepted — ordering evidence meaningless');
  assert(/ordering|postdates/.test(r.stderr), `refusal does not name ordering: ${r.stderr.slice(0, 160)}`);
});

control('EA-C15', 'SL-G6: emitter refuses ambient process-inspection executable', () => {
  const f = fixtureLauncher();
  const r = run(['--pin', head, '--launcher-attestation', f, '--out', path.join(scratch, 'c15.json'), '--git', GITEXE, '--powershell', 'powershell']);
  assert(r.status !== 0, 'ambient powershell accepted');
  assert(/absolute executable path/.test(r.stderr), `refusal does not name the explicit-executable doctrine: ${r.stderr.slice(0, 160)}`);
});

const passed = results.filter((r) => r.pass).length;
console.log(`\n${passed}/${results.length} controls pass`);
process.exit(passed === results.length ? 0 : 1);
