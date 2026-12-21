#!/usr/bin/env node
// emit-freeze-script-evidence.mjs — canonical freeze emission orchestrator.
// Replaces the rehearsal-era batch scripts (which invoked the markdown emitter —
// never the machine scriptEvidence chain the assembler/validator consume).
//
// Doctrine:
//   - resolves driver outputs ONLY inside the freeze output root (UAT_OUTPUT_DIR
//     or --output-root) — rehearsal outputs are structurally unreachable when the
//     freeze root was created empty for the binding run, as doctrine requires;
//   - every selected output must pin commitSha === --pin exactly, refuse otherwise;
//   - one shared run identity across all drivers (UAT_RUN_ID) is verified —
//     divergent runIds refuse emission because the assembler derives the rollup
//     run identity fail-closed from exactly-one shared value;
//   - newest complete output per driver; partial/ordering-violation never selected;
//   - negative-matrix aggregation runs last over the emitted se dir.
//
// Usage: node emit-freeze-script-evidence.mjs --pin <40-hex> --output-root <freeze-root> --out-dir <se-dir>
// Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';

const HARNESS = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const EMIT = path.join(HARNESS, 'emit-script-evidence.mjs');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--pin') { args.pin = argv[i + 1]; i += 1; }
    else if (argv[i] === '--output-root') { args.outputRoot = argv[i + 1]; i += 1; }
    else if (argv[i] === '--out-dir') { args.outDir = argv[i + 1]; i += 1; }
    else if (argv[i] === '--journal') { args.journal = argv[i + 1]; i += 1; }
  }
  if (!args.pin || !/^[0-9a-f]{40}$/.test(args.pin)) { console.error('usage: --pin <full lowercase 40-hex> required'); process.exit(2); }
  if (!args.outputRoot) { console.error('usage: --output-root <freeze-driver-output-root> required'); process.exit(2); }
  if (!args.outDir) { console.error('usage: --out-dir <se-output-dir> required'); process.exit(2); }
  // viktor CI-CN OBS closure: journal corroboration is MANDATORY, never
  // presence-optional — the FM-V3/CI-FM-1 lesson. without the journal the
  // driver run identity binds to nothing; an emission without identity
  // corroboration can never certify, so omission refuses rather than skips.
  if (!args.journal) { console.error('usage: --journal <freeze-journal.json> required — emission without execution-identity corroboration never certifies'); process.exit(2); }
  return args;
}

function refuse(msg) {
  console.error(`freeze emission fails closed: ${msg}`);
  process.exit(2);
}

function collectJsonFiles(root) {
  const out = [];
  const scan = (dir, depth) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory() && depth < 2) scan(full, depth + 1);
      else if (entry.isFile() && entry.name.endsWith('.json')) out.push(full);
    }
  };
  scan(root, 0);
  return out;
}

const DRIVER_PATTERNS = [
  ['chain-fresh-complete', /^out-(uat|exec)-chain-fresh-complete-.*\.json$/],
  ['chain-fresh-decline', /^out-(uat|exec)-chain-fresh-decline-.*\.json$/],
  ['chain-fresh-suspend-then-consent', /^out-(uat|exec)-chain-fresh-suspend-then-consent-.*\.json$/],
  ['g00-g03', /^out-(uat|exec)-g00-g03-.*\.json$/],
  ['g11', /^out-(uat|exec)-g11-.*\.json$/],
  ['g12', /^out-(uat|exec)-g12(-v2)?-.*\.json$/],
  ['eg-all', /^out-(uat|exec)-eg-all(-v2)?-.*\.json$/],
  ['eg-contractor-probes', /^out-(uat|exec)-eg-contractor-probes-.*\.json$/],
  ['g14', /^out-(uat|exec)-g14(-v2)?-.*\.json$/]
];

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(args.outputRoot)) refuse(`output root '${args.outputRoot}' does not exist — no freeze driver outputs to emit from`);
  const allJson = collectJsonFiles(args.outputRoot);
  const candidates = allJson.filter((f) => {
    const base = path.basename(f);
    return base.startsWith('out-') && !base.includes('partial') && !base.includes('ordering-violation');
  });
  if (!candidates.length) refuse('zero complete driver outputs in the freeze root — emission before driver execution is vacuous');

  // SE-R3-R17: exactly one complete candidate per driver. multiplicity is
  // ambiguity/contamination and refuses fail-closed — newest-selection never
  // determines evidence identity, even when filenames embed timestamps. a
  // driver re-run during the binding execution must replace its output by
  // deliberate operator action (remove the old file), never by silent selection.
  const selected = {};
  for (const [name, pattern] of DRIVER_PATTERNS) {
    const matches = candidates.filter((f) => pattern.test(path.basename(f)));
    if (!matches.length) refuse(`driver '${name}' has no complete output in the freeze root — the 52-script inventory cannot assemble without it`);
    if (matches.length > 1) {
      refuse(`driver '${name}' has ${matches.length} complete candidates in the freeze root (${matches.map((m) => path.basename(m)).slice(0, 3).join(', ')}) — multiplicity is contamination; the freeze root must carry exactly one output per driver. remove superseded outputs deliberately and re-run emission`);
    }
    selected[name] = matches[0];
  }

  // pin + shared-run-identity verification before any emission
  const runIds = new Set();
  for (const [name, file] of Object.entries(selected)) {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (parsed.commitSha !== args.pin) {
      refuse(`${name} output '${path.basename(file)}' pins commitSha ${parsed.commitSha || 'MISSING'} — not the freeze pin ${args.pin}. wrong-commit output can never enter a binding package`);
    }
    if (!parsed.runId) refuse(`${name} output has no runId — malformed driver output`);
    runIds.add(parsed.runId);
  }
  if (runIds.size !== 1) {
    refuse(`driver outputs carry ${runIds.size} divergent runIds — the freeze requires exactly one shared run identity (UAT_RUN_ID) across all drivers`);
  }
  const runId = [...runIds][0];
  // SE-R3-R18: the shared identity is validated strict lowercase UUID at the
  // orchestrator gate before any emitter invocation — a shared malformed or
  // traversal identity never reaches emission machinery.
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(runId)) {
    refuse(`shared run identity '${runId}' is not a strict lowercase UUID — malformed run identity can never enter a binding package`);
  }
  // CI-CN-2: when the freeze execution journal is supplied, the driver-shared
  // run identity must EQUAL the journal-header runUuid exactly — the single
  // execution identity minted once per attempt. a mismatch means drivers ran
  // under a different identity than the journal/database, and the emission
  // can never bind to that execution.
  if (args.journal) {
    if (!fs.existsSync(args.journal)) refuse(`journal '${args.journal}' does not exist`);
    const jr = JSON.parse(fs.readFileSync(args.journal, 'utf8'));
    if (!jr.runUuid) refuse(`journal '${args.journal}' carries no runUuid — pre-CI-CN-2 journal, not certifying for binding emission`);
    if (jr.runUuid !== runId) {
      refuse(`shared driver run identity '${runId}' does not equal journal runUuid '${jr.runUuid}' — driver emissions and the execution journal are not the same run; cross-execution evidence is non-binding (CI-CN-2)`);
    }
    if (jr.pin && jr.pin !== args.pin) {
      refuse(`journal pin '${jr.pin}' does not match emission --pin '${args.pin}' — journal/emission mismatch`);
    }
    console.log(`journal binding verified: runUuid ${jr.runUuid} == shared driver identity`);
  }
  console.log(`pin verified at ${args.pin.slice(0, 8)} across 9 drivers; shared run identity ${runId}`);

  // SE-R3-R15/R16 (batch level): the out dir must be empty-or-absent — emission
  // never merges into prior evidence generations. the whole batch (all drivers
  // + negative matrix) is emitted inside a unique staging directory and
  // published only after the full 52-file inventory verifies; a refusal or
  // crash leaves zero bytes at the final output.
  if (fs.existsSync(args.outDir)) {
    const preExisting = fs.readdirSync(args.outDir).filter((f) => !f.startsWith('.staging-'));
    if (preExisting.length > 0) {
      refuse(`output directory '${args.outDir}' is non-empty (${preExisting.length} entries) — freeze emission never merges into or overwrites evidence generations; choose a fresh output location`);
    }
  }
  fs.mkdirSync(args.outDir, { recursive: true });
  const staging = path.join(args.outDir, `.staging-${crypto.randomUUID()}`);
  fs.mkdirSync(staging, { recursive: true });
  // subject-distinctness verification (atlas selection-policy ruling (c) 2026-12-20):
  // the three chain modes share the arrangement database; cross-mode subject collision
  // means consent contamination propagates silently. emergent exclusion under serial
  // doctrine is correct-by-construction — this check converts the emergent property
  // into a machine-verified one, fail-closed at emission rather than post-hoc.
  {
    const chainSubjects = {};
    for (const mode of ['chain-fresh-complete', 'chain-fresh-decline', 'chain-fresh-suspend-then-consent']) {
      const output = JSON.parse(fs.readFileSync(selected[mode], 'utf8'));
      const id = output && output.subject && output.subject.contractorId;
      if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) {
        refuse(`chain mode '${mode}' output lacks a machine-readable subject.contractorId — distinctness cannot be verified; emission fails closed`);
      }
      chainSubjects[mode] = id.toLowerCase();
    }
    const ids = Object.values(chainSubjects);
    if (new Set(ids).size !== ids.length) {
      refuse(`chain-mode subject collision across shared arrangement: ${JSON.stringify(chainSubjects)} — consent contamination propagates across modes; the arrangement is invalid for certification, never annotate past it`);
    }
  }
  const jobs = [
    ['chain-fresh-complete', []],
    ['chain-fresh-decline', []],
    ['chain-fresh-suspend-then-consent', []],
    ['g00-g03', []],
    ['g11', []],
    ['g12', []],
    ['g14', []],
    ['eg-all', ['--join', selected['eg-contractor-probes'], '--g14-output', selected['g14']]]
  ];
  for (const [name, extra] of jobs) {
    const r = spawnSync(process.execPath, [EMIT, selected[name], '--out-dir', staging, ...extra], { encoding: 'utf8', timeout: 300000 });
    if (r.status !== 0) {
      fs.rmSync(staging, { recursive: true, force: true });
      refuse(`emission for ${name} exited ${r.status}: ${(r.stderr || r.stdout || '').slice(0, 300)} — staging destroyed, zero bytes at final output`);
    }
  }
  const seCount = fs.readdirSync(staging).filter((f) => f.startsWith('se-')).length;
  if (seCount < 52) {
    fs.rmSync(staging, { recursive: true, force: true });
    refuse(`only ${seCount}/52 script-evidence files emitted — inventory incomplete, packaging would be non-evidence; staging destroyed, zero bytes at final output`);
  }

  const agg = spawnSync(process.execPath, [EMIT, '--aggregate-negative-matrix', staging, '--out-dir', staging], { encoding: 'utf8', timeout: 120000 });
  if (agg.status !== 0) {
    fs.rmSync(staging, { recursive: true, force: true });
    refuse(`negative-matrix aggregation exited ${agg.status}: ${(agg.stderr || agg.stdout || '').slice(0, 200)} — staging destroyed, zero bytes at final output`);
  }

  // SE-R3-R19: input provenance + emitted artifact hashes recorded in a
  // machine manifest inside the published batch — reproduction never depends
  // on host-local mutable input state; the bytes transformed are hash-bound.
  const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
  const manifest = {
    schema: 'freeze-emission-manifest/1',
    generatedAt: new Date().toISOString(),
    pin: args.pin,
    runId,
    inputs: Object.fromEntries(Object.entries(selected).map(([name, file]) => [name, {
      path: path.basename(file),
      relativeLocation: path.relative(args.outputRoot, file).split(path.sep).join('/'),
      sha256: sha256(fs.readFileSync(file))
    }])),
    joinInputs: {
      egContractorProbes: { path: path.basename(selected['eg-contractor-probes']), sha256: sha256(fs.readFileSync(selected['eg-contractor-probes'])) },
      g14Output: { path: path.basename(selected['g14']), sha256: sha256(fs.readFileSync(selected['g14'])) }
    },
    emitted: {}
  };
  const stagedFiles = fs.readdirSync(staging).filter((f) => f.endsWith('.json')).sort();
  for (const f of stagedFiles) {
    manifest.emitted[f] = sha256(fs.readFileSync(path.join(staging, f)));
  }
  fs.writeFileSync(path.join(staging, 'emission-manifest.json'), JSON.stringify(manifest, null, 1));

  // publication: every staged file moves into place in one batch after full
  // verification; final output carries only complete inventory.
  for (const f of [...stagedFiles, 'emission-manifest.json']) {
    fs.renameSync(path.join(staging, f), path.join(args.outDir, f));
  }
  fs.rmSync(staging, { recursive: true, force: true });
  console.log(`freeze emission complete: ${seCount} script-evidence files + negative matrix + emission manifest in ${args.outDir}`);
}

main();
