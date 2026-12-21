#!/usr/bin/env node
// run-end-to-end-fixture-proof.mjs — deterministic end-to-end machinery proof
// for the RC-G24 chain at the current working-tree revision:
//
//   rehearsal driver outputs (fixture-normalized run identity)
//     -> emit-script-evidence -> negative-matrix aggregation
//     -> assemble-freeze-package (--fixture-members) -> scan-package-boundary
//     -> assemble-rc-g24-uat-rollup -> validate-rc-g24-uat-rollup
//     -> positive control: validator accepts schema/manifest/negative families
//     -> negative control: artifact tamper/deletion MUST fail closed
//
// Fixture doctrine: driver outputs are rehearsal-pinned (wrong-commit vs the
// proof revision) and member records are FIXTURE stubs. Nothing here is binding
// evidence. The proof target is machinery behavior only: valid shapes accepted,
// absent/tampered evidence rejected, containment and determinism enforced.
//
// Usage: node run-end-to-end-fixture-proof.mjs [--scratch <dir>]
// Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../../../..');
const HARNESS = path.join(REPO, 'lane-evidence/atlas/uat-execution/harness');
const UAT_OUTPUT = process.env.UAT_REHEARSAL_OUTPUT || 'C:/Users/scara/lane-work/uat-output';

const scratchIdx = process.argv.indexOf('--scratch');
const SCRATCH = scratchIdx !== -1 ? process.argv[scratchIdx + 1] : path.join(REPO, 'scratch', 'e2e-fixture-proof');

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: 600000, ...opts });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '', error: r.error };
}

function latest(pattern) {
  // driver outputs live both at the output root and inside per-run subdirs —
  // scan depth 2 and select by the timestamp embedded in the filename.
  const matches = [];
  const scan = (dir) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, f.name);
      if (f.isDirectory() && dir === UAT_OUTPUT) {
        try { scan(full); } catch { /* depth-2 only */ }
      } else if (f.isFile() && pattern.test(f.name) && !f.name.includes('partial') && !f.name.includes('ordering-violation')) {
        matches.push(full);
      }
    }
  };
  scan(UAT_OUTPUT);
  const ts = (p) => (path.basename(p).match(/(\d{4}-\d{2}-\d{2}-\d{4})-/) || [])[1] || '';
  matches.sort((a, b) => ts(a).localeCompare(ts(b)));
  return matches.length ? matches[matches.length - 1] : null;
}

function fail(msg) {
  console.error(`FIXTURE PROOF FAIL: ${msg}`);
  process.exit(1);
}

const report = { startedAt: new Date().toISOString(), steps: [], controls: [] };
function step(name, ok, detail) {
  report.steps.push({ name, ok, detail });
  console.log(`${ok ? 'ok' : 'FAIL'} ${name} — ${detail}`);
  if (!ok) fail(`${name}: ${detail}`);
}
function control(id, ok, detail) {
  report.controls.push({ id, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} control ${id} — ${detail}`);
}

// ---------- phase 1: fixture-normalized run identity ----------
fs.rmSync(SCRATCH, { recursive: true, force: true });
const fixtureInputDir = path.join(SCRATCH, 'fixture-inputs');
const seDir = path.join(SCRATCH, 'se');
fs.mkdirSync(fixtureInputDir, { recursive: true });
fs.mkdirSync(seDir, { recursive: true });

const runId = crypto.randomUUID();
const drivers = {
  'chain-fresh-complete': latest(/^out-uat-chain-fresh-complete-.*\.json$/),
  'chain-fresh-decline': latest(/^out-uat-chain-fresh-decline-.*\.json$/),
  'chain-fresh-suspend-then-consent': latest(/^out-uat-chain-fresh-suspend-then-consent-.*\.json$/),
  'g00-g03': latest(/^out-uat-g00-g03-.*\.json$/),
  'g11': latest(/^out-uat-g11-.*\.json$/),
  'g12': latest(/^out-uat-g12-.*\.json$/),
  'eg-all': latest(/^out-uat-eg-all-.*\.json$/),
  'eg-contractor-probes': latest(/^out-uat-eg-contractor-probes-.*\.json$/),
  'g14': latest(/^out-(uat-|exec-)?g14.*\.json$/) || latest(/^out-uat-g14.*\.json$/)
};
const missing = Object.entries(drivers).filter(([, f]) => !f).map(([k]) => k);
if (missing.length) fail(`missing rehearsal driver outputs for: ${missing.join(', ')}`);

// fixture normalization: replace each output's own runId with the shared fixture
// UUID everywhere it appears in the JSON text. documented fixture-only rewrite —
// the rewrite target is machine-verifiable (exactly one shared UUID afterwards).
// commitSha is unified to one fixture pin for the same reason: rehearsal runs
// spanned multiple commits while the binding execution guarantees one pin.
// the fixture pin is a real rehearsal sha (g11's) so pin-shape validation is
// exercised honestly — the rewrite is documented fixture-only.
const normalized = {};
let fixturePin = null;
for (const [name, file] of Object.entries(drivers)) {
  const raw = fs.readFileSync(file, 'utf8');
  const parsed = JSON.parse(raw);
  const ownRunId = parsed.runId;
  if (!ownRunId) fail(`driver output ${name} has no runId field`);
  if (!fixturePin && name === 'g11') fixturePin = parsed.commitSha;
}
if (!fixturePin || !/^[0-9a-f]{40}$/.test(fixturePin)) fail('g11 fixture pin missing/malformed');
for (const [name, file] of Object.entries(drivers)) {
  const raw = fs.readFileSync(file, 'utf8');
  const parsed = JSON.parse(raw);
  const ownRunId = parsed.runId;
  if (!ownRunId) fail(`driver output ${name} has no runId field`);
  let replaced = raw.split(ownRunId).join(runId);
  if (parsed.commitSha) replaced = replaced.split(parsed.commitSha).join(fixturePin);
  const target = path.join(fixtureInputDir, `out-uat-${name}-fixture.json`);
  fs.writeFileSync(target, replaced);
  normalized[name] = target;
  const check = JSON.parse(fs.readFileSync(target, 'utf8'));
  if (check.runId !== runId) fail(`runId normalization failed for ${name}`);
  if (check.commitSha !== fixturePin) fail(`commitSha normalization failed for ${name}`);
}
step('fixture-normalization', true, `9 driver outputs normalized to shared runId ${runId} and fixture pin ${fixturePin.slice(0, 8)}`);

// ---------- phase 1.5: deterministic fixture output root ----------
// rehearsal roots accumulate same-named artifacts across many runs — the exact
// ambiguity the hardened packager now refuses. the binding run never faces this
// (fresh empty root, run-scoped artifact writes, exactly one candidate per
// basename by construction). the fixture root mirrors that construction: one
// run dir, each basename exactly once. byte provenance is fixture-honest, not
// binding — the proof targets machinery behavior only.
const fixtureRoot = path.join(SCRATCH, 'fixture-output-root');
const fixtureRunDir = path.join(fixtureRoot, runId);
fs.mkdirSync(path.join(fixtureRunDir, 'export-artifacts'), { recursive: true });
const seen = new Set();
const copyArtifact = (source, exportDir) => {
  const base = path.basename(source);
  if (seen.has((exportDir ? 'x:' : 'a:') + base)) return;
  seen.add((exportDir ? 'x:' : 'a:') + base);
  fs.copyFileSync(source, path.join(exportDir ? path.join(fixtureRunDir, 'export-artifacts') : fixtureRunDir, base));
};
for (const entry of fs.readdirSync(UAT_OUTPUT, { withFileTypes: true })) {
  const full = path.join(UAT_OUTPUT, entry.name);
  if (entry.isFile() && /\.(png|pdf|csv|xlsx|txt)$/.test(entry.name)) copyArtifact(full, false);
  if (entry.isDirectory()) {
    const exDir = path.join(full, 'export-artifacts');
    if (fs.existsSync(exDir)) for (const f of fs.readdirSync(exDir)) copyArtifact(path.join(exDir, f), true);
    if (/^g12-artifacts-/.test(entry.name)) {
      // run-attributed g12 artifact dirs: prefer the newest only (single-run doctrine)
    }
    for (const f of fs.readdirSync(full)) {
      const sub = path.join(full, f);
      try { if (fs.statSync(sub).isFile() && /\.(png|pdf|csv|xlsx)$/.test(f)) copyArtifact(sub, false); } catch { /* skip */ }
    }
  }
}
// run-attributed g12 exports: the packager hash-verifies export bytes against the
// g12 output's combo responseSha256, so the fixture root must carry the bytes of
// the SAME run as the selected g12 output — anything else is correctly refused.
const g12stamp = (path.basename(drivers['g12']).match(/(\d{4}-\d{2}-\d{2}-\d{4}-[0-9a-f]+)\.json$/) || [])[1];
const g12attrDirs = [];
const siblingDir = path.dirname(drivers['g12']);
if (siblingDir !== UAT_OUTPUT && fs.existsSync(path.join(siblingDir, 'export-artifacts'))) g12attrDirs.push(path.join(siblingDir, 'export-artifacts'));
if (g12stamp && fs.existsSync(path.join(UAT_OUTPUT, `g12-artifacts-${g12stamp}`))) g12attrDirs.push(path.join(UAT_OUTPUT, `g12-artifacts-${g12stamp}`));
for (const dir of g12attrDirs) {
  for (const f of fs.readdirSync(dir)) {
    const dest = path.join(fixtureRunDir, 'export-artifacts', f);
    fs.copyFileSync(path.join(dir, f), dest);
    seen.add('x:' + f);
  }
}
step('fixture-output-root', true, `${seen.size} artifact basenames, exactly-once-per-name doctrine; g12 exports run-attributed from ${g12attrDirs.length ? g12attrDirs.join(' + ') : 'NONE — hash verification will correctly refuse'}`);

// ---------- phase 2: script-evidence emission — via the canonical freeze
// orchestrator (the true binding path: exactly-one-candidate enforcement,
// shared-identity validation, staged batch publication, hash manifest) ----------
const ORCHESTRATOR = path.join(HARNESS, 'emit-freeze-script-evidence.mjs');
// journal corroboration is mandatory at the emission gate (viktor CI-CN OBS
// closure) — the fixture journal binds the shared fixture run identity exactly
// as the binding execution's real journal would.
const fixtureJournal = path.join(SCRATCH, 'fixture-journal.json');
fs.writeFileSync(fixtureJournal, JSON.stringify({
  schema: 'freeze-execution-journal/2', pin: fixturePin, runUuid: runId,
  dbName: 'lease_purchase_os_rc_fixture_fixture', createdAt: new Date().toISOString(), entries: []
}));
const orchRun = sh(process.execPath, [ORCHESTRATOR, '--pin', fixturePin, '--output-root', fixtureInputDir, '--out-dir', seDir, '--journal', fixtureJournal]);
if (orchRun.status !== 0) fail(`freeze orchestrator exit=${orchRun.status}: ${(orchRun.stderr || orchRun.stdout).slice(0, 400)}`);
const seCount = fs.readdirSync(seDir).filter((f) => f.startsWith('se-')).length;
const manifestPresent = fs.existsSync(path.join(seDir, 'emission-manifest.json'));
step('emission', seCount >= 52 && manifestPresent, `${seCount} script-evidence files emitted via orchestrator; emission-manifest.json ${manifestPresent ? 'present' : 'MISSING'}`);

// negative-matrix aggregation already ran inside the orchestrator batch —
// verify its artifact rather than re-aggregating (re-aggregation correctly
// refuses overwrite under the repaired no-overwrite doctrine).
const matrixFile = fs.readdirSync(seDir).find((f) => f.startsWith('se-negativematrix-'));
if (!matrixFile) fail('negative-matrix artifact missing from orchestrator batch');
const matrixParsed = JSON.parse(fs.readFileSync(path.join(seDir, matrixFile), 'utf8'));
const probeTotal = matrixParsed.negativeMatrix ? matrixParsed.negativeMatrix.applicableProbeCount : 0;
step('negative-matrix-aggregation', probeTotal > 0, `negative-matrix present: ${probeTotal} probes`);

// ---------- phase 3: packaging ----------
const PKG = path.join(SCRATCH, 'pkg');
const pack = sh(process.execPath, [path.join(HARNESS, 'assemble-freeze-package.mjs'),
  '--se-dir', seDir, '--output-root', fixtureRoot, '--out', PKG, '--fixture-members', 'yes']);
if (pack.status !== 0) fail(`packaging exit=${pack.status}: ${(pack.stderr || pack.stdout).slice(0, 400)}`);
step('packaging', true, pack.stdout.trim().split('\n')[0]);

// ---------- phase 4: boundary scan ----------
const scan = sh(process.execPath, [path.join(HARNESS, 'scan-package-boundary.mjs'), '--package', PKG, '--run-id', runId]);
if (scan.status !== 0) fail(`boundary scan exit=${scan.status}: ${(scan.stderr || scan.stdout).slice(0, 300)}`);
step('boundary-scan', true, 'scan reports + boundary machine block written');

// ---------- phase 5: rollup assembly ----------
const headSha = sh('git', ['-C', REPO, 'rev-parse', 'HEAD']).stdout.trim();
if (!/^[0-9a-f]{40}$/.test(headSha)) fail('could not resolve HEAD for assembler freeze-sha input');
const asm = sh(process.execPath, [path.join(REPO, 'scripts/assemble-rc-g24-uat-rollup.mjs'),
  '--package', PKG, '--freeze-sha', headSha, '--branch', 'devin/phase11-ancillary-election-consent',
  '--executor-lane', 'atlas', '--operator-roles', 'owner,controller']);
if (asm.status !== 0) fail(`rollup assembly exit=${asm.status}: ${(asm.stderr || asm.stdout).slice(0, 400)}`);
step('rollup-assembly', true, 'rollup.json assembled');

// ---------- phase 6: validation ----------
// G14 applicability is derived FRESH — the validator requires byte-exactness with a
// fresh derivation from the canonical eg-meta/canon bytes; a static fixture file is
// stale-substitution-class input (RT-G24V-01).
const derivedApplicability = path.join(SCRATCH, 'g14-applicability-derived.json');
const derive = sh('npx', ['tsx', path.join(REPO, 'scripts/derive-g14-applicability.ts'),
  '--eg-meta', path.join(REPO, 'tests/fixtures/certification/eg-meta.json'),
  '--canon', path.join(REPO, 'tests/fixtures/certification/g14-effect-class-canon.json'),
  '--out', derivedApplicability], { cwd: REPO, shell: process.platform === 'win32' });
if (derive.status !== 0 || !fs.existsSync(derivedApplicability)) fail(`g14 applicability derivation failed: ${(derive.stderr || derive.stdout).slice(0, 300)}`);

const validationOut = path.join(SCRATCH, 'rollup-validation.json');
const val = sh('npx', ['tsx', path.join(REPO, 'scripts/validate-rc-g24-uat-rollup.ts'),
  '--package', PKG, '--expected-branch', 'devin/phase11-ancillary-election-consent',
  '--eg-meta', path.join(REPO, 'tests/fixtures/certification/eg-meta.json'),
  '--g14-canon', path.join(REPO, 'tests/fixtures/certification/g14-effect-class-canon.json'),
  '--g14-applicability', derivedApplicability, '--out', validationOut],
  { cwd: REPO, shell: process.platform === 'win32' });
if (!fs.existsSync(validationOut)) fail(`validator did not write output (exit=${val.status}): ${(val.stderr || val.stdout).slice(0, 300)}`);
const validation = JSON.parse(fs.readFileSync(validationOut, 'utf8'));
const families = {};
for (const check of validation.checks || []) families[check.family] = { status: check.status, findings: check.findingCount };
const passing = Object.entries(families).filter(([, v]) => v.status === 'pass').map(([k]) => k);
step('validation', validation.verdict === 'fail',
  `verdict=${validation.verdict} (fixture MUST fail: rehearsal-pinned commits + fixture members); passing families: ${passing.join(', ') || 'none'}`);

// positive control: the families that fixture data can satisfy must pass
for (const fam of ['R24-SCHEMA', 'R24-MANIFEST', 'R24-NEGATIVES', 'R24-BOUNDARY']) {
  control(`E2E-P1-${fam}`, families[fam] && families[fam].status === 'pass',
    `${fam} status=${families[fam] ? families[fam].status : 'MISSING'}`);
}

// ---------- phase 7: negative control — tampered artifact must fail closed ----------
const tamperPkg = path.join(SCRATCH, 'pkg-tampered');
fs.cpSync(PKG, tamperPkg, { recursive: true });
// find one real artifact and corrupt one byte
let tampered = null;
for (const driver of fs.readdirSync(path.join(tamperPkg, 'runs'))) {
  const artDir = path.join(tamperPkg, 'runs', driver, 'artifacts');
  if (!fs.existsSync(artDir)) continue;
  const victim = fs.readdirSync(artDir).find((f) => fs.statSync(path.join(artDir, f)).size > 4);
  if (victim) {
    const vp = path.join(artDir, victim);
    const bytes = fs.readFileSync(vp);
    bytes[0] = bytes[0] ^ 0xff;
    fs.writeFileSync(vp, bytes);
    tampered = `${driver}/artifacts/${victim}`;
    break;
  }
}
if (!tampered) fail('negative control setup: no artifact found to tamper');
const tamperOut = path.join(SCRATCH, 'tampered-validation.json');
sh('npx', ['tsx', path.join(REPO, 'scripts/validate-rc-g24-uat-rollup.ts'),
  '--package', tamperPkg, '--expected-branch', 'devin/phase11-ancillary-election-consent',
  '--eg-meta', path.join(REPO, 'tests/fixtures/certification/eg-meta.json'),
  '--g14-canon', path.join(REPO, 'tests/fixtures/certification/g14-effect-class-canon.json'),
  '--g14-applicability', derivedApplicability, '--out', tamperOut],
  { cwd: REPO, shell: process.platform === 'win32' });
if (!fs.existsSync(tamperOut)) {
  control('E2E-N1-tamper-fails-closed', true, 'validator hard-failed on tampered package without writing a pass artifact');
} else {
  const tamperValidation = JSON.parse(fs.readFileSync(tamperOut, 'utf8'));
  // the tamper must produce a finding that names the corrupted artifact —
  // verdict was already fail on fixture data, so verdict alone proves nothing.
  const tamperedBase = tampered.split('/').pop();
  const hits = (tamperValidation.findings || []).filter((f) => JSON.stringify(f).includes(tamperedBase));
  const baselineHits = (validation.findings || []).filter((f) => JSON.stringify(f).includes(tamperedBase));
  const newFinding = hits.length > baselineHits.length;
  control('E2E-N1-tamper-fails-closed', newFinding,
    `tampered ${tampered}: findings naming it baseline=${baselineHits.length} tampered=${hits.length}${hits.length ? ' — ' + String((hits[0] || {}).detail || '').slice(0, 110) : ''}`);
}

// ---------- report ----------
report.finishedAt = new Date().toISOString();
report.runId = runId;
report.proofRevision = headSha;
report.fixtureDoctrine = 'machinery proof only — rehearsal-pinned driver outputs, FIXTURE member stubs, never binding evidence';
fs.writeFileSync(path.join(SCRATCH, 'fixture-proof-report.json'), JSON.stringify(report, null, 1));
const controlFailures = report.controls.filter((c) => !c.ok);
console.log(`\nend-to-end fixture proof: ${report.controls.length - controlFailures.length}/${report.controls.length} controls pass; report at ${path.join(SCRATCH, 'fixture-proof-report.json')}`);
process.exit(controlFailures.length === 0 ? 0 : 1);
