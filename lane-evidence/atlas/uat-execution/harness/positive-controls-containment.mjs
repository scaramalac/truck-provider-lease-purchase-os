#!/usr/bin/env node
// positive-controls-containment.mjs — positive controls for the SE-R3
// containment/determinism repairs (pluto residuals reproduced at 29ed3e2):
//   PC-C1: package builder rejects traversal driver names fail-closed
//   PC-C2: package builder rejects traversal/absolute evidence refs fail-closed
//   PC-C3: package builder fails closed on ambiguous unhashbound artifacts
//   PC-C4: byte-identical duplicate candidates do NOT count as ambiguous
//   PC-C5: boundary scanner rejects non-UUID run ids fail-closed
//   PC-C6: valid inputs still pass (no regression from hardening)
// Exit 0 only if every control behaves as required.
// Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';

const HARNESS = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const PKG_TOOL = path.join(HARNESS, 'assemble-freeze-package.mjs');
const SCAN_TOOL = path.join(HARNESS, 'scan-package-boundary.mjs');

function run(tool, args) {
  const r = spawnSync(process.execPath, [tool, ...args], { encoding: 'utf8', timeout: 120000 });
  return { status: r.status, stderr: r.stderr || '', stdout: r.stdout || '' };
}

function mkSe(tmp, driverName, refs) {
  const seDir = path.join(tmp, 'se');
  fs.mkdirSync(seDir, { recursive: true });
  const uuid = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
  const se = {
    scriptId: 'UAT-PC',
    runId: uuid,
    commit: 'abc123',
    environment: 'synthetic-positive-control',
    executedAt: '2026-12-17T00:00:00Z',
    driver: driverName,
    steps: [],
    assertions: [],
    scriptEvidence: {
      contractVersion: 'scriptEvidence/1',
      evidenceFiles: refs,
      expectedServer: { organizationId: 'x', ownerUserId: 'y' }
    }
  };
  fs.writeFileSync(path.join(seDir, 'se-uat-pc.json'), JSON.stringify(se, null, 2));
  return seDir;
}

const results = [];
function control(id, ok, detail) {
  results.push({ id, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${detail}`);
}

// PC-C1: traversal driver name rejected, nothing written outside
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-c1-'));
  const outside = path.join(os.tmpdir(), 'pc-c1-outside-canary');
  fs.rmSync(outside, { recursive: true, force: true });
  const seDir = mkSe(tmp, '../../pc-c1-outside-canary', []);
  const outDir = path.join(tmp, 'out');
  fs.mkdirSync(outDir);
  fs.writeFileSync(path.join(outDir, 'a.txt'), 'x');
  const r = run(PKG_TOOL, ['--se-dir', seDir, '--output-root', outDir, '--out', path.join(tmp, 'pkg')]);
  const outsideExists = fs.existsSync(outside);
  control('PC-C1', r.status !== 0 && !outsideExists,
    `exit=${r.status} outside-write=${outsideExists} stderr=${r.stderr.trim().slice(0, 90)}`);
  fs.rmSync(outside, { recursive: true, force: true });
}

// PC-C2: traversal evidence ref rejected
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-c2-'));
  const seDir = mkSe(tmp, 'valid-driver', ['../../../../etc/passwd-shape']);
  const outDir = path.join(tmp, 'out');
  fs.mkdirSync(outDir);
  const r = run(PKG_TOOL, ['--se-dir', seDir, '--output-root', outDir, '--out', path.join(tmp, 'pkg')]);
  control('PC-C2', r.status !== 0,
    `exit=${r.status} stderr=${(r.stderr || '').trim().slice(0, 90)}`);
}

// PC-C3: ambiguous unhashbound artifact (two distinct-byte candidates) fails closed
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-c3-'));
  const seDir = mkSe(tmp, 'valid-driver', ['a.txt']);
  const outDir = path.join(tmp, 'out');
  fs.mkdirSync(path.join(outDir, 'runA'), { recursive: true });
  fs.mkdirSync(path.join(outDir, 'runB'), { recursive: true });
  fs.writeFileSync(path.join(outDir, 'runA', 'a.txt'), 'content:old');
  fs.writeFileSync(path.join(outDir, 'runB', 'a.txt'), 'content:new-different-bytes');
  const r = run(PKG_TOOL, ['--se-dir', seDir, '--output-root', outDir, '--out', path.join(tmp, 'pkg')]);
  control('PC-C3', r.status !== 0 && /ambiguous/.test(r.stderr + r.stdout),
    `exit=${r.status} ambiguity-detected=${/ambiguous/.test(r.stderr + r.stdout)}`);
}

// PC-C4: byte-identical duplicates are not ambiguous — exactly-one-evidence doctrine
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-c4-'));
  const seDir = mkSe(tmp, 'valid-driver', ['a.txt']);
  const outDir = path.join(tmp, 'out');
  fs.mkdirSync(path.join(outDir, 'runA'), { recursive: true });
  fs.mkdirSync(path.join(outDir, 'runB'), { recursive: true });
  fs.writeFileSync(path.join(outDir, 'runA', 'a.txt'), 'identical-bytes');
  fs.writeFileSync(path.join(outDir, 'runB', 'a.txt'), 'identical-bytes');
  const r = run(PKG_TOOL, ['--se-dir', seDir, '--output-root', outDir, '--out', path.join(tmp, 'pkg')]);
  control('PC-C4', r.status === 0,
    `exit=${r.status} (byte-identical duplicates accepted as same evidence)`);
}

// PC-C5: boundary scanner rejects traversal run-id
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-c5-'));
  const pkg = path.join(tmp, 'pkg');
  fs.mkdirSync(pkg);
  const canary = path.join(os.tmpdir(), 'pc-c5-canary');
  fs.rmSync(canary, { force: true });
  const r = run(SCAN_TOOL, ['--package', pkg, '--run-id', '../../../../../../pc-c5-canary'.replace(/pc-c5-canary/, path.basename(canary))]);
  const canaryGlob = fs.existsSync(canary);
  control('PC-C5', r.status !== 0 && !canaryGlob,
    `exit=${r.status} outside-write=${canaryGlob}`);
}

// PC-C7: export refs never resolve from flat locations even when bytes hash-match —
// location class is part of evidence identity (dependency_matrix.csv misclassification
// defect: hash-equal flat candidate stole export refs into runs/<driver>/artifacts/)
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-c7-'));
  const seDir = path.join(tmp, 'se');
  fs.mkdirSync(seDir, { recursive: true });
  // (crypto imported at module scope)
  const bytes = Buffer.from('export-bytes-identical-in-both-locations');
  const sha = crypto.createHash('sha256').update(bytes).digest('hex');
  const se = {
    scriptId: 'UAT-G12', runId: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', commit: 'abc123',
    environment: 'synthetic-positive-control', executedAt: '2026-12-17T00:00:00Z',
    driver: 'uat-g12', steps: [], assertions: [],
    scriptEvidence: {
      contractVersion: 'scriptEvidence/1',
      evidenceFiles: ['export-artifacts/rep.csv'],
      g12Evidence: { combinations: [{ report: 'rep', format: 'csv', responseSha256: sha, response: { path: 'runs/uat-g12/export-artifacts/rep.csv' } }] },
      expectedServer: { organizationId: 'x', ownerUserId: 'y' }
    },
    g12Evidence: { combinations: [{ report: 'rep', format: 'csv', responseSha256: sha, response: { path: 'runs/uat-g12/export-artifacts/rep.csv' } }] }
  };
  fs.writeFileSync(path.join(seDir, 'se-uat-g12.json'), JSON.stringify(se, null, 2));
  const outDir = path.join(tmp, 'out');
  fs.mkdirSync(path.join(outDir, 'run1'), { recursive: true });
  // ONLY a flat-location copy exists — an export ref must NOT bind it
  fs.writeFileSync(path.join(outDir, 'run1', 'rep.csv'), bytes);
  const pkg = path.join(tmp, 'pkg');
  const r = run(PKG_TOOL, ['--se-dir', seDir, '--output-root', outDir, '--out', pkg]);
  const wronglyBound = fs.existsSync(path.join(pkg, 'runs', 'uat-g12', 'artifacts', 'rep.csv'))
    || fs.existsSync(path.join(pkg, 'runs', 'uat-g12', 'export-artifacts', 'rep.csv'));
  control('PC-C7', r.status === 0 && !wronglyBound,
    `exit=${r.status} flat-bytes-bound-as-export=${wronglyBound} (must stay unbound: missing evidence, never misclassified)`);
  // and the positive half: with bytes in the correct export location, binding succeeds into export-artifacts/
  fs.mkdirSync(path.join(outDir, 'run1', 'export-artifacts'), { recursive: true });
  fs.writeFileSync(path.join(outDir, 'run1', 'export-artifacts', 'rep.csv'), bytes);
  const pkg2 = path.join(tmp, 'pkg2');
  const r2 = run(PKG_TOOL, ['--se-dir', seDir, '--output-root', outDir, '--out', pkg2]);
  const correctlyBound = fs.existsSync(path.join(pkg2, 'runs', 'uat-g12', 'export-artifacts', 'rep.csv'))
    && !fs.existsSync(path.join(pkg2, 'runs', 'uat-g12', 'artifacts', 'rep.csv'));
  control('PC-C7b', r2.status === 0 && correctlyBound,
    `exit=${r2.status} export-bytes-bound-into-export-artifacts=${correctlyBound}`);
}

// PC-C6: valid run-id + valid package pass without regression
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-c6-'));
  const pkg = path.join(tmp, 'pkg');
  fs.mkdirSync(path.join(pkg, 'runs'), { recursive: true });
  fs.writeFileSync(path.join(pkg, 'runs', 'note.txt'), 'synthetic control artifact — this is not production authorization.');
  const r = run(SCAN_TOOL, ['--package', pkg, '--run-id', 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee']);
  control('PC-C6', r.status === 0,
    `exit=${r.status} (valid inputs still scan and exit 0)`);
}

const failures = results.filter((x) => !x.ok);
console.log(`\npositive controls: ${results.length - failures.length}/${results.length} pass`);
process.exit(failures.length === 0 ? 0 : 1);
