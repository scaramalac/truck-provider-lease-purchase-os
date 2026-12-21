#!/usr/bin/env node
// CI Doctor targeted probes for Atlas FM-V3/V4/OBS-1 hardening.
// Synthetic lane-evidence review tooling only; modifies nothing outside a temp dir.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const producer = path.resolve('lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-doctor-fm-probe-'));
const pin = crypto.createHash('sha256').update('probe-pin').digest('hex').slice(0, 40);

function sha(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function buildJournal(file, opts = {}) {
  const entries = [];
  const add = (key, value, witness) => {
    const entry = {
      seq: entries.length + 1,
      key,
      value,
      recordedAt: new Date().toISOString(),
      prevEntryHash: entries.length ? entries[entries.length - 1].entryHash : 'genesis',
      witness
    };
    entry.entryHash = sha(JSON.stringify({
      seq: entry.seq,
      key: entry.key,
      value: entry.value,
      recordedAt: entry.recordedAt,
      prevEntryHash: entry.prevEntryHash,
      witness: entry.witness
    }));
    entries.push(entry);
  };
  const machine = (kind, observed = {}) => ({ type: 'machine', kind, command: 'fixture', observed });
  const ts = opts.old ? {
    startedAt: '2020-01-01T00:00:00Z',
    migrationStartedAt: '2020-01-01T00:01:00Z',
    migrationFinishedAt: '2020-01-01T00:02:00Z',
    seedFinishedAt: '2020-01-01T00:03:00Z'
  } : {
    startedAt: new Date(Date.now() - 240000).toISOString(),
    migrationStartedAt: new Date(Date.now() - 180000).toISOString(),
    migrationFinishedAt: new Date(Date.now() - 120000).toISOString(),
    seedFinishedAt: new Date(Date.now() - 60000).toISOString()
  };
  add('startedAt', ts.startedAt, { type: 'operator-annotation' });
  add('migrationStartedAt', ts.migrationStartedAt, { type: 'operator-annotation' });
  add('migrationFinishedAt', ts.migrationFinishedAt, { type: 'operator-annotation' });
  add('seedFinishedAt', ts.seedFinishedAt, { type: 'operator-annotation' });
  add('migrationCommandFamily', 'x', { type: 'operator-annotation' });
  add('seedCommandFamily', 'y', { type: 'operator-annotation' });
  add('checkoutCleanAtStart', true, { type: 'machine', kind: 'checkout-clean', command: 'fixture', observed: opts.omitHeadSha ? {} : { headSha: pin } });
  add('dbAbsentAtInit', true, machine('db-absent'));
  add('dbPresentAfterProvisioning', true, machine('db-present'));
  add('serverAppEnv', 'staging', machine('server-app-env'));
  add('scans.result', 'pass', machine('harness-scan'));
  add('scans.v1ImportCount', 0, machine('harness-scan'));
  add('scans.forbiddenLiteralCount', 0, machine('harness-scan'));
  add('scans.harnessScanRef', { path: 'missing-scan.json', sha256: 'b'.repeat(64) }, machine('harness-scan'));
  const journal = { schema: 'freeze-execution-journal/2', pin, dbName: 'ctrl_db', entries };
  if (opts.createdAt) journal.createdAt = opts.createdAt;
  else if (!opts.omitCreatedAt) journal.createdAt = new Date().toISOString();
  fs.writeFileSync(file, JSON.stringify(journal));
}

function runCase(name, opts) {
  const f = path.join(scratch, `${name}.json`);
  const out = path.join(scratch, `${name}-out`);
  buildJournal(f, opts);
  const args = [
    '--pin', pin,
    '--db', 'ctrl_db',
    '--journal', f,
    '--attestation', path.join(scratch, 'missing-att.json'),
    '--ci-gate', path.join(scratch, 'missing-ci.json'),
    '--migration-log', path.join(scratch, 'missing-mig.log'),
    '--seed-log', path.join(scratch, 'missing-seed.log'),
    '--out', out
  ];
  const env = { ...process.env };
  delete env.UAT_PSQL_BIN;
  const r = spawnSync(process.execPath, [producer, ...args], { encoding: 'utf8', env, timeout: 120000 });
  const stderr = r.stderr || '';
  const result = {
    probe: name,
    exitStatus: r.status,
    pinBindingRefusalPresent: /not the freeze pin/.test(stderr),
    fabricationRefusalPresent: /fabrication/.test(stderr),
    reachedScanCorroboration: /harness scan artifact/.test(stderr),
    missingArtifactWarningOnly: /not resolvable at member production/.test(stderr),
    stderrFirst500: stderr.slice(0, 500)
  };
  console.log(JSON.stringify(result));
}

runCase('missing-headsha', { omitHeadSha: true });
runCase('missing-createdat-oldtimestamps', { omitCreatedAt: true, old: true });
runCase('mutated-createdat-oldtimestamps', { old: true, createdAt: '2020-01-01T00:00:00Z' });
runCase('control-oldtimestamps-with-createdat', { old: true });
fs.rmSync(scratch, { recursive: true, force: true });
