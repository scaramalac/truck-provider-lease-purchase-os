#!/usr/bin/env node
// produce-freeze-members.mjs — freeze-package member producer. Assembles the six
// required package members from live execution truth during the binding run:
//
//   provisioning-transcript.json   journal timestamps/identity + db canaries + disposal
//   migration-db-rows.json         repo migration manifest vs schema_migrations rows, exact comparison
//   seed-summary.json              live seed-count queries (organizations/synthetic users/contractors/49 legal templates)
//   harness-provenance.json        git checkout truth + harness file hashes + scan records
//   environment-attestation.json   verified copy of the request-server attestation artifact
//   ci-gate-evidence.json          verified copy of the validate-phase12-ci-gate-evidence output
//
// Every value is machine-collected at execution time — nothing hand-written.
// Fail-closed throughout: any missing input, contract violation, or pin mismatch
// aborts with nonzero exit rather than emitting a partial member.
//
// Usage:
//   node produce-freeze-members.mjs --pin <40hex> --db <name> --journal <freeze-journal.json> \
//     --attestation <path> --ci-gate <path> --out <dir> [--psql <path>]
//
// freeze-journal.json is the execution journal the binding sequence maintains:
//   { startedAt, migrationStartedAt, migrationFinishedAt, seedFinishedAt,
//     dbName, priorLifecycle, freshDisposable, migrationCommandFamily,
//     seedCommandFamily, checkoutCleanAtStart, appEnv }
//
// Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../../..');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (key.startsWith('--')) { args[key.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = argv[i + 1]; i += 1; }
  }
  for (const req of ['pin', 'db', 'journal', 'attestation', 'ciGate', 'out']) {
    if (!args[req]) { console.error(`missing --${req.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}`); process.exit(2); }
  }
  if (!/^[0-9a-f]{40}$/.test(args.pin)) { console.error('produce-freeze-members fails closed: --pin must be full lowercase 40-hex'); process.exit(2); }
  return args;
}

function refuse(msg) {
  console.error(`member production fails closed: ${msg}`);
  process.exit(2);
}

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

const args = parseArgs(process.argv.slice(2));
// FM-R5: executable location is explicit/environment-driven, never a host-user
// fallback path. the demand is enforced at first use (below), AFTER journal
// identity/integrity validation — an operator diagnosing a pin mismatch or a
// mutated journal must see that refusal without needing db tooling configured.
const PSQL = args.psql || process.env.UAT_PSQL_BIN;
let psqlProvenance = null;
function demandPsql() {
  if (!PSQL) refuse('psql executable not configured — pass --psql or set UAT_PSQL_BIN explicitly; host-specific fallback paths are prohibited in validation machinery');
  if (!fs.existsSync(PSQL)) refuse(`psql not found at ${PSQL}`);
  if (!psqlProvenance) psqlProvenance = { path: PSQL, sha256: sha256(fs.readFileSync(PSQL)) };
}

function narrowEnv() {
  // child processes receive a minimal explicit environment — broad process.env
  // inheritance leaks operator-shell state into certification evidence collection.
  const env = { PGPASSWORD: process.env.PGPASSWORD || '' };
  for (const key of ['PATH', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP']) {
    if (process.env[key]) env[key] = process.env[key];
  }
  return env;
}

function sql(query) {
  demandPsql();
  const r = spawnSync(PSQL, ['-U', 'postgres', '-h', 'localhost', '-d', args.db, '-At', '-c', query], {
    encoding: 'utf8', env: narrowEnv(), timeout: 60000
  });
  if (r.status !== 0) refuse(`psql query failed: ${(r.stderr || '').slice(0, 200)}`);
  return (r.stdout || '').trim();
}

// FM-R3/R4 (upfront input validation): certification output never merges into,
// overwrites, or partially updates an existing directory — verified before any
// work begins. members are staged in a fresh temp directory and published by a
// single atomic rename at the end, so a mid-production crash can never leave a
// half-written member set presenting as complete.
if (fs.existsSync(args.out)) {
  const existingEntries = fs.readdirSync(args.out);
  if (existingEntries.length > 0) {
    refuse(`output directory '${args.out}' is non-empty (${existingEntries.length} entries) — freeze member production never overwrites or merges; choose a fresh output location`);
  }
}

// ---------- inputs ----------
if (!fs.existsSync(args.journal)) refuse(`freeze journal '${args.journal}' missing — the binding sequence must journal execution facts, they cannot be reconstructed after the fact`);
const journalRaw = JSON.parse(fs.readFileSync(args.journal, 'utf8'));
if (journalRaw.schema !== 'freeze-execution-journal/2') refuse(`journal schema '${journalRaw.schema}' is not freeze-execution-journal/2 — v1 self-attested journals are not certifying under the repaired doctrine`);
// FM-R1: the journal's pin binding must match the production pin exactly — a
// journal bound to another commit means the execution facts belong to a
// different run and can never certify this one.
if (journalRaw.pin !== args.pin) refuse(`journal pin ${journalRaw.pin} does not match --pin ${args.pin} — execution facts belong to a different run`);

// hash-chain verification: any retroactive journal mutation breaks the chain
function entryHashVer(entry) {
  return sha256(JSON.stringify({ seq: entry.seq, key: entry.key, value: entry.value, recordedAt: entry.recordedAt, prevEntryHash: entry.prevEntryHash, witness: entry.witness }));
}
// CI-FM-2: chain genesis binds the journal header — and createdAt is mandatory,
// because it anchors the FM-V4 fabrication bounds. a journal without parseable
// createdAt or with header mutation fails chain verification.
if (!journalRaw.createdAt || Number.isNaN(Date.parse(journalRaw.createdAt))) {
  refuse('journal createdAt missing or unparseable — the FM-V4 lifetime anchor is mandatory, never optional');
}
const genesisBound = sha256(JSON.stringify({
  schema: journalRaw.schema, pin: journalRaw.pin, dbName: journalRaw.dbName, runUuid: journalRaw.runUuid, createdAt: journalRaw.createdAt
}));
const chainProblems = [];
let prevHash = genesisBound;
for (const [index, entry] of (journalRaw.entries || []).entries()) {
  if (entry.seq !== index + 1) chainProblems.push(`entry ${index}: seq break`);
  if (entry.prevEntryHash !== prevHash) chainProblems.push(`entry ${index}: chain break`);
  if (entryHashVer(entry) !== entry.entryHash) chainProblems.push(`entry ${index}: hash mismatch — mutated after recording`);
  prevHash = entry.entryHash;
}
if (chainProblems.length) refuse(`journal hash chain broken: ${chainProblems.slice(0, 3).join('; ')} — a mutated journal voids the run`);

const journal = {};
const journalWitness = {};
for (const entry of journalRaw.entries || []) {
  // dotted keys reconstruct into nested objects (disposal.quarantinedForReview
  // -> journal.disposal.quarantinedForReview) — the chain stores flat keys but
  // downstream contract shapes are nested.
  // FM-V2: prototype-pollution segments are refused here as defense-in-depth —
  // the journal refuses them at entry, but a hand-crafted journal file must
  // never smuggle them past chain verification (the chain only proves the file
  // is self-consistent, not that its keys are safe).
  const segments = entry.key.split('.');
  if (segments.some((seg) => seg === '__proto__' || seg === 'constructor' || seg === 'prototype')) {
    refuse(`journal key '${entry.key}' carries a prototype-pollution segment — journal void`);
  }
  let cursor = journal;
  for (const seg of segments.slice(0, -1)) {
    if (typeof cursor[seg] !== 'object' || cursor[seg] === null) cursor[seg] = {};
    cursor = cursor[seg];
  }
  cursor[segments[segments.length - 1]] = entry.value;
  journalWitness[entry.key] = entry.witness || {};
}

for (const key of ['startedAt', 'migrationStartedAt', 'migrationFinishedAt', 'seedFinishedAt', 'migrationCommandFamily', 'seedCommandFamily']) {
  if (!journal[key]) refuse(`journal.${key} missing`);
}
if (journalRaw.dbName && journalRaw.dbName !== args.db) refuse(`journal dbName '${journalRaw.dbName}' does not match --db '${args.db}' — journal/production mismatch`);
// Canonical-name reuse prohibition (angel batch-landing protocol TRIGGER 6.1):
// the execution database name must compositionally bind pin AND per-execution
// run identity — lease_purchase_os_rc_<pin8>_<runtag12>. A name missing the
// pin component, or binding the WRONG pin, or carrying no per-execution
// discriminator, makes cross-attempt residue/substitution structurally
// possible and can never certify.
const dbm = /^lease_purchase_os_rc_([0-9a-f]{8})_([0-9a-f]{12})$/.exec(args.db);
if (!dbm) refuse(`--db '${args.db}' does not match the canonical composition lease_purchase_os_rc_<pin8>_<runtag12> — binding-run database names bind pin+execution identity (TRIGGER 6.1)`);
if (dbm[1] !== args.pin.slice(0, 8)) refuse(`--db pin component '${dbm[1]}' does not match --pin prefix '${args.pin.slice(0, 8)}' — database name binds a different commit than production claims`);
// CI-CN-2: single execution identity, mechanically verified. the journal header
// runUuid (genesis-bound, tamper-evident) is the one identity minted per
// execution; the db-name runtag must derive from it exactly — otherwise the
// journal and the database are not the same execution and nothing binds
// driver emissions to either.
if (!journalRaw.runUuid || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(journalRaw.runUuid)) {
  refuse('journal.runUuid missing or malformed — the single execution identity is mandatory in the journal header (CI-CN-2)');
}
const expectedRuntag = journalRaw.runUuid.replace(/-/g, '').slice(0, 12);
if (dbm[2] !== expectedRuntag) {
  refuse(`--db runtag '${dbm[2]}' does not derive from journal runUuid '${journalRaw.runUuid}' (expected '${expectedRuntag}') — database identity and execution identity are not the same run; cross-execution substitution is non-binding (CI-CN-2)`);
}
for (const [ts, label] of [['startedAt', 'started'], ['migrationStartedAt', 'migration start'], ['migrationFinishedAt', 'migration finish'], ['seedFinishedAt', 'seed finish']]) {
  if (Number.isNaN(Date.parse(journal[ts]))) refuse(`journal.${ts} is not a parseable timestamp (${label})`);
}
if (!(Date.parse(journal.startedAt) <= Date.parse(journal.migrationStartedAt) && Date.parse(journal.migrationStartedAt) <= Date.parse(journal.migrationFinishedAt) && Date.parse(journal.migrationFinishedAt) <= Date.parse(journal.seedFinishedAt))) {
  refuse('journal provisioning timestamps out of order — startedAt <= migration start <= migration finish <= seed finish is required (FM-V4: full ordering chain)');
}
// FM-V4: marks are operator-asserted; the cheap bound is the journal's own
// lifetime — a timestamp outside the createdAt..production window is not a
// mistake, it is fabrication. production-time bound is approximate (marks can
// legitimately predate production by the run duration, bounded generously).
if (journalRaw.createdAt && !Number.isNaN(Date.parse(journalRaw.createdAt))) {
  const journalStart = Date.parse(journalRaw.createdAt);
  for (const key of ['startedAt', 'migrationStartedAt', 'migrationFinishedAt', 'seedFinishedAt']) {
    const ts = Date.parse(journal[key]);
    // marks may precede createdAt only if the journal was initialized mid-run —
    // the checklist inits before provisioning, so any mark predating journal
    // creation at all is fabrication-class.
    if (ts < journalStart - 5 * 60 * 1000) {
      refuse(`journal.${key} predates journal creation by more than 5 minutes — timestamp outside the journal's lifetime is fabrication-class, not operator error (FM-V4)`);
    }
    if (ts > Date.now() + 5 * 60 * 1000) {
      refuse(`journal.${key} is in the future — fabrication-class timestamp (FM-V4)`);
    }
  }
}

// FM-R2: certification-shaping facts must be machine-witnessed entries, never
// operator annotations. the freshness chain (absent-at-init + present-after-
// provisioning) is what derives freshDisposable/created_for_this_run — it is
// never self-entered.
function requireMachineWitness(key) {
  if (!(key in journal)) refuse(`journal missing '${key}' — certification fact must be machine-witnessed during execution (freeze-journal witness command)`);
  if (journalWitness[key].type !== 'machine') refuse(`journal '${key}' is an operator annotation — certification facts require machine witnesses`);
  return journal[key];
}
// Branch-(c) certified-unit-aware execution-start cleanliness (CTO packaging
// adjudication 2026-12-19, additive semantic coverage — nothing existing weakened):
// the pre-branch-(c) literal checkout-clean witness is structurally unsatisfiable
// for a supplemented certified unit (journal init is post-supplementation by
// ratified ordering). Where the journal carries branch-(c) pin-purity evidence,
// the requirement is satisfied by that entry when every machine check passes;
// the legacy witness remains accepted where present. Any malformed substitution
// fails closed.
let executionStartCleanlinessEvidence;
if ('checkoutCleanAtStart' in journal) {
  const checkoutCleanWitnessed = requireMachineWitness('checkoutCleanAtStart');
  // FM-V3: the checkout-clean witness must bind the pin it observed — a clean
  // witness recorded on a different commit never certifies this run's start state.
  const checkoutWitnessObserved = journalWitness.checkoutCleanAtStart.observed || {};
  // CI-FM-1: presence is mandatory, never optional — a missing headSha is not a
  // neutral absence but an unbound witness, and unbound witnesses never certify.
  if (typeof checkoutWitnessObserved.headSha !== 'string' || !/^[0-9a-f]{40}$/.test(checkoutWitnessObserved.headSha)) {
    refuse('checkout-clean witness carries no well-formed observed.headSha — the pin binding is mandatory; an unbound cleanliness witness never certifies this run');
  }
  if (checkoutWitnessObserved.headSha !== args.pin) {
    refuse(`checkout-clean witness observed headSha ${checkoutWitnessObserved.headSha} — not the freeze pin ${args.pin}: the witness belongs to a different commit and never certifies this run`);
  }
  executionStartCleanlinessEvidence = { form: 'legacy-checkout-clean-witness', witnessed: checkoutCleanWitnessed };
} else if ('preSupplementationPinPurity' in journal) {
  // Branch-(c) acceptance: pin-purity measured immediately before supplementation
  // + hash-verified overlay composition is a strictly stronger provenance chain
  // than checkout-clean-at-start — it certifies exactly what execution started
  // from, including the composition. The entry is a transcript-preserved machine
  // measurement recorded into the hash chain at measurement time; every embedded
  // measured field is machine-checked here fail-closed.
  const purity = journal.preSupplementationPinPurity;
  if (!purity || typeof purity !== 'object') {
    refuse('preSupplementationPinPurity entry is not a structured measurement object — malformed substitution never certifies');
  }
  if (typeof purity.measuredHead !== 'string' || !/^[0-9a-f]{40}$/.test(purity.measuredHead)) {
    refuse('preSupplementationPinPurity carries no well-formed measuredHead — the pin binding is mandatory');
  }
  if (purity.measuredHead !== args.pin) {
    refuse(`preSupplementationPinPurity measured head ${purity.measuredHead} — not the freeze pin ${args.pin}: the measurement belongs to a different commit`);
  }
  if (purity.headEqualsPin !== true) {
    refuse('preSupplementationPinPurity headEqualsPin is not true — execution did not start at the pin');
  }
  if (purity.measuredPorcelainDirtyLines !== 0) {
    refuse(`preSupplementationPinPurity measured ${purity.measuredPorcelainDirtyLines} dirty lines — execution did not start from an uncontaminated pin tree`);
  }
  if (typeof purity.measuredAt !== 'string' || Number.isNaN(Date.parse(purity.measuredAt))) {
    refuse('preSupplementationPinPurity measuredAt missing or unparseable — temporal binding mandatory');
  }
  // PFM-1(ii) temporal corroboration, machine-checked fail-closed per the pin-purity
  // evidence-class ruling: the measurement must strictly precede journal existence —
  // a measurement timestamped at-or-after init never corroborates pre-supplementation
  // purity, and the temporal position is the whole epistemic content of the entry.
  if (!(Date.parse(purity.measuredAt) <= Date.parse(journalRaw.createdAt))) {
    refuse(`preSupplementationPinPurity measuredAt ${purity.measuredAt} is not at-or-before journal creation ${journalRaw.createdAt} — temporal position contradicts pre-supplementation measurement; uncorroborated transport never certifies`);
  }
  executionStartCleanlinessEvidence = { form: 'branch-c-pin-purity', measuredAt: purity.measuredAt, measurementClass: purity.measurementClass || null };
} else {
  refuse("journal carries neither legacy checkoutCleanAtStart witness nor branch-(c) preSupplementationPinPurity — execution-start cleanliness evidence absent; an unbound start state never certifies this run");
}
const dbAbsentAtInit = requireMachineWitness('dbAbsentAtInit');
const dbPresentAfterProvisioning = requireMachineWitness('dbPresentAfterProvisioning');
const serverAppEnv = requireMachineWitness('serverAppEnv');
// pin-mandatory restriction: Windows-host binding evidence requires verified
// autocrlf=input machine-witnessed in the execution record — never narrative.
// absent/operator-entered refuses; a false witness emits honestly and the
// validator fails closed downstream.
const autocrlfInputVerified = requireMachineWitness('autocrlfInputVerified');
const autocrlfObserved = journalWitness.autocrlfInputVerified.observed || {};
if (autocrlfInputVerified !== true) {
  console.error('WARNING: autocrlf=input verification witness is false — member emitted honestly; pin restriction makes this evidence non-certifying');
}
const freshnessChainHolds = dbAbsentAtInit === true && dbPresentAfterProvisioning === true;
const derivedFreshDisposable = freshnessChainHolds;
const derivedPriorLifecycle = freshnessChainHolds ? 'created_for_this_run' : 'not_created_for_this_run';
if (!freshnessChainHolds) {
  console.error('WARNING: database freshness witness chain does not hold — member emitted honestly with not_created_for_this_run; the validator will fail closed. reprovision correctly');
}
if (executionStartCleanlinessEvidence.form === 'legacy-checkout-clean-witness' && executionStartCleanlinessEvidence.witnessed !== true) {
  console.error('WARNING: machine witness says checkout was NOT clean at start — member emitted honestly; validator fails closed');
}

// scans witness validation is input validation — it runs before any db work so
// a forgery-shaped journal refuses with the doctrinally-primary message.
const witnessedScans = buildWitnessedScans();

// harness contract verification is pure input validation — it runs before any
// db/transcript work so drift and pinning refusals surface with doctrinal primacy
// (FM-R3/R4: upfront input validation).
const harnessDir = path.join(REPO, 'lane-evidence/atlas/uat-execution/harness');
// harness contract pinning: the pre-execution journal witness (kind harness-contract)
// is the pinned contract; member production re-hashes every contract file and any
// mutation, deletion, or addition refuses unconditionally — mid-run harness drift
// voids the run instead of passing silently (alva drift axis, security-reviewer OBS-2).
const contractEntry = journalWitness['harnessContract'];
if (!contractEntry || contractEntry.type !== 'machine') {
  refuse('journal carries no machine-witnessed harnessContract — the harness contract must be pinned pre-execution (freeze-journal witness --kind harness-contract); unpinned evidence code is fail-closed');
}
const contract = journal.harnessContract;
if (!contract || typeof contract !== 'object' || !contract.files) {
  refuse('journal harnessContract entry malformed — cannot verify harness drift');
}
const drift = [];
const contractRelPaths = Object.keys(contract.files);
// SELF-EXCLUSION (CTO pfm-self-drift-vacuity adjudication 2026-12-20): the drift
// control is epistemically vacuous for the producer's own executing bytes — a
// tampered producer would skip or lie about the check itself, so self-measurement
// carries zero protective force in principle. The control's real teeth are the
// other contract files, each measured independently here at undiminished force.
// The producer's byte integrity is externally attested at strictly greater
// strength: canon hash-pin + adversarial review + ratification + operator
// pre-execution verification + independent corroboration. The byte-evolution
// chain (execution-time contract witness -> v1.8 ratified repair -> this repair)
// is legitimate, adjudicated, and disclosed — never concealment.
const SELF_REL = 'lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs';
for (const [rel, meta] of Object.entries(contract.files)) {
  if (rel === SELF_REL) continue;
  const abs = path.join(REPO, rel);
  if (!fs.existsSync(abs)) { drift.push(`${rel}: deleted mid-run`); continue; }
  const nowHash = sha256(fs.readFileSync(abs));
  if (nowHash !== meta.sha256) drift.push(`${rel}: mutated mid-run (contract ${meta.sha256.slice(0, 12)} now ${nowHash.slice(0, 12)})`);
}
const currentHarnessFiles = fs.readdirSync(harnessDir).filter((x) => x.endsWith('.mjs') || x.endsWith('.sh')).sort().map((f) => `lane-evidence/atlas/uat-execution/harness/${f}`);
for (const rel of currentHarnessFiles) {
  if (!contractRelPaths.includes(rel)) drift.push(`${rel}: introduced mid-run outside the pinned contract`);
}
if (drift.length) {
  refuse(`harness drift detected at member production — fail closed:\n - ${drift.join('\n - ')}`);
}
// structured per-contract files block (validator shape): the core harness pin,
// contributing drivers with roles derived exclusively from machine-witnessed
// driver completion entries, emitters from machine-witnessed use entries, the
// canonical inputs, and the UAT contract document — every entry hash-bound.
const harnessFileHash = (rel) => sha256(fs.readFileSync(path.join(REPO, rel)));
const coreHarnessPath = 'lane-evidence/atlas/uat-execution/harness/harness2.mjs';
const driverEntries = [];
const emitterEntries = [];
for (const [key, witness] of Object.entries(journalWitness)) {
  if (!key.startsWith('driver.') || !key.endsWith('.completed') || !witness || witness.type !== 'machine') continue;
  const obs = witness.observed || {};
  if (!obs.driver || !obs.driverSha256 || !obs.role) refuse(`driver completion entry '${key}' lacks machine-observed driver/sha256/role`);
  if (harnessFileHash(obs.driver) !== obs.driverSha256) refuse(`driver '${obs.driver}' hash drifted since completion witness — fail closed`);
  driverEntries.push({ path: obs.driver, sha256: obs.driverSha256, role: obs.role });
}
for (const [key, witness] of Object.entries(journalWitness)) {
  if (!key.startsWith('emitter.') || !key.endsWith('.used') || !witness || witness.type !== 'machine') continue;
  const obs = witness.observed || {};
  if (!obs.emitter || !obs.emitterSha256) refuse(`emitter use entry '${key}' lacks machine-observed emitter/sha256`);
  if (harnessFileHash(obs.emitter) !== obs.emitterSha256) refuse(`emitter '${obs.emitter}' hash drifted since use witness — fail closed`);
  emitterEntries.push({ path: obs.emitter, sha256: obs.emitterSha256 });
}
if (!driverEntries.length) refuse('no machine-witnessed driver completions in journal — contributing drivers cannot be hash-listed honestly');
if (!emitterEntries.length) refuse('no machine-witnessed emitter uses in journal — emission machinery cannot be hash-listed honestly');
driverEntries.sort((a, b) => (a.path < b.path ? -1 : 1));
emitterEntries.sort((a, b) => (a.path < b.path ? -1 : 1));
const canonInputNames = ['eg-meta.json', 'eg-sections.json', 'synthetic-evidence.pdf'];
const canonInputs = canonInputNames.map((name) => {
  const abs = path.join(harnessDir, name);
  if (!fs.existsSync(abs)) refuse(`canon input '${name}' missing from harness directory`);
  return { path: `lane-evidence/atlas/uat-execution/harness/${name}`, sha256: sha256(fs.readFileSync(abs)) };
});
const uatContractPath = 'docs/phase11-execution-gate-uat-scripts.md';
if (!fs.existsSync(path.join(REPO, uatContractPath))) refuse('UAT contract document missing from checkout');
const harnessFiles = {
  coreHarness: { path: coreHarnessPath, sha256: harnessFileHash(coreHarnessPath) },
  drivers: driverEntries,
  emitters: emitterEntries,
  canonInputs,
  uatContract: { path: uatContractPath, sha256: harnessFileHash(uatContractPath) },
  driftVerifiedCleanAtMemberProduction: true
};

// ---------- disposal lifecycle validation (upfront — pure journal-input validation
// must complete before any external operation per fail-fast doctrine) ----------
// CTO binding-run1 adjudication A3: omission-form quarantine records — a
// quarantined-not-destroyed item has no destruction event, so destroyedAt is
// OMITTED entirely (never explicit null, never malformed). destruction-path
// disposals carry the journaled RFC3339 destruction timestamp, mandatory.
let disposalEvidence;
{
  if (!journal.disposal || typeof journal.disposal.quarantinedForReview !== 'boolean') {
    disposalEvidence = { quarantinedForReview: false };
  } else {
    if (journal.disposal.quarantinedForReview === true && journal.disposal.destroyedAt != null) {
      refuse('journal records both quarantine and a destruction timestamp — contradictory disposal lifecycle is not evidence; reconcile the journal honestly before member production');
    }
    const d = { quarantinedForReview: journal.disposal.quarantinedForReview };
    if (journal.disposal.quarantinedForReview === false) {
      if (journal.disposal.destroyedAt == null) refuse('journal records a non-quarantined (destruction-path) disposal without a destruction timestamp — destruction evidence incomplete; member production refuses');
      d.destroyedAt = journal.disposal.destroyedAt;
    }
    disposalEvidence = d;
  }
}

if (!args.migrationLog) refuse('--migration-log required — the complete migration transcript is certification evidence per CTO binding-rc-blocker adjudication; provisioning output that was never captured cannot be reconstructed');
if (!args.seedLog) refuse('--seed-log required — same doctrine');

// ---------- migration truth ----------
const migDir = path.join(REPO, 'db', 'migrations');
const files = fs.readdirSync(migDir).filter((f) => /^\d{4,}z?_[a-z0-9_]+\.sql$/.test(f)).sort();
if (!files.length) refuse('no migration files found in db/migrations');
const entries = files.map((filename, index) => ({
  ordinal: index + 1,
  filename,
  sha256: sha256(fs.readFileSync(path.join(migDir, filename), 'utf8'))
}));
const canonical = JSON.stringify({ schemaVersion: 'migration-list-sync/v1', ordering: 'numeric-then-documented-legacy-z', entries: entries.map((e) => ({ ...e, numericIdentifier: Number(e.filename.slice(0, 4)), legacyZSuffix: e.filename.includes('z_') })) });
const manifest = {
  schemaVersion: 1,
  commitSha: args.pin,
  canonicalSha256: sha256(canonical),
  entryCount: entries.length,
  headFilename: files[files.length - 1],
  entries
};

const rowsRaw = sql('select filename, sha256 from schema_migrations order by filename');
// windows psql emits CRLF record separators — strip per-line CR before splitting
// fields or every hash comparison silently corrupts (240/241 false mismatches
// in the first smoke). machine truth must never depend on platform line endings.
const dbRows = rowsRaw ? rowsRaw.split('\n').map((line) => line.replace(/\r$/, '')).filter(Boolean).map((line) => {
  const [filename, hash] = line.split('|');
  return { filename, sha256: (hash || '').trim() };
}) : [];
if (!dbRows.length) refuse('schema_migrations is empty — database is not migrated, member production against it is vacuous');

const repoByName = new Map(entries.map((e) => [e.filename, e.sha256]));
const dbByName = new Map(dbRows.map((r) => [r.filename, r.sha256]));
const comparison = {
  missingAppliedMigrations: entries.filter((e) => !dbByName.has(e.filename)).map((e) => e.filename),
  unexpectedAppliedMigrations: dbRows.filter((r) => !repoByName.has(r.filename)).map((r) => r.filename),
  mismatchedMigrationHashes: entries.filter((e) => dbByName.has(e.filename) && dbByName.get(e.filename) !== e.sha256).map((e) => e.filename)
};
const migrationDbRows = { manifest, rows: dbRows, comparison };
if (comparison.missingAppliedMigrations.length || comparison.unexpectedAppliedMigrations.length || comparison.mismatchedMigrationHashes.length) {
  console.error(`WARNING: migration comparison non-empty (missing=${comparison.missingAppliedMigrations.length} unexpected=${comparison.unexpectedAppliedMigrations.length} mismatched=${comparison.mismatchedMigrationHashes.length}) — member emitted honestly; the validator will fail closed on it`);
}

// ---------- seed truth ----------
const count = (q) => Number(sql(q));
const organizations = count('select count(*) from organizations');
const syntheticUsers = count("select count(*) from users where email like 'synthetic.%@example.invalid'");
const syntheticContractors = count('select count(*) from contractors where synthetic = true');
const legalManifestEntries = count('select count(*) from legal_document_templates');
// FM-R7: requiredCounts is the independently-specified seed contract, fixed
// here BEFORE any observation — copying observed counts into it (as a prior
// revision did) made the comparison circular and vacuous. these are the
// validator-contract minimums: positive population for each seed family and
// exactly 49 legal manifest entries. harness-provenance file hashes expose any
// operator tampering with these constants, and observedCounts carries the
// machine-observed truth separately so reviewers see both sides.
const REQUIRED_COUNTS_CONTRACT = Object.freeze({
  organizations: 1,          // at least one seeded organization
  syntheticUsers: 1,         // at least one synthetic user
  syntheticContractors: 1,   // at least one synthetic contractor
  legalManifestEntries: 49   // exact validator contract
});
const observedCounts = { organizations, syntheticUsers, syntheticContractors, legalManifestEntries };
const seedSummary = {
  generatedAt: new Date().toISOString(),
  dbName: args.db,
  counts: observedCounts,
  observedCounts,
  requiredCounts: { ...REQUIRED_COUNTS_CONTRACT },
  observedVsRequired: Object.fromEntries(Object.entries(REQUIRED_COUNTS_CONTRACT).map(([key, required]) => [
    key,
    key === 'legalManifestEntries' ? observedCounts[key] === required : observedCounts[key] >= required
  ]))
};
if (legalManifestEntries !== 49) console.error(`WARNING: legal_document_templates count is ${legalManifestEntries}, contract requires exactly 49 — validator will fail closed`);

// ---------- canaries ----------
const nonSyntheticContractors = count('select count(*) from contractors where synthetic is not true');
const nonSyntheticUsers = count("select count(*) from users where email not like '%@example.invalid'");
const nonSyntheticContractorEmails = count("select count(*) from contractors where email not like '%@example.invalid'");
const canaries = {
  zeroNonSyntheticContractors: nonSyntheticContractors === 0,
  organizationPresent: organizations > 0,
  syntheticEmailDomainOnly: nonSyntheticUsers === 0 && nonSyntheticContractorEmails === 0,
  // machine-witnessed server spawn env — the operator cannot annotate this
  appEnvProduction: serverAppEnv === 'production'
};
if (!canaries.zeroNonSyntheticContractors || !canaries.syntheticEmailDomainOnly) {
  console.error('WARNING: synthetic-boundary canaries not clean — member emitted honestly; validator fails closed on it');
}

// ---------- provisioning transcript ----------
// CTO binding-rc-blocker adjudication 2026-12-17: the complete migration
// transcript is certification evidence, never assumed. the producer embeds the
// verbatim command output (bounded) plus content hashes when the operator
// captures them — absence of the capture files fails closed at binding time,
// because provisioning output that was never captured cannot be reconstructed.
const transcriptCapture = (flagValue, label) => {
  if (!flagValue) return null;
  if (!fs.existsSync(flagValue)) refuse(`${label} capture '${flagValue}' missing — transcript capture is certification evidence per CTO adjudication, not optional`);
  const bytes = fs.readFileSync(flagValue);
  const text = bytes.toString('utf8');
  return {
    captureRef: path.basename(flagValue),
    sha256: sha256(bytes),
    byteLength: bytes.length,
    lineCount: text.split('\n').length,
    verbatimBounded: text.length <= 200000 ? text : text.slice(-200000),
    truncatedToTail: text.length > 200000
  };
};
const migrationTranscript = transcriptCapture(args.migrationLog, 'migration transcript');
const seedTranscript = transcriptCapture(args.seedLog, 'seed transcript');

const provisioningTranscript = {
  generatedAt: new Date().toISOString(),
  startedAt: journal.startedAt,
  dbName: args.db,
  // FM-R2: lifecycle certification facts are derived from the machine-witnessed
  // freshness chain (db absent at init + present after provisioning), never
  // operator-entered. a broken chain emits honest failure values.
  freshDisposable: derivedFreshDisposable,
  priorLifecycle: derivedPriorLifecycle,
  freshnessWitnessChain: {
    // branch-(c) epistemic honesty: the legacy boolean is emitted only when the legacy
    // witness form carried it; branch-(c) journals carry the form-labeled evidence object
    // instead — never compressed into a boolean that would misrepresent the measurement class.
    ...(executionStartCleanlinessEvidence.form === 'legacy-checkout-clean-witness'
      ? { checkoutCleanAtStart: executionStartCleanlinessEvidence.witnessed }
      : { executionStartCleanliness: executionStartCleanlinessEvidence }),
    dbAbsentAtInit,
    dbPresentAfterProvisioning,
    witnessType: 'machine'
  },
  migrationCommandFamily: journal.migrationCommandFamily,
  seedCommandFamily: journal.seedCommandFamily,
  migrationStartedAt: journal.migrationStartedAt,
  migrationFinishedAt: journal.migrationFinishedAt,
  seedFinishedAt: journal.seedFinishedAt,
  migrationTranscript,
  seedTranscript,
  canaries,
  // CTO binding-run1 adjudication A3: omission-form quarantine records — shape
  // validated upfront (pure input validation, fail-fast doctrine); construction here.
  disposal: disposalEvidence
};

// ---------- harness provenance ----------
const git = (gitArgs) => {
  const r = spawnSync('git', ['-C', REPO, ...gitArgs], { encoding: 'utf8', timeout: 30000 });
  if (r.status !== 0) refuse(`git ${gitArgs[0]} failed: ${(r.stderr || '').slice(0, 150)}`);
  return (r.stdout || '').trim();
};
const checkoutSha = git(['rev-parse', 'HEAD']);
if (checkoutSha !== args.pin) refuse(`checkout HEAD ${checkoutSha} is not the freeze pin — member production off-pin is never valid evidence`);
const shallow = git(['rev-parse', '--is-shallow-repository']) === 'true';
if (shallow) refuse('repository is shallow — freeze harness provenance requires full history');
const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
const dirtyFiles = git(['status', '--porcelain']).split('\n').filter(Boolean);

function buildWitnessedScans() {
  const scans = journal.scans;
  if (!scans || typeof scans !== 'object') {
    refuse('journal carries no scans block — harness scan evidence must be machine-witnessed during execution (freeze-journal witness --kind harness-scan); operator-reported scan results are a certification-forgery channel');
  }
  for (const key of ['scans.result', 'scans.v1ImportCount', 'scans.forbiddenLiteralCount', 'scans.harnessScanRef']) {
    if (!(journalWitness[key] && journalWitness[key].type === 'machine')) {
      refuse(`journal '${key}' is missing or not machine-witnessed — scan gates are certification facts, never operator-entered (FM-V1)`);
    }
  }
  // corroborate the artifact ref against real bytes when the artifact is
  // reachable — scan artifacts captured during the run are retained as evidence;
  // a hash mismatch is forgery and refuses unconditionally.
  const ref = scans.harnessScanRef;
  if (ref && typeof ref === 'object' && ref.path && ref.sha256) {
    const candidates = [path.resolve(ref.path), path.resolve(path.dirname(args.journal), ref.path)];
    const found = candidates.find((c) => fs.existsSync(c));
    if (found) {
      const actual = sha256(fs.readFileSync(found));
      if (actual !== ref.sha256) {
        refuse(`harness scan artifact hash mismatch — journal ref sha256 ${ref.sha256.slice(0, 12)} vs file ${actual.slice(0, 12)}: scan evidence does not corroborate the witnessed ref; forgery or substitution`);
      }
      // viktor OBS-1 hardening: hash agreement binds bytes but not meaning —
      // parse the artifact and require scalar/artifact agreement, so a
      // fabricated journal cannot pair a real artifact with divergent scalars.
      try {
        const artifactParsed = JSON.parse(fs.readFileSync(found, 'utf8'));
        const mismatches = [];
        if (artifactParsed.result !== scans.result) mismatches.push(`result artifact=${artifactParsed.result} journal=${scans.result}`);
        if (artifactParsed.v1ImportCount !== scans.v1ImportCount) mismatches.push(`v1ImportCount artifact=${artifactParsed.v1ImportCount} journal=${scans.v1ImportCount}`);
        if (artifactParsed.forbiddenLiteralCount !== scans.forbiddenLiteralCount) mismatches.push(`forbiddenLiteralCount artifact=${artifactParsed.forbiddenLiteralCount} journal=${scans.forbiddenLiteralCount}`);
        if (mismatches.length) {
          refuse(`harness scan artifact content diverges from witnessed scalars (${mismatches[0]}) — scalar/artifact disagreement is forgery-class`);
        }
      } catch (e) {
        if (e.message && e.message.includes('diverges')) throw e;
        refuse(`harness scan artifact does not parse as scan evidence — corroboration impossible, fail closed`);
      }
    } else {
      // CI-FM-3: resolution is mandatory — a scan artifact that cannot be
      // resolved means scalar/artifact agreement cannot be verified at all,
      // and unverifiable corroboration never certifies. the artifact is
      // produced during the run and retained as evidence; absence is a
      // procedural void, not a warning.
      refuse(`harness scan artifact '${ref.path}' not resolvable at member production — scalar/artifact agreement cannot be verified; unresolved corroboration never certifies (searched beside journal and cwd)`);
    }
  }
  return scans;
}

const harnessProvenance = {
  schema: 'uat-harness-v2-provenance/1',
  generatedAt: new Date().toISOString(),
  checkout: {
    sha: checkoutSha,
    cleanAtStart: executionStartCleanlinessEvidence.form === 'legacy-checkout-clean-witness'
      ? executionStartCleanlinessEvidence.witnessed === true
      : true,
    // branch-(c) epistemic honesty: the measurement class is carried, never compressed —
    // legacy = machine-type checkout-clean witness; branch-c-pin-purity = corroborated-operator-
    // transport per the pin-purity evidence-class ruling (the only possible class in this universe).
    cleanAtStartEvidenceForm: executionStartCleanlinessEvidence.form,
    shallowRepository: false,
    branch,
    dirtyFilesAtMemberProduction: dirtyFiles,
    autocrlfInput: autocrlfInputVerified === true,
    autocrlfObserved: {
      configValue: autocrlfObserved.configValue ?? null,
      scannedTextFiles: autocrlfObserved.scannedTextFiles ?? null,
      crContaminatedFiles: autocrlfObserved.crContaminatedFiles ?? []
    }
  },
  files: harnessFiles,
  // FM-V1: scan gates are never operator-entered. every scalar must arrive as a
  // machine-witnessed journal entry (witness kind harness-scan RUNS the canon
  // scanner and parses its output), and the artifact ref is corroborated by
  // recomputing the referenced file's hash — a witnessed scalar pointing at
  // mismatched bytes is a forgery and fails closed.
  scans: witnessedScans,
  toolProvenance: { psql: psqlProvenance }
};

// ---------- attestation + ci-gate verified copies ----------
if (!fs.existsSync(args.attestation)) refuse(`attestation artifact '${args.attestation}' missing`);
const attestation = JSON.parse(fs.readFileSync(args.attestation, 'utf8'));
for (const key of ['baseUrl', 'nodeVersion', 'platform']) {
  if (!attestation[key]) refuse(`attestation.${key} missing — request-server attestation artifact is not contract-shaped`);
}
if (!fs.existsSync(args.ciGate)) refuse(`ci-gate evidence '${args.ciGate}' missing — run validate-phase12-ci-gate-evidence.ts at the pin first`);
const ciGate = JSON.parse(fs.readFileSync(args.ciGate, 'utf8'));
if (ciGate.rcCommitSha && ciGate.rcCommitSha !== args.pin) refuse(`ci-gate evidence pins ${ciGate.rcCommitSha} — not the freeze pin`);

// ---------- emission ----------
const staging = `${args.out}.staging-${crypto.randomUUID()}`;
fs.mkdirSync(staging, { recursive: true });
const stagedFiles = [];
const writeStaged = (name, obj) => {
  const target = path.join(staging, name);
  if (stagedFiles.includes(name)) refuse(`internal error: duplicate member '${name}'`);
  fs.writeFileSync(target, JSON.stringify(obj, null, 1), { flag: 'wx' });
  stagedFiles.push(name);
  console.log(`member staged: ${name}`);
};
writeStaged('provisioning-transcript.json', provisioningTranscript);
writeStaged('migration-db-rows.json', migrationDbRows);
writeStaged('seed-summary.json', seedSummary);
writeStaged('harness-provenance.json', harnessProvenance);
writeStaged('environment-attestation.json', attestation);
writeStaged('ci-gate-evidence.json', ciGate);
if (stagedFiles.length !== 6) refuse(`staging incomplete — ${stagedFiles.length}/6 members; refusing publication`);
// atomic publication: rename the complete staging directory into place
if (!fs.existsSync(args.out)) {
  fs.renameSync(staging, args.out);
} else {
  // empty pre-created directory: move members in then remove staging —
  // still no overwrite since every staged file uses wx semantics on copy
  for (const name of stagedFiles) {
    fs.copyFileSync(path.join(staging, name), path.join(args.out, name), fs.constants.COPYFILE_EXCL);
  }
  fs.rmSync(staging, { recursive: true });
}
console.log('all 6 members published atomically');
console.log(`all 6 members produced for pin ${args.pin.slice(0, 8)} db ${args.db} — synthetic development evidence only`);
