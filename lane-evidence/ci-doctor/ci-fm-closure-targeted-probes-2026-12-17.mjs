#!/usr/bin/env node
// CI Doctor closure probes for Atlas CI-FM-1/2/3 repairs.
// Synthetic lane-evidence review tooling only; writes only temporary files.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const producer = path.resolve('lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-fm-closure-probe-'));
const pin = crypto.createHash('sha256').update('closure-probe-pin').digest('hex').slice(0, 40);

function sha(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function genesisHash(journal) {
  return sha(JSON.stringify({
    schema: journal.schema,
    pin: journal.pin,
    dbName: journal.dbName,
    createdAt: journal.createdAt
  }));
}

function buildJournal(dir, opts = {}) {
  const artifact = JSON.stringify({
    schema: 'uat-harness-scan-evidence/1',
    result: 'pass',
    v1ImportCount: 0,
    forbiddenLiteralCount: 0,
    checksRun: []
  });
  fs.writeFileSync(path.join(dir, 'scan.json'), artifact);
  if (opts.removeArtifact) fs.rmSync(path.join(dir, 'scan.json'), { force: true });
  const artifactSha = sha(artifact);
  const header = {
    schema: 'freeze-execution-journal/2',
    pin,
    dbName: 'ctrl_db',
    createdAt: new Date().toISOString()
  };
  if (opts.omitCreatedAt) delete header.createdAt;
  const entries = [];
  const add = (key, value, witness) => {
    const entry = {
      seq: entries.length + 1,
      key,
      value,
      recordedAt: new Date().toISOString(),
      prevEntryHash: entries.length ? entries[entries.length - 1].entryHash : genesisHash(header),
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
  const now = Date.now();
  const iso = (delta) => new Date(now - delta).toISOString();
  add('startedAt', iso(240000), { type: 'operator-annotation' });
  add('migrationStartedAt', iso(180000), { type: 'operator-annotation' });
  add('migrationFinishedAt', iso(120000), { type: 'operator-annotation' });
  add('seedFinishedAt', iso(60000), { type: 'operator-annotation' });
  add('migrationCommandFamily', 'x', { type: 'operator-annotation' });
  add('seedCommandFamily', 'y', { type: 'operator-annotation' });
  add('checkoutCleanAtStart', true, {
    type: 'machine',
    kind: 'checkout-clean',
    command: 'fixture',
    observed: opts.omitHeadSha ? {} : { headSha: pin }
  });
  add('dbAbsentAtInit', true, { type: 'machine', kind: 'db-absent', command: 'fixture', observed: {} });
  add('dbPresentAfterProvisioning', true, { type: 'machine', kind: 'db-present', command: 'fixture', observed: {} });
  add('serverAppEnv', 'staging', { type: 'machine', kind: 'server-app-env', command: 'fixture', observed: {} });
  add('scans.result', 'pass', { type: 'machine', kind: 'harness-scan', command: 'fixture', observed: {} });
  add('scans.v1ImportCount', 0, { type: 'machine', kind: 'harness-scan', command: 'fixture', observed: {} });
  add('scans.forbiddenLiteralCount', 0, { type: 'machine', kind: 'harness-scan', command: 'fixture', observed: {} });
  add('scans.harnessScanRef', { path: 'scan.json', sha256: artifactSha }, { type: 'machine', kind: 'harness-scan', command: 'fixture', observed: {} });
  const journal = { ...header, entries };
  if (opts.mutateCreatedAt) journal.createdAt = '2020-01-01T00:00:00Z';
  const file = path.join(dir, 'journal.json');
  fs.writeFileSync(file, JSON.stringify(journal));
  return file;
}

function runCase(name, opts = {}) {
  const dir = path.join(scratch, name);
  fs.mkdirSync(dir, { recursive: true });
  const journal = buildJournal(dir, opts);
  const out = path.join(dir, 'out');
  const args = [
    '--pin', pin,
    '--db', 'ctrl_db',
    '--journal', journal,
    '--attestation', path.join(dir, 'missing-att.json'),
    '--ci-gate', path.join(dir, 'missing-ci.json'),
    '--migration-log', path.join(dir, 'missing-mig.log'),
    '--seed-log', path.join(dir, 'missing-seed.log'),
    '--out', out
  ];
  const env = { ...process.env };
  delete env.UAT_PSQL_BIN;
  const r = spawnSync(process.execPath, [producer, ...args], { encoding: 'utf8', env, timeout: 120000 });
  const stderr = r.stderr || '';
  console.log(JSON.stringify({
    probe: name,
    exitStatus: r.status,
    headShaPresenceRefusal: /no well-formed observed\.headSha/.test(stderr),
    createdAtMandatoryRefusal: /createdAt missing or unparseable/.test(stderr),
    chainBreakRefusal: /chain broken/.test(stderr),
    unresolvedArtifactRefusal: /not resolvable at member production/.test(stderr) && /never certifies/.test(stderr),
    reachedLaterPsqlGate: /psql executable not configured/.test(stderr),
    stderrFirst400: stderr.slice(0, 400)
  }));
}

runCase('missing-headsha', { omitHeadSha: true });
runCase('missing-createdat', { omitCreatedAt: true });
runCase('mutated-createdat', { mutateCreatedAt: true });
runCase('missing-scan-artifact', { removeArtifact: true });
runCase('valid-fixture-control', {});
fs.rmSync(scratch, { recursive: true, force: true });
