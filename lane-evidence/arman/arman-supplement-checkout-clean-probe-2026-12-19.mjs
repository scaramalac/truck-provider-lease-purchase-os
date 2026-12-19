#!/usr/bin/env node
// Arman probe: machinery supplementation necessarily defeats checkout-clean at the pin.
// Uses the exact shipped freeze-journal.mjs bytes as both measurement code and supplement.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC_JOURNAL = path.resolve(DIR, '../atlas/uat-execution/harness/freeze-journal.mjs');
const SRC_EMITTER = path.resolve(DIR, '../atlas/uat-execution/harness/emit-environment-attestation.mjs');
const SRC_LAUNCHER = path.resolve(DIR, '../atlas/uat-execution/harness/freeze-server-launcher.mjs');
const GIT = process.platform === 'win32' ? 'C:/Program Files/Git/cmd/git.exe' : '/usr/bin/git';
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'arman-supplement-probe-'));
function sh(cmd, args, opts = {}) { return spawnSync(cmd, args, { encoding: 'utf8', timeout: 30000, ...opts }); }
function shaFile(f) { return crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'); }
function makeRepo(name, mutateAfterCommit) {
  const root = path.join(TMP, name);
  const hdir = path.join(root, 'lane-evidence', 'atlas', 'uat-execution', 'harness');
  fs.mkdirSync(hdir, { recursive: true });
  fs.writeFileSync(path.join(hdir, 'freeze-journal.mjs'), '// pin-era journal bytes placeholder — different from final supplemented bytes\n');
  sh(GIT, ['init', '-q', root]);
  sh(GIT, ['-C', root, 'add', '-A']);
  sh(GIT, ['-C', root, '-c', 'user.email=arman@probe', '-c', 'user.name=arman', 'commit', '-qm', 'pin']);
  const pin = sh(GIT, ['-C', root, 'rev-parse', 'HEAD']).stdout.trim();
  if (mutateAfterCommit) {
    // the checklist supplementation shape: post-pin canon harness bytes copied over/into the pin checkout
    fs.copyFileSync(SRC_JOURNAL, path.join(hdir, 'freeze-journal.mjs'));
    fs.copyFileSync(SRC_EMITTER, path.join(hdir, 'emit-environment-attestation.mjs'));
    fs.copyFileSync(SRC_LAUNCHER, path.join(hdir, 'freeze-server-launcher.mjs'));
  } else {
    // baseline control: exact same final journal bytes, but committed at the pin so no residue exists
    fs.copyFileSync(SRC_JOURNAL, path.join(hdir, 'freeze-journal.mjs'));
    sh(GIT, ['-C', root, 'add', '-A']);
    sh(GIT, ['-C', root, '-c', 'user.email=arman@probe', '-c', 'user.name=arman', 'commit', '-qm', 'final-journal-at-pin']);
    const cleanPin = sh(GIT, ['-C', root, 'rev-parse', 'HEAD']).stdout.trim();
    return finish(root, cleanPin, 'baseline-final-journal-tracked-at-pin');
  }
  return finish(root, pin, 'supplemented-post-pin-final-harness');
}
function finish(root, pin, label) {
  const hdir = path.join(root, 'lane-evidence', 'atlas', 'uat-execution', 'harness');
  const journalPath = path.join(TMP, `${label}.json`);
  const init = sh(process.execPath, [path.join(hdir, 'freeze-journal.mjs'), 'init', '--file', journalPath, '--pin', pin, '--db', 'probe', '--run-id', crypto.randomUUID()]);
  const witness = sh(process.execPath, [path.join(hdir, 'freeze-journal.mjs'), 'witness', '--file', journalPath, '--kind', 'checkout-clean', '--git', GIT]);
  let entry = null;
  try {
    const j = JSON.parse(fs.readFileSync(journalPath, 'utf8'));
    entry = (j.entries || []).filter((e) => e.key === 'checkoutCleanAtStart').pop() || null;
  } catch {}
  const status = sh(GIT, ['-C', root, 'status', '--porcelain', '--untracked-files=all']);
  return { label, root, pin, initRc: init.status, witnessRc: witness.status, witnessStderr: witness.stderr, value: entry?.value, observed: entry?.witness?.observed, gitStatus: status.stdout.split('\n').filter(Boolean) };
}
const baseline = makeRepo('baseline', false);
const supplemented = makeRepo('supplemented', true);
const output = {
  artifactType: 'arman-supplementation-checkout-clean-probe',
  syntheticDevelopmentEvidenceOnly: true,
  generatedAt: new Date().toISOString(),
  platform: process.platform,
  sourceSha256: {
    journal: shaFile(SRC_JOURNAL),
    emitter: shaFile(SRC_EMITTER),
    launcher: shaFile(SRC_LAUNCHER)
  },
  baseline,
  supplemented,
  decisiveObservation: {
    baselineExpectedTrue: baseline.value === true,
    supplementedExpectedFalse: supplemented.value === false,
    modifiedJournalVisibleInStatus: supplemented.gitStatus.some((l) => l.includes('freeze-journal.mjs')),
    untrackedLauncherVisibleInStatus: supplemented.gitStatus.some((l) => l.includes('freeze-server-launcher.mjs'))
  }
};
const outPath = path.join(DIR, 'arman-supplement-checkout-clean-probe-output-2026-12-19.json');
fs.writeFileSync(outPath, JSON.stringify(output, null, 2) + '\n');
console.log(JSON.stringify({ outPath, baseline: baseline.value, supplemented: supplemented.value, dirty: supplemented.gitStatus }, null, 2));
fs.rmSync(TMP, { recursive: true, force: true });
