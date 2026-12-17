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

const HARNESS = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const EMIT = path.join(HARNESS, 'emit-script-evidence.mjs');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--pin') { args.pin = argv[i + 1]; i += 1; }
    else if (argv[i] === '--output-root') { args.outputRoot = argv[i + 1]; i += 1; }
    else if (argv[i] === '--out-dir') { args.outDir = argv[i + 1]; i += 1; }
  }
  if (!args.pin || !/^[0-9a-f]{40}$/.test(args.pin)) { console.error('usage: --pin <full lowercase 40-hex> required'); process.exit(2); }
  if (!args.outputRoot) { console.error('usage: --output-root <freeze-driver-output-root> required'); process.exit(2); }
  if (!args.outDir) { console.error('usage: --out-dir <se-output-dir> required'); process.exit(2); }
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

  const selected = {};
  for (const [name, pattern] of DRIVER_PATTERNS) {
    const matches = candidates.filter((f) => pattern.test(path.basename(f)));
    if (!matches.length) refuse(`driver '${name}' has no complete output in the freeze root — the 52-script inventory cannot assemble without it`);
    matches.sort();
    selected[name] = matches[matches.length - 1];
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
  console.log(`pin verified at ${args.pin.slice(0, 8)} across 9 drivers; shared run identity ${runId}`);

  fs.mkdirSync(args.outDir, { recursive: true });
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
    const r = spawnSync(process.execPath, [EMIT, selected[name], '--out-dir', args.outDir, ...extra], { encoding: 'utf8', timeout: 300000 });
    if (r.status !== 0) refuse(`emission for ${name} exited ${r.status}: ${(r.stderr || r.stdout || '').slice(0, 300)}`);
  }
  const seCount = fs.readdirSync(args.outDir).filter((f) => f.startsWith('se-')).length;
  if (seCount < 52) refuse(`only ${seCount}/52 script-evidence files emitted — inventory incomplete, packaging would be non-evidence`);

  const agg = spawnSync(process.execPath, [EMIT, '--aggregate-negative-matrix', args.outDir, '--out-dir', args.outDir], { encoding: 'utf8', timeout: 120000 });
  if (agg.status !== 0) refuse(`negative-matrix aggregation exited ${agg.status}: ${(agg.stderr || agg.stdout || '').slice(0, 200)}`);
  console.log(`freeze emission complete: ${seCount} script-evidence files + negative matrix in ${args.outDir}`);
}

main();
