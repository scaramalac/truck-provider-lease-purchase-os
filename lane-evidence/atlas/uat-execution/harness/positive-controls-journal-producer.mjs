// positive-controls-journal-producer.mjs — positive controls for the freeze
// journal v2 and member producer repairs (pluto FM-R1..R8 closure evidence).
//
// every control asserts fail-closed behavior: the machinery must REFUSE or
// emit-honest-failure in exactly the adversarial/degraded conditions the review
// reproduced. a control that passes vacuously is itself a failure.
//
// usage: node positive-controls-journal-producer.mjs
// exit 0 = all controls pass; exit 1 = at least one control failed.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const HARNESS = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const JOURNAL = path.join(HARNESS, 'freeze-journal.mjs');
const PRODUCER = path.join(HARNESS, 'produce-freeze-members.mjs');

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

function run(script, args, opts = {}) {
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', timeout: 120000, ...opts });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '' };
}

const PIN_A = crypto.createHash('sha256').update('pin-a').digest('hex').slice(0, 40);
const PIN_B = crypto.createHash('sha256').update('pin-b').digest('hex').slice(0, 40);
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'fm-controls-'));

// ---------- journal-level controls ----------

control('FM-C1', 'journal refuses operator entry of certification-shaping keys', () => {
  const f = path.join(scratch, 'c1.json');
  run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111']);
  const r = run(JOURNAL, ['fact', '--file', f, '--key', 'freshDisposable', '--value', 'true']);
  assert(r.status !== 0, `expected refusal, got status 0: ${r.stdout}`);
  assert(/certification-shaping/.test(r.stderr + r.stdout), 'refusal does not name the certification-key doctrine');
});

control('FM-C2', 'journal refuses re-entry of an immutable key — facts never edited', () => {
  const f = path.join(scratch, 'c2.json');
  run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111']);
  run(JOURNAL, ['fact', '--file', f, '--key', 'migrationCommandFamily', '--value', 'x']);
  const r = run(JOURNAL, ['fact', '--file', f, '--key', 'migrationCommandFamily', '--value', 'y']);
  assert(r.status !== 0, 'second entry of same key accepted — journal mutable');
  assert(/immutable/.test(r.stderr + r.stdout), 'refusal does not invoke immutability doctrine');
});

control('FM-C3', 'journal refuses overwrite of an existing journal file at init', () => {
  const f = path.join(scratch, 'c3.json');
  run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111']);
  const r = run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111']);
  assert(r.status !== 0, 'init overwrote an existing journal — single-run doctrine broken');
});

control('FM-C4', 'journal verify detects retroactive entry mutation (hash chain break)', () => {
  const f = path.join(scratch, 'c4.json');
  run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111']);
  run(JOURNAL, ['mark', '--file', f, '--key', 'startedAt', '--value', '2026-12-17T10:00:00Z']);
  run(JOURNAL, ['mark', '--file', f, '--key', 'migrationStartedAt', '--value', '2026-12-17T10:01:00Z']);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  j.entries[0].value = '2026-12-17T09:59:00Z'; // retroactive falsification
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(JOURNAL, ['verify', '--file', f]);
  assert(r.status !== 0, 'mutated journal verified clean — chain not tamper-evident');
});

control('FM-C5', 'journal refuses malformed RFC3339 timestamps', () => {
  const f = path.join(scratch, 'c5.json');
  run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111']);
  const r = run(JOURNAL, ['mark', '--file', f, '--key', 'startedAt', '--value', 'tuesday morning']);
  assert(r.status !== 0, 'free-text timestamp accepted');
});

// ---------- producer-level controls (fixture journal, no live db needed for refusals) ----------

// FM-V4 note: marks are bounded to the journal's lifetime (createdAt..now+skew),
// so fixtures generate run-shaped timestamps relative to NOW — mirroring real
// execution where init precedes provisioning by minutes.
function fixtureTimestamps() {
  const now = Date.now();
  const iso = (ms) => new Date(ms).toISOString();
  return {
    startedAt: iso(now - 4 * 60 * 1000),
    migrationStartedAt: iso(now - 3 * 60 * 1000),
    migrationFinishedAt: iso(now - 2 * 60 * 1000),
    seedFinishedAt: iso(now - 1 * 60 * 1000)
  };
}

function buildValidJournal(file, pin) {
  const ts = fixtureTimestamps();
  run(JOURNAL, ['init', '--file', file, '--pin', pin, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111']);
  run(JOURNAL, ['mark', '--file', file, '--key', 'startedAt', '--value', ts.startedAt]);
  run(JOURNAL, ['mark', '--file', file, '--key', 'migrationStartedAt', '--value', ts.migrationStartedAt]);
  run(JOURNAL, ['mark', '--file', file, '--key', 'migrationFinishedAt', '--value', ts.migrationFinishedAt]);
  run(JOURNAL, ['mark', '--file', file, '--key', 'seedFinishedAt', '--value', ts.seedFinishedAt]);
  run(JOURNAL, ['fact', '--file', file, '--key', 'migrationCommandFamily', '--value', 'x']);
  run(JOURNAL, ['fact', '--file', file, '--key', 'seedCommandFamily', '--value', 'y']);
}
function producerArgs(journal, out, pin = PIN_A) {
  return ['--pin', pin, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--journal', journal,
    '--attestation', path.join(scratch, 'missing-att.json'), '--ci-gate', path.join(scratch, 'missing-ci.json'),
    '--migration-log', path.join(scratch, 'missing-mig.log'), '--seed-log', path.join(scratch, 'missing-seed.log'),
    '--out', out];
}

control('FM-C6', 'producer refuses when journal pin does not match --pin (FM-R1)', () => {
  const f = path.join(scratch, 'c6.json');
  buildValidJournal(f, PIN_B); // journal bound to a different pin
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c6-out')));
  assert(r.status !== 0, 'producer accepted cross-pin journal');
  assert(/does not match --pin/.test(r.stderr), `refusal does not name the pin mismatch: ${r.stderr.slice(0, 200)}`);
});

control('FM-C7', 'producer refuses v1 flat journals — schema gate', () => {
  const f = path.join(scratch, 'c7.json');
  fs.writeFileSync(f, JSON.stringify({ pin: PIN_A, startedAt: '2026-12-17T10:00:00Z' }));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c7-out')));
  assert(r.status !== 0, 'producer accepted a v1 self-attested journal');
  assert(/freeze-execution-journal\/2/.test(r.stderr), 'refusal does not name the schema requirement');
});

control('FM-C8', 'producer refuses mutated journal (hash chain verified before use)', () => {
  const f = path.join(scratch, 'c8.json');
  buildValidJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  j.entries[0].value = '2026-12-17T09:00:00Z';
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c8-out')));
  assert(r.status !== 0, 'producer consumed a mutated journal');
  assert(/chain broken/.test(r.stderr), `refusal does not name the chain break: ${r.stderr.slice(0, 200)}`);
});

control('FM-C9', 'producer refuses missing machine witnesses for certification facts (FM-R2)', () => {
  const f = path.join(scratch, 'c9.json');
  buildValidJournal(f, PIN_A); // operator facts only — no witnesses at all
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c9-out')));
  assert(r.status !== 0, 'producer accepted journal without machine witnesses');
  assert(/machine-witnessed/.test(r.stderr), `refusal does not name the witness requirement: ${r.stderr.slice(0, 200)}`);
});

// full valid-chain fixture WITH machine witnesses — replicates the v2 chain
// construction exactly so the producer's upstream gates pass and the specific
// refusal under test is what fires. witness integration against live git/db is
// separately proven by the live smoke; these controls isolate producer logic.
function genesisHashFor(header) {
  return crypto.createHash('sha256').update(JSON.stringify({
    schema: header.schema, pin: header.pin, dbName: header.dbName, runUuid: header.runUuid, createdAt: header.createdAt
  })).digest('hex');
}

function buildWitnessedJournal(file, pin, dbNameOverride, opts = {}) {
  // CI-FM-3: scans corroboration requires a resolvable artifact whose content
  // agrees with the witnessed scalars — fixtures write one beside the journal.
  const artifactContent = JSON.stringify({
    schema: 'uat-harness-scan-evidence/1', result: 'pass', v1ImportCount: 0, forbiddenLiteralCount: 0, checksRun: []
  });
  fs.writeFileSync(path.join(path.dirname(file), 'fixture-scan.json'), artifactContent);
  const artifactSha = crypto.createHash('sha256').update(artifactContent).digest('hex');
  const header = {
    schema: 'freeze-execution-journal/2', pin, dbName: dbNameOverride || 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', runUuid: 'aaaa1111-bbbb-4111-8111-111111111111',
    createdAt: new Date().toISOString()
  };
  const entries = [];
  const add = (key, value, witness) => {
    const entry = {
      seq: entries.length + 1, key, value,
      recordedAt: new Date().toISOString(),
      prevEntryHash: entries.length ? entries[entries.length - 1].entryHash : genesisHashFor(header),
      witness
    };
    entry.entryHash = crypto.createHash('sha256').update(JSON.stringify({
      seq: entry.seq, key: entry.key, value: entry.value, recordedAt: entry.recordedAt,
      prevEntryHash: entry.prevEntryHash, witness: entry.witness
    })).digest('hex');
    entries.push(entry);
  };
  const machine = (kind) => ({ type: 'machine', kind, command: 'fixture', observed: {} });
  const ts = fixtureTimestamps();
  add('startedAt', ts.startedAt, { type: 'operator-annotation' });
  add('migrationStartedAt', ts.migrationStartedAt, { type: 'operator-annotation' });
  add('migrationFinishedAt', ts.migrationFinishedAt, { type: 'operator-annotation' });
  add('seedFinishedAt', ts.seedFinishedAt, { type: 'operator-annotation' });
  add('migrationCommandFamily', 'x', { type: 'operator-annotation' });
  add('seedCommandFamily', 'y', { type: 'operator-annotation' });
  add('checkoutCleanAtStart', true, { type: 'machine', kind: 'checkout-clean', command: 'fixture', observed: { headSha: pin } });
  add('dbAbsentAtInit', true, machine('db-absent'));
  add('dbPresentAfterProvisioning', true, machine('db-present'));
  add('serverAppEnv', 'staging', machine('server-app-env'));
  add('scans.result', 'pass', machine('harness-scan'));
  add('scans.v1ImportCount', 0, machine('harness-scan'));
  add('scans.forbiddenLiteralCount', 0, machine('harness-scan'));
  add('scans.harnessScanRef', { path: 'fixture-scan.json', sha256: artifactSha, byteLength: Buffer.byteLength(artifactContent), contentType: 'application/json' }, machine('harness-scan'));
  add('autocrlfInputVerified', true, { type: 'machine', kind: 'autocrlf-input', command: 'fixture', observed: { configValue: 'input', scannedTextFiles: 100, crContaminatedFiles: [] } });
  // live-computed harness contract: hash the real harness files so the producer's
  // drift verification passes honestly — fixtures must never fabricate hashes.
  const harnessDir = path.join(HARNESS);
  const contractFiles = {};
  for (const f of fs.readdirSync(harnessDir).filter((x) => x.endsWith('.mjs') || x.endsWith('.sh')).sort()) {
    const rel = `lane-evidence/atlas/uat-execution/harness/${f}`;
    contractFiles[rel] = { sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(harnessDir, f))).digest('hex'), provenance: 'pin-tree-exact' };
  }
  if (opts.contractMutator) opts.contractMutator(contractFiles);
  add('harnessContract', { fileCount: Object.keys(contractFiles).length, files: contractFiles, divergentFromPin: [] }, machine('harness-contract'));
  if (!opts.omitDrivers) {
    for (const [driver, role] of [['exec-g11.mjs', 'database-uat-driver'], ['exec-g14-v2.mjs', 'legal-mutation-gate-probes']]) {
      const rel = `lane-evidence/atlas/uat-execution/harness/${driver}`;
      const sha = crypto.createHash('sha256').update(fs.readFileSync(path.join(harnessDir, driver))).digest('hex');
      add(`driver.${driver.replace(/\.mjs$/, '').replace(/-/g, '_')}.completed`, true, { type: 'machine', kind: 'driver-complete', command: 'fixture', observed: { driver: rel, driverSha256: sha, role, exitCode: 0 } });
    }
  }
  if (!opts.omitEmitters) {
    const rel = 'lane-evidence/atlas/uat-execution/harness/emit-script-evidence.mjs';
    const sha = crypto.createHash('sha256').update(fs.readFileSync(path.join(harnessDir, 'emit-script-evidence.mjs'))).digest('hex');
    add('emitter.emit_script_evidence.used', true, { type: 'machine', kind: 'emitter-used', command: 'fixture', observed: { emitter: rel, emitterSha256: sha } });
  }
  fs.writeFileSync(file, JSON.stringify({ ...header, entries }));
}

control('FM-C10', 'producer refuses a non-empty output directory — never overwrites or merges (FM-R3/R4)', () => {
  const f = path.join(scratch, 'c10.json');
  buildWitnessedJournal(f, PIN_A);
  const out = path.join(scratch, 'c10-out');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'provisioning-transcript.json'), '{"stale":true}');
  const r = run(PRODUCER, producerArgs(f, out));
  assert(r.status !== 0, 'producer merged into non-empty output');
  assert(/non-empty/.test(r.stderr), 'refusal does not name the non-empty doctrine');
  assert(fs.readFileSync(path.join(out, 'provisioning-transcript.json'), 'utf8') === '{"stale":true}', 'pre-existing output was modified — overwrite protection failed');
});

control('FM-C11', 'producer refuses when psql executable is not explicitly configured (FM-R5)', () => {
  const f = path.join(scratch, 'c11.json');
  buildWitnessedJournal(f, PIN_A);
  const env = { ...process.env };
  delete env.UAT_PSQL_BIN;
  const r = spawnSync(process.execPath, [PRODUCER, ...producerArgs(f, path.join(scratch, 'c11-out'))], { encoding: 'utf8', timeout: 120000, env });
  assert(r.status !== 0, 'producer ran without explicit psql configuration — host fallback present');
  assert(/never a host-user|prohibited|explicitly/.test((r.stderr || '')), 'refusal does not name the explicit-configuration doctrine');
});

// ---------- FM-V controls (viktor certification-forgery findings) ----------

control('FM-C12', 'journal refuses operator entry of scans.* — certification-forgery channel closed (FM-V1)', () => {
  const f = path.join(scratch, 'c12.json');
  run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111']);
  const r = run(JOURNAL, ['fact', '--file', f, '--key', 'scans.result', '--value', 'pass']);
  assert(r.status !== 0, 'operator self-certification of scans.result accepted — FM-V1 channel open');
  assert(/certification-shaping/.test(r.stderr + r.stdout), 'refusal does not name the certification doctrine');
});

control('FM-C13', 'journal refuses prototype-pollution key segments unconditionally (FM-V2)', () => {
  const f = path.join(scratch, 'c13.json');
  run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111']);
  for (const key of ['a.__proto__.polluted', 'constructor.x', 'a.prototype.y']) {
    const r = run(JOURNAL, ['fact', '--file', f, '--key', key, '--value', 'x']);
    assert(r.status !== 0, `pollution key '${key}' accepted`);
    assert(/prototype-pollution/.test(r.stderr + r.stdout), 'refusal does not name the pollution doctrine');
  }
});

control('FM-C14', 'producer refuses scans entries that are not machine-witnessed (FM-V1 producer gate)', () => {
  const f = path.join(scratch, 'c14.json');
  buildWitnessedJournal(f, PIN_A);
  // hand-inject operator-annotated scans entries with correct chain hashes —
  // the chain is self-consistent, so only witness-type inspection can catch it
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  // flip the witness type of the scans entries to operator-annotation and
  // rehash the chain honestly — the chain is self-consistent, so only
  // witness-type inspection can catch the forgery attempt.
  for (const entry of j.entries) {
    if (entry.key.startsWith('scans.')) {
      entry.witness = { type: 'operator-annotation', note: 'operator self-certification attempt' };
    }
    entry.entryHash = crypto.createHash('sha256').update(JSON.stringify({
      seq: entry.seq, key: entry.key, value: entry.value, recordedAt: entry.recordedAt,
      prevEntryHash: entry.prevEntryHash, witness: entry.witness
    })).digest('hex');
    if (entry.seq < j.entries.length) j.entries[entry.seq].prevEntryHash = entry.entryHash;
  }
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c14-out')));
  assert(r.status !== 0, 'operator-witnessed scans accepted by producer — forgery channel open');
  assert(/machine-witnessed|certification-forgery/.test(r.stderr), `refusal does not name the witness doctrine: ${r.stderr.slice(0, 200)}`);
});

control('FM-C15', 'producer refuses prototype-pollution keys even in chain-valid hand-crafted journals (FM-V2 defense in depth)', () => {
  const f = path.join(scratch, 'c15.json');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  const entry = {
    seq: j.entries.length + 1, key: 'a.__proto__.polluted', value: true,
    recordedAt: new Date().toISOString(),
    prevEntryHash: j.entries[j.entries.length - 1].entryHash,
    witness: { type: 'machine', kind: 'forged' }
  };
  entry.entryHash = crypto.createHash('sha256').update(JSON.stringify({
    seq: entry.seq, key: entry.key, value: entry.value, recordedAt: entry.recordedAt,
    prevEntryHash: entry.prevEntryHash, witness: entry.witness
  })).digest('hex');
  j.entries.push(entry);
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c15-out')));
  assert(r.status !== 0, 'pollution key consumed by producer');
  assert(/prototype-pollution/.test(r.stderr), 'refusal does not name the pollution doctrine');
  assert({}.polluted === undefined, 'Object.prototype polluted during test');
});

// ---------- FM-V3/V4 + OBS-1 hardening controls ----------

// rehash helper — after mutating entries, repair the chain so ONLY the
// inspected behavior (not chain breakage) is under test
function rehashChain(j) {
  let prev = genesisHashFor(j);
  for (const entry of j.entries) {
    entry.prevEntryHash = prev;
    entry.entryHash = crypto.createHash('sha256').update(JSON.stringify({
      seq: entry.seq, key: entry.key, value: entry.value, recordedAt: entry.recordedAt,
      prevEntryHash: entry.prevEntryHash, witness: entry.witness
    })).digest('hex');
    prev = entry.entryHash;
  }
}

control('FM-C16', 'producer refuses checkout-clean witness bound to a different commit (FM-V3)', () => {
  const f = path.join(scratch, 'c16.json');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const entry of j.entries) {
    if (entry.key === 'checkoutCleanAtStart') entry.witness.observed = { headSha: PIN_B };
  }
  rehashChain(j);
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c16-out')));
  assert(r.status !== 0, 'cross-commit checkout witness accepted');
  assert(/not the freeze pin/.test(r.stderr), `refusal does not name the pin binding: ${r.stderr.slice(0, 200)}`);
});

control('FM-C17', 'producer refuses fabrication-class timestamps — predating journal creation (FM-V4)', () => {
  const f = path.join(scratch, 'c17.json');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const entry of j.entries) {
    if (entry.key === 'startedAt') entry.value = '2020-01-01T00:00:00Z';
  }
  rehashChain(j);
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c17-out')));
  assert(r.status !== 0, 'ancient timestamp accepted');
  assert(/fabrication/.test(r.stderr), 'refusal does not name the fabrication doctrine');
});

control('FM-C18', 'producer refuses fabrication-class future timestamps (FM-V4)', () => {
  const f = path.join(scratch, 'c18.json');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const entry of j.entries) {
    if (entry.key === 'seedFinishedAt') entry.value = new Date(Date.now() + 86400000).toISOString();
  }
  rehashChain(j);
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c18-out')));
  assert(r.status !== 0, 'future timestamp accepted');
  assert(/future/.test(r.stderr), 'refusal does not name the future-timestamp doctrine');
});

control('FM-C19', 'producer refuses scalar/artifact divergence — hash-equal but meaning-divergent (OBS-1)', () => {
  const dir = path.join(scratch, 'c19');
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, 'journal.json');
  // real scan artifact reporting FAIL, journal witnessing PASS at its correct hash —
  // bytes corroborate, meaning diverges: forgery class the hash alone cannot catch
  const artifact = { schema: 'uat-harness-scan-evidence/1', result: 'fail', v1ImportCount: 3, forbiddenLiteralCount: 1, checksRun: [] };
  fs.writeFileSync(path.join(dir, 'scan.json'), JSON.stringify(artifact));
  const artifactSha = crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, 'scan.json'))).digest('hex');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const entry of j.entries) {
    if (entry.key === 'scans.harnessScanRef') entry.value = { path: 'scan.json', sha256: artifactSha };
  }
  rehashChain(j);
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(dir, 'out')));
  assert(r.status !== 0, 'divergent scalar/artifact pair accepted — forgery channel open');
  assert(/diverges|forgery/.test(r.stderr), `refusal does not name the divergence doctrine: ${r.stderr.slice(0, 200)}`);
});

// ---------- CI-FM hardening controls (ci-doctor residuals) ----------

control('FM-C20', 'producer refuses checkout witness with MISSING headSha — presence mandatory (CI-FM-1)', () => {
  const f = path.join(scratch, 'c20.json');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const entry of j.entries) {
    if (entry.key === 'checkoutCleanAtStart') entry.witness.observed = {};
  }
  rehashChain(j);
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c20-out')));
  assert(r.status !== 0, 'missing-headSha witness accepted — presence-optional bypass open');
  assert(/no well-formed observed\.headSha/.test(r.stderr), `refusal does not name the presence doctrine: ${r.stderr.slice(0, 200)}`);
});

control('FM-C21', 'producer detects createdAt header mutation — genesis-bound chain (CI-FM-2)', () => {
  const f = path.join(scratch, 'c21.json');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  j.createdAt = new Date(Date.now() - 86400000).toISOString(); // backdate the lifetime anchor
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c21-out')));
  assert(r.status !== 0, 'mutated createdAt accepted — lifetime anchor outside tamper evidence');
  assert(/chain broken/.test(r.stderr), `refusal is not chain-breakage: ${r.stderr.slice(0, 200)}`);
});

control('FM-C22', 'producer refuses when scan artifact is unresolvable — corroboration mandatory (CI-FM-3)', () => {
  const f = path.join(scratch, 'c22.json');
  buildWitnessedJournal(f, PIN_A);
  fs.rmSync(path.join(scratch, 'fixture-scan.json'), { force: true }); // remove the artifact after journaling
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c22-out')));
  assert(r.status !== 0, 'unresolvable scan artifact accepted with warning — corroboration optional');
  assert(/never certifies|not resolvable/.test(r.stderr), `refusal does not name the corroboration doctrine: ${r.stderr.slice(0, 200)}`);
});

control('FM-C23', 'producer refuses non-canonical db name — pin+execution composition mandatory (TRIGGER 6.1)', () => {
  const f = path.join(scratch, 'c23.json');
  buildWitnessedJournal(f, PIN_A, 'lease_purchase_os_rc');
  const argsNaked = producerArgs(f, path.join(scratch, 'c23-out')).map((a) => (a === `lease_purchase_os_rc_${PIN_A.slice(0, 8)}_aaaa1111bbbb` ? 'lease_purchase_os_rc' : a));
  const r = run(PRODUCER, argsNaked);
  assert(r.status !== 0, 'non-canonical db name accepted');
  assert(/canonical composition|TRIGGER 6\.1/.test(r.stderr), `refusal does not name the composition doctrine: ${r.stderr.slice(0, 200)}`);
});

control('FM-C24', 'producer refuses db name binding the wrong pin — cross-pin substitution impossible', () => {
  const f = path.join(scratch, 'c24.json');
  const wrongPinDb = `lease_purchase_os_rc_${PIN_B.slice(0, 8)}_aaaa1111bbbb`;
  // chain-valid journal whose header consistently carries the wrong-pin db name —
  // the refusal must isolate the cross-pin composition check, not chain breakage.
  buildWitnessedJournal(f, PIN_A, wrongPinDb);
  const argsWrong = producerArgs(f, path.join(scratch, 'c24-out')).map((a) => (a === `lease_purchase_os_rc_${PIN_A.slice(0, 8)}_aaaa1111bbbb` ? wrongPinDb : a));
  const r = run(PRODUCER, argsWrong);
  assert(r.status !== 0, 'db name binding a different pin accepted');
  assert(/does not match --pin prefix|binds a different commit/.test(r.stderr), `refusal does not name the cross-pin doctrine: ${r.stderr.slice(0, 200)}`);
});

control('FM-C25', 'producer refuses db runtag not derived from journal runUuid — execution identity binding (CI-CN-2)', () => {
  const f = path.join(scratch, 'c25.json');
  // chain-valid journal whose db name embeds a DIFFERENT runtag than the header
  // runUuid derives — journal and database are not the same execution.
  buildWitnessedJournal(f, PIN_A, 'lease_purchase_os_rc_6893047c_cccc2222dddd');
  const argsBad = producerArgs(f, path.join(scratch, 'c25-out')).map((a) => (a === `lease_purchase_os_rc_${PIN_A.slice(0, 8)}_aaaa1111bbbb` ? 'lease_purchase_os_rc_6893047c_cccc2222dddd' : a));
  const r = run(PRODUCER, argsBad);
  assert(r.status !== 0, 'db runtag unrelated to journal runUuid accepted');
  assert(/not the same run|CI-CN-2|does not derive from journal runUuid/.test(r.stderr), `refusal does not name the identity-binding doctrine: ${r.stderr.slice(0, 200)}`);
});

control('FM-C26', 'producer refuses journal missing runUuid — single execution identity mandatory', () => {
  const f = path.join(scratch, 'c26.json');
  buildWitnessedJournal(f, PIN_A);
  // strip runUuid consistently: rebuild header hash chain impossible by hand, so
  // the refusal must fire on the missing-field validation BEFORE chain math —
  // verify the refusal names the identity doctrine.
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  delete j.runUuid;
  fs.writeFileSync(f, JSON.stringify(j, null, 1));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c26-out')));
  assert(r.status !== 0, 'journal without runUuid accepted');
  assert(/runUuid|chain break|execution identity/.test(r.stderr), `refusal does not name the identity doctrine: ${r.stderr.slice(0, 200)}`);
});

// ---------- summary ----------

// ---------- harness contract pinning controls (re-run machinery hardening) ----------

control('FM-C27', 'producer refuses journal with no machine-witnessed harnessContract — unpinned evidence code fail-closed', () => {
  const f = path.join(scratch, 'c27.json');
  buildWitnessedJournal(f, PIN_A);
  // strip the contract entry but keep the chain valid — rebuild via a journal missing the key entirely
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  j.entries = j.entries.filter((e) => e.key !== 'harnessContract');
  // re-chain
  for (let i = 0; i < j.entries.length; i++) {
    j.entries[i].seq = i + 1;
    j.entries[i].prevEntryHash = i ? j.entries[i - 1].entryHash : genesisHashFor(JSON.parse(fs.readFileSync(f, 'utf8')));
    j.entries[i].entryHash = crypto.createHash('sha256').update(JSON.stringify({
      seq: j.entries[i].seq, key: j.entries[i].key, value: j.entries[i].value, recordedAt: j.entries[i].recordedAt,
      prevEntryHash: j.entries[i].prevEntryHash, witness: j.entries[i].witness
    })).digest('hex');
  }
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c27-out')));
  assert(r.status !== 0, 'producer produced members without a pinned harness contract');
  assert(/harnessContract/.test(r.stderr), `refusal does not name the contract requirement: ${r.stderr.slice(0, 200)}`);
});

control('FM-C28', 'producer refuses mid-run harness mutation — contract hash mismatch fails closed', () => {
  const f = path.join(scratch, 'c28.json');
  buildWitnessedJournal(f, PIN_A, undefined, {
    contractMutator: (files) => {
      const key = Object.keys(files).find((k) => k.endsWith('harness2.mjs'));
      files[key].sha256 = '0'.repeat(64); // falsified pin — simulates post-pinning mutation
    }
  });
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c28-out')));
  assert(r.status !== 0, 'mutated harness file accepted at member production');
  assert(/drift|mutated/.test(r.stderr), `refusal does not name the drift doctrine: ${r.stderr.slice(0, 200)}`);
});

control('FM-C29', 'producer refuses mid-run harness introduction — unpinned new file fails closed', () => {
  const f = path.join(scratch, 'c29.json');
  buildWitnessedJournal(f, PIN_A);
  const stray = path.join(HARNESS, 'zz-control29-stray.mjs');
  fs.writeFileSync(stray, '// control fixture — introduced after contract pinning' + String.fromCharCode(10));
  try {
    const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c29-out')));
    assert(r.status !== 0, 'mid-run introduced harness file accepted');
    assert(/drift|introduced/.test(r.stderr), `refusal does not name the introduction doctrine: ${r.stderr.slice(0, 200)}`);
  } finally {
    fs.rmSync(stray, { force: true });
  }
});

control('FM-C30', 'producer refuses when no driver completions are machine-witnessed', () => {
  const f = path.join(scratch, 'c30.json');
  buildWitnessedJournal(f, PIN_A, undefined, { omitDrivers: true });
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c30-out')));
  assert(r.status !== 0, 'members produced with no contributing-driver evidence');
  assert(/driver/.test(r.stderr), `refusal does not name the driver requirement: ${r.stderr.slice(0, 200)}`);
});

control('FM-C31', 'producer refuses when no emitter uses are machine-witnessed', () => {
  const f = path.join(scratch, 'c31.json');
  buildWitnessedJournal(f, PIN_A, undefined, { omitEmitters: true });
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c31-out')));
  assert(r.status !== 0, 'members produced with no emitter pinning');
  assert(/emitter/.test(r.stderr), `refusal does not name the emitter requirement: ${r.stderr.slice(0, 200)}`);
});

control('FM-C32', 'producer refuses journal missing the autocrlf machine witness — pin restriction is mandatory', () => {
  const f = path.join(scratch, 'c32.json');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  j.entries = j.entries.filter((e) => e.key !== 'autocrlfInputVerified');
  for (let i = 0; i < j.entries.length; i++) {
    j.entries[i].seq = i + 1;
    j.entries[i].prevEntryHash = i ? j.entries[i - 1].entryHash : genesisHashFor(JSON.parse(fs.readFileSync(f, 'utf8')));
    j.entries[i].entryHash = crypto.createHash('sha256').update(JSON.stringify({
      seq: j.entries[i].seq, key: j.entries[i].key, value: j.entries[i].value, recordedAt: j.entries[i].recordedAt,
      prevEntryHash: j.entries[i].prevEntryHash, witness: j.entries[i].witness
    })).digest('hex');
  }
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c32-out')));
  assert(r.status !== 0, 'producer produced members without autocrlf machine witness');
  assert(/autocrlfInputVerified/.test(r.stderr), `refusal does not name the autocrlf requirement: ${r.stderr.slice(0, 200)}`);
});



function fullProducerArgs(journal, out, tag) {
  fs.writeFileSync(path.join(scratch, `${tag}-att.json`), JSON.stringify({ baseUrl: 'http://127.0.0.1:4199', nodeVersion: 'v24.15.0', platform: 'win32/x64' }));
  fs.writeFileSync(path.join(scratch, `${tag}-ci.json`), JSON.stringify({ rcCommitSha: PIN_A }));
  fs.writeFileSync(path.join(scratch, `${tag}-mig.log`), 'fixture migration transcript');
  fs.writeFileSync(path.join(scratch, `${tag}-seed.log`), 'fixture seed transcript');
  return ['--pin', PIN_A, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--journal', journal,
    '--attestation', path.join(scratch, `${tag}-att.json`), '--ci-gate', path.join(scratch, `${tag}-ci.json`),
    '--migration-log', path.join(scratch, `${tag}-mig.log`), '--seed-log', path.join(scratch, `${tag}-seed.log`),
    '--psql', process.execPath,
    '--out', out];
}

control('FM-C33', 'CTO-A3: producer refuses journal recording both quarantine and destruction timestamp — contradictory lifecycle', () => {
  const f = path.join(scratch, 'c33.json');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  // append disposal entries with contradictory lifecycle, re-chaining honestly
  const contradiction = [['disposal.quarantinedForReview', true], ['disposal.destroyedAt', new Date().toISOString()]];
  for (const [key, value] of contradiction) {
    const entry = {
      seq: j.entries.length + 1, key, value, recordedAt: new Date().toISOString(),
      prevEntryHash: j.entries[j.entries.length - 1].entryHash,
      witness: { type: 'operator-annotation' }
    };
    entry.entryHash = crypto.createHash('sha256').update(JSON.stringify({
      seq: entry.seq, key: entry.key, value: entry.value, recordedAt: entry.recordedAt,
      prevEntryHash: entry.prevEntryHash, witness: entry.witness
    })).digest('hex');
    j.entries.push(entry);
  }
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, fullProducerArgs(f, path.join(scratch, 'c33-out'), 'c33'));
  assert(r.status !== 0, 'contradictory disposal lifecycle accepted into members');
  assert(/contradictory disposal lifecycle/.test(r.stderr), `refusal does not name the contradiction: ${(r.stderr || '').slice(0, 160)}`);
});

control('FM-C34', 'CTO-A3: producer refuses destruction-path disposal missing the destruction timestamp — incomplete evidence', () => {
  const f = path.join(scratch, 'c34.json');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  const entry = {
    seq: j.entries.length + 1, key: 'disposal.quarantinedForReview', value: false, recordedAt: new Date().toISOString(),
    prevEntryHash: j.entries[j.entries.length - 1].entryHash,
    witness: { type: 'operator-annotation' }
  };
  entry.entryHash = crypto.createHash('sha256').update(JSON.stringify({
    seq: entry.seq, key: entry.key, value: entry.value, recordedAt: entry.recordedAt,
    prevEntryHash: entry.prevEntryHash, witness: entry.witness
  })).digest('hex');
  j.entries.push(entry);
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, fullProducerArgs(f, path.join(scratch, 'c34-out'), 'c34'));
  assert(r.status !== 0, 'destruction-path disposal without destruction evidence accepted');
  assert(/destruction timestamp|destruction evidence/.test(r.stderr), `refusal does not name the incompleteness: ${(r.stderr || '').slice(0, 160)}`);
});

control('FM-C35', 'CTO-A3: valid quarantine journal passes disposal validation — omission-form construction carries no null path', () => {
  const f = path.join(scratch, 'c35.json');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  const entry = {
    seq: j.entries.length + 1, key: 'disposal.quarantinedForReview', value: true, recordedAt: new Date().toISOString(),
    prevEntryHash: j.entries[j.entries.length - 1].entryHash,
    witness: { type: 'operator-annotation' }
  };
  entry.entryHash = crypto.createHash('sha256').update(JSON.stringify({
    seq: entry.seq, key: entry.key, value: entry.value, recordedAt: entry.recordedAt,
    prevEntryHash: entry.prevEntryHash, witness: entry.witness
  })).digest('hex');
  j.entries.push(entry);
  fs.writeFileSync(f, JSON.stringify(j));
  // ordering proof: the journal is disposal-valid, so any downstream refusal must not
  // name the disposal lifecycle — the quarantine shape is ACCEPTED at validation.
  const r = run(PRODUCER, fullProducerArgs(f, path.join(scratch, 'c35-out'), 'c35'));
  assert(!/disposal lifecycle|destruction timestamp|destruction evidence/.test(r.stderr || ''), `valid quarantine form rejected at disposal validation: ${(r.stderr || '').slice(0, 200)}`);
  // construction proof: the emission path contains no null-emitting destroyedAt — the
  // run-1 malformed shape is impossible by construction, verified against source bytes.
  const src = fs.readFileSync(PRODUCER, 'utf8');
  assert(!/destroyedAt\s*:\s*null/.test(src), 'producer source still carries a null-emitting destroyedAt path');
});

// ---------- WIT-F1/F2/F3 regression controls (arman witness-git-trust findings) ----------

control('FM-C36', 'WIT-F1: checkout-clean witness refuses to run without explicit --git — ambient PATH never trusted', () => {
  const JOURNAL = path.join(HARNESS, 'freeze-journal.mjs');
  const f = path.join(scratch, 'c36.json');
  buildWitnessedJournal(f, PIN_A);
  const r = spawnSync(process.execPath, [JOURNAL, 'witness', '--file', f, '--kind', 'checkout-clean'], { encoding: 'utf8', timeout: 30000 });
  assert(r.status !== 0, 'witness ran without explicit git — ambient fallback alive');
  assert(/requires --git or UAT_GIT_BIN/.test(r.stderr || ''), `refusal does not name explicit-git doctrine: ${(r.stderr || '').slice(0, 200)}`);
});

control('FM-C37', 'WIT-F1: autocrlf-input and harness-contract witnesses also refuse ambient git', () => {
  const JOURNAL = path.join(HARNESS, 'freeze-journal.mjs');
  for (const kind of ['autocrlf-input', 'harness-contract']) {
    const f = path.join(scratch, `c37-${kind}.json`);
    buildWitnessedJournal(f, PIN_A);
    const r = spawnSync(process.execPath, [JOURNAL, 'witness', '--file', f, '--kind', kind], { encoding: 'utf8', timeout: 30000 });
    assert(r.status !== 0, `${kind} witness ran without explicit git`);
    assert(/requires --git or UAT_GIT_BIN/.test(r.stderr || ''), `${kind} refusal wording wrong: ${(r.stderr || '').slice(0, 160)}`);
  }
});

control('FM-C38', 'WIT-F1 static: zero ambient-PATH git invocations remain in journal source', () => {
  const srcJ = fs.readFileSync(path.join(HARNESS, 'freeze-journal.mjs'), 'utf8');
  assert(!srcJ.includes("spawnSync('git'"), 'ambient git invocation still present in freeze-journal source');
  assert(/sha256.*readFileSync\(g\)|readFileSync\(g\).*sha256/s.test(srcJ) || /crypto\.createHash\('sha256'\)\.update\(fs\.readFileSync\(g\)\)/.test(srcJ), 'git executable sha256-recording construction missing');
});

control('FM-C39', 'WIT-F2/F3 static: checkout-clean witness enumerates exact dotenv-loadable absence independent of git ignore semantics', () => {
  const srcJ = fs.readFileSync(path.join(HARNESS, 'freeze-journal.mjs'), 'utf8');
  for (const f of ['.env', '.env.local', '.env.production', '.env.production.local']) {
    assert(srcJ.includes(`'${f}'`), `loadable set member ${f} missing from witness gate`);
  }
  assert(/fs\.existsSync\(path\.join\(REPO, f\)\)/.test(srcJ), 'dotenv gate is not direct filesystem enumeration');
  assert(/dirty\.length === 0 && dotenvResidue\.length === 0/.test(srcJ), 'witness truth value does not conjoin status-clean with dotenv absence');
});

// ---------- WIT-R1/R3 live attack-vector regression controls (arman residuals) ----------
// these execute the actual shipped witness logic against fixture repositories under
// arman's exact reproduction environments — the attack vectors are permanent fixtures.

function buildFixtureRepoWithHarness(dir) {
  const sub = path.join(dir, 'lane-evidence/atlas/uat-execution/harness');
  fs.mkdirSync(sub, { recursive: true });
  fs.copyFileSync(path.join(HARNESS, 'freeze-journal.mjs'), path.join(sub, 'freeze-journal.mjs'));
  const git = process.platform === 'win32' ? 'C:/Program Files/Git/cmd/git.exe' : '/usr/bin/git';
  const g = (args, opts = {}) => spawnSync(git, ['-C', dir, ...args], { encoding: 'utf8', ...opts });
  g(['init', '-q', '.']);
  g(['config', 'user.email', 't@t']); g(['config', 'user.name', 't']);
  fs.writeFileSync(path.join(dir, 'tracked.txt'), 'x');
  g(['add', 'tracked.txt']); g(['commit', '-qm', 'init']);
  const head = g(['rev-parse', 'HEAD']).stdout.trim();
  return { g, head };
}

control('FM-C40', 'WIT-R1a live: GIT_CONFIG untracked-suppression attack cannot hide residue from the witness', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'witr1a-'));
  const { head } = buildFixtureRepoWithHarness(dir);
  fs.writeFileSync(path.join(dir, 'residue.txt'), 'residue');
  const J = path.join(dir, 'lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs');
  const jf = path.join(dir, 'j.json');
  spawnSync(process.execPath, [J, 'init', '--file', jf, '--pin', head, '--db', 'testdb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111'], { encoding: 'utf8' });
  const r = spawnSync(process.execPath, [J, 'witness', '--file', jf, '--kind', 'checkout-clean', '--git', process.platform === 'win32' ? 'C:/Program Files/Git/cmd/git.exe' : '/usr/bin/git'], {
    encoding: 'utf8',
    env: { ...process.env, GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'status.showUntrackedFiles', GIT_CONFIG_VALUE_0: 'no' }
  });
  const entries = JSON.parse(fs.readFileSync(jf, 'utf8')).entries;
  const w = entries[entries.length - 1];
  assert(w.value === false, `suppression attack hid residue — witness true with residue present (arman R1a vector open): ${r.stderr.slice(0, 150)}`);
  assert(w.witness.observed.dirtyFileCount > 0, 'residue invisible in measurement');
  const menv = w.witness.observed.measurementEnvironment;
  assert(menv && menv.GIT_CONFIG_NOSYSTEM === '1', 'measurement environment not recorded/scrubbed');
  assert(!Object.keys(menv).some((k) => k.startsWith('GIT_DIR') || k === 'GIT_CONFIG_COUNT'), 'hostile git env keys leaked into measurement env');
  fs.rmSync(dir, { recursive: true, force: true });
});

control('FM-C41', 'WIT-R1b live: GIT_CONFIG autocrlf fabrication cannot green-shape the witness', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'witr1b-'));
  const { g, head } = buildFixtureRepoWithHarness(dir);
  g(['config', 'core.autocrlf', 'false']);
  const J = path.join(dir, 'lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs');
  const jf = path.join(dir, 'j.json');
  spawnSync(process.execPath, [J, 'init', '--file', jf, '--pin', head, '--db', 'testdb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111'], { encoding: 'utf8' });
  spawnSync(process.execPath, [J, 'witness', '--file', jf, '--kind', 'autocrlf-input', '--git', process.platform === 'win32' ? 'C:/Program Files/Git/cmd/git.exe' : '/usr/bin/git'], {
    encoding: 'utf8',
    env: { ...process.env, GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.autocrlf', GIT_CONFIG_VALUE_0: 'input' }
  });
  const entries = JSON.parse(fs.readFileSync(jf, 'utf8')).entries;
  const w = entries[entries.length - 1];
  assert(w.witness.observed.configValue === 'false', `fabricated config accepted — real local value not measured: ${w.witness.observed.configValue}`);
  fs.rmSync(dir, { recursive: true, force: true });
});

control('FM-C42', 'WIT-R3 live: checkout-clean witnesses false when HEAD differs from journal pin', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'witr3-'));
  const { head } = buildFixtureRepoWithHarness(dir);
  const J = path.join(dir, 'lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs');
  const jf = path.join(dir, 'j.json');
  spawnSync(process.execPath, [J, 'init', '--file', jf, '--pin', '0000000000000000000000000000000000000000', '--db', 'testdb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111'], { encoding: 'utf8' });
  spawnSync(process.execPath, [J, 'witness', '--file', jf, '--kind', 'checkout-clean', '--git', process.platform === 'win32' ? 'C:/Program Files/Git/cmd/git.exe' : '/usr/bin/git'], { encoding: 'utf8' });
  const entries = JSON.parse(fs.readFileSync(jf, 'utf8')).entries;
  const w = entries[entries.length - 1];
  assert(w.value === false, 'pin-mismatched HEAD witnessed clean — WIT-R3 open');
  assert(w.witness.observed.headBindsToPin === false, 'pin binding not measured');
  fs.rmSync(dir, { recursive: true, force: true });
});

control('FM-C43', 'WIT-R4 static: non-whitelisted ignored residue witnesses false — exact-worktree doctrine', () => {
  const srcJ = fs.readFileSync(path.join(HARNESS, 'freeze-journal.mjs'), 'utf8');
  assert(/nonWhitelistedResidue\.length === 0/.test(srcJ), 'non-whitelisted residue not conjoined into witness truth — WIT-R4 open');
  assert(/residueWhitelist/.test(srcJ), 'whitelist not recorded as evidence');
  assert(/--untracked-files=all/.test(srcJ), 'untracked behavior not explicit on command line');
  assert(/verifyRepoIdentity/.test(srcJ), 'repository identity verification absent — WIT-R1c open');
});

// ---------- SAE-1 regression controls ----------

control('FM-C44', 'SAE-1: server-app-env witness refuses without --launcher-attestation — shell capture path eliminated', () => {
  const JOURNAL = path.join(HARNESS, 'freeze-journal.mjs');
  const f = path.join(scratch, 'c44.json');
  buildWitnessedJournal(f, PIN_A);
  const r = spawnSync(process.execPath, [JOURNAL, 'witness', '--file', f, '--kind', 'server-app-env'], {
    encoding: 'utf8', timeout: 30000,
    env: { ...process.env, APP_ENV: 'production' }
  });
  assert(r.status !== 0, 'witness ran without launcher attestation — shell capture path alive (SAE-1 open)');
  assert(/launcher-attestation/.test(r.stderr || ''), `refusal does not name the binding requirement: ${(r.stderr || '').slice(0, 160)}`);
});

control('FM-C45', 'SAE-1 static: shell process.env never the measurement source; pin-binding enforced', () => {
  const srcJ = fs.readFileSync(path.join(HARNESS, 'freeze-journal.mjs'), 'utf8');
  const saeRegion = srcJ.slice(srcJ.indexOf("kind === 'server-app-env'"), srcJ.indexOf("kind === 'autocrlf-input'"));
  assert(!/process\.env\.APP_ENV/.test(saeRegion), 'shell process.env.APP_ENV still the measurement source — SAE-1 open');
  assert(/commitSha !== journal\.pin/.test(saeRegion), 'pin-binding enforcement absent');
  assert(/nonSecretOperationalParameters/.test(saeRegion), 'launcher non-secret record consumption absent');
  assert(/artifactType !== 'server-launcher-attestation'/.test(saeRegion), 'wrong-class source refusal absent');
});

control('FM-C46', 'WIT-R5 static: launcher controls NODE_ENV deterministically, operator override refused, union dotenv enumeration', () => {
  const srcL = fs.readFileSync(path.join(HARNESS, 'freeze-server-launcher.mjs'), 'utf8');
  assert(/key === 'NODE_ENV'/.test(srcL) && /NODE_ENV refused/.test(srcL), 'operator NODE_ENV override not refused — WIT-R5 open');
  assert(/spawnEnv\.NODE_ENV = 'production'/.test(srcL), 'production mode not explicitly constructed');
  for (const f of ['.env.test', '.env.development', '.env.test.local', '.env.development.local']) {
    assert(srcL.includes(`'${f}'`), `union enumeration missing ${f} — mode-specific residue invisible`);
  }
  // APP_ENV non-secret recording present
  assert(/nonSecretOperationalParameters/.test(srcL), 'APP_ENV non-secret recording absent — SAE-1 launcher side open');
});


const passed = results.filter((r) => r.pass).length;
console.log(`\n${passed}/${results.length} controls pass`);
fs.rmSync(scratch, { recursive: true, force: true });
process.exit(passed === results.length ? 0 : 1);
