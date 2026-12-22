import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const REPO = 'C:/Users/scara/lane-work/rob';
const TIP = process.argv[2] || 'a48b6cf49c8a0ad52cdc0c0e3fefba3caf42f71e';
const BASELINE = 'e85ce62694b5df242dfd6c2f3d1aaaefb0811dc9';
const GIT_CANDIDATES = [
  'C:/Users/scara/AppData/Local/Temp/mingit/cmd/git.exe',
  'C:/Program Files/Git/cmd/git.exe',
  'git',
];
const GIT = GIT_CANDIDATES.find(g => g === 'git' || fs.existsSync(g));
const SCANNER_FILES = [
  'scripts/gate-c-evidence-scan.ts',
  'scripts/gate-c-evidence-registry.ts',
  'scripts/gate-c-positive-controls.ts',
  'scripts/generate-gate-c-scan-artifact.ts'
];

const sha256Text = (t) => crypto.createHash('sha256').update(t).digest('hex');
const canonicalize = (v) => Array.isArray(v) ? v.map(canonicalize)
  : (v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)).map(([k, e]) => [k, canonicalize(e)])) : v);
const canonicalJson = (v) => `${JSON.stringify(canonicalize(v), null, 2)}\n`;

// 1. clean detached worktree at tip (mirrors implementation-worktree mode)
const TIP_FULL = execFileSync(GIT, ['-C', REPO, 'rev-parse', TIP], { encoding: 'utf8' }).trim();
const wt = fs.mkdtempSync(path.join(os.tmpdir(), 'rob-scan-input-'));
execFileSync(GIT, ['-C', REPO, 'worktree', 'add', '--detach', wt, TIP], { stdio: 'inherit' });

// 2. copy scanner outside scanned worktree — files come FROM THE SCANNED TREE
// (canonical: copyScannerOutside(scanRoot, dependencyRoot)); node_modules from repo
const scannerDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rob-gate-c-scanner-'));
fs.symlinkSync(path.join(REPO, 'node_modules'), path.join(scannerDir, 'node_modules'), 'junction');
for (const f of SCANNER_FILES) {
  const dest = path.join(scannerDir, f);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(wt, f), dest);
}
const script = path.join(scannerDir, 'scripts/generate-gate-c-scan-artifact.ts');
const tsxCli = path.join(scannerDir, 'node_modules/tsx/dist/cli.mjs');

// 3. two independent scan-core runs
const runScan = () => execFileSync(process.execPath,
  [tsxCli, script, '--scan-core', '--root', wt, '--baseline', BASELINE, '--implementation-commit', TIP_FULL],
  { cwd: wt, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
const first = runScan();
const second = runScan();
const byteIdentical = first === second;
const core = JSON.parse(first);

const artifact = {
  ...core,
  reproducibility: {
    independent_scan_runs: 2,
    byte_identical_canonical_json: byteIdentical,
    scanner_files_copied_outside_scanned_worktree: true,
    scanner_execution_copy_sha256: sha256Text(SCANNER_FILES.map((f) => fs.readFileSync(path.join(scannerDir, f), 'utf8')).join('\n')),
    rerun_command: `npx tsx scripts/generate-gate-c-scan-artifact.ts --root <repository> --baseline ${BASELINE} --implementation-commit ${TIP} --out docs/evidence/gate-c-final-zero-count-scan.json`
  }
};
artifact.artifact_payload_sha256 = sha256Text(canonicalJson(artifact));

fs.mkdirSync(path.join(REPO, 'lane-evidence/rob'), { recursive: true });
fs.writeFileSync(path.join(REPO, `lane-evidence/rob/gate-c-tip-scan-${TIP.slice(0, 7)}.json`), canonicalJson(artifact));

console.log(JSON.stringify({
  byte_identical: byteIdentical,
  violations: artifact.violations.length,
  unresolved: artifact.inventory.unresolved_query_count,
  target_rows: artifact.inventory.exact_target_row_count,
  physically_unproven: artifact.inventory.physically_unproven_target_row_count,
  scanned_files: artifact.scope.scanned_file_count,
  pinned: artifact.input.input_commit_tree_pinned,
  stage: artifact.scan_stage.stage,
  ready: artifact.scan_stage.final_closure_ready,
  externally_pending: artifact.scan_stage.externally_pending_registry_ids,
  escalation_residual: artifact.scan_stage.escalation_residual_registry_ids,
  registry_entries: artifact.registry.entry_count,
  controls: artifact.positive_controls.matrix_status,
  payload_sha256: artifact.artifact_payload_sha256
}, null, 2));

execFileSync(GIT, ['-C', REPO, 'worktree', 'remove', '--force', wt], { stdio: 'inherit' });
