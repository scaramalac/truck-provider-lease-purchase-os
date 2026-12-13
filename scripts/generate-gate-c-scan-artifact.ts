import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { analyzeRepository, evaluateGateCRepositoryScan, gateCTargetTables } from './gate-c-evidence-scan';
import { gateCScanRegistry } from './gate-c-evidence-registry';

const scannerFiles = [
  'scripts/gate-c-evidence-scan.ts',
  'scripts/gate-c-evidence-registry.ts',
  'scripts/generate-gate-c-scan-artifact.ts'
] as const;

function sha256Text(text: string) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value as Record<string, unknown>).sort(([left], [right]) => left.localeCompare(right)).map(([key, entry]) => [key, canonicalize(entry)]));
}

function canonicalJson(value: unknown) {
  return `${JSON.stringify(canonicalize(value), null, 2)}\n`;
}

function scanInputFiles(root: string) {
  const files: string[] = [];
  const walk = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.tsx?$/.test(entry.name)) files.push(path.relative(root, full).replace(/\\/g, '/'));
    }
  };
  for (const dir of ['app', 'lib', 'scripts', 'tests']) walk(path.join(root, dir));
  return files.sort();
}

function git(root: string, args: string[]) {
  try {
    return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

function scannerRevisionHash(root: string) {
  const hashes = scannerFiles.map((file) => ({
    file,
    sha256: sha256Text(fs.readFileSync(path.join(root, file), 'utf8'))
  }));
  return {
    scanner_revision_sha256: sha256Text(hashes.map((entry) => `${entry.file}:${entry.sha256}`).join('\n')),
    scanner_file_hashes: hashes
  };
}

function coreArtifact(rootInput: string, integrationBaselineSha: string) {
  const root = path.resolve(rootInput);
  const analyses = analyzeRepository({ root });
  const evaluation = evaluateGateCRepositoryScan(analyses);
  const rows = evaluation.rows;
  const interestingRows = rows.filter((row) => row.targetTables.length > 0 || row.resolution === 'unresolved' || row.wrapperProof !== 'physical');
  const scopeFiles = scanInputFiles(root);
  const scopeManifest = scopeFiles.map((file) => ({
    path: file,
    sha256: sha256Text(fs.readFileSync(path.join(root, file), 'utf8'))
  }));
  const status = git(root, ['status', '--porcelain']);
  const scriptPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
  return {
    schema_version: 'gate-c-zero-count-scan/v1',
    input: {
      integration_baseline_sha: integrationBaselineSha,
      scan_root_clean: status.length === 0,
      scan_root_status_sha256: sha256Text(status),
      scanner_files_outside_scanned_worktree: !scriptPath.startsWith(root + path.sep),
      ...scannerRevisionHash(root)
    },
    scope: {
      target_tables: gateCTargetTables,
      scanned_file_count: scopeFiles.length,
      scope_manifest_sha256: sha256Text(scopeManifest.map((entry) => `${entry.path}:${entry.sha256}`).join('\n')),
      scope_manifest: scopeManifest
    },
    inventory: {
      query_call_count: rows.length,
      unresolved_query_count: rows.filter((row) => row.resolution === 'unresolved').length,
      exact_target_row_count: rows.filter((row) => row.targetTables.length > 0).length,
      migration_fixture_callback_count: analyses.flatMap((analysis) => analysis.fixtureCallbacks).length,
      physically_unproven_target_row_count: rows.filter((row) => row.targetTables.length > 0 && row.wrapperProof !== 'physical').length
    },
    evaluation: evaluation.counts,
    violations: evaluation.violations,
    rows: interestingRows,
    registry: {
      entry_count: gateCScanRegistry.length,
      registry_sha256: sha256Text(fs.readFileSync(path.join(root, 'scripts/gate-c-evidence-registry.ts'), 'utf8')),
      required_entry_count: gateCScanRegistry.filter((entry) => entry.presence === 'required').length,
      converted_absent_entry_count: gateCScanRegistry.filter((entry) => entry.presence === 'converted-absent').length
    },
    positive_controls: {
      validated_by: 'tests/unit/nonproduction-fixture-db.test.ts positive-controls detect scanner evasion forms instead of producing vacuous green',
      required_controls: [
        'direct runtime select/insert/update/delete for every target table',
        'schema-qualified multiline join shape',
        'shared helper with mixed migration/runtime callers',
        'target SQL through imported identifier',
        'unresolved interpolation mentioning a target table',
        'unresolved dynamic SQL',
        'unregistered migration-owner fixture evidence read',
        'sign-in ciphertext read-back',
        'target-free migration-owner fixture callback',
        'stale exact exemption registration',
        'oracle wrapper narrowed to conformance suite context'
      ]
    }
  };
}

function copyScannerOutside(root: string) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-c-scanner-'));
  fs.symlinkSync(path.join(root, 'node_modules'), path.join(directory, 'node_modules'), 'dir');
  for (const file of scannerFiles) {
    const destination = path.join(directory, file);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(path.join(root, file), destination);
  }
  return directory;
}

function runOutsideScan(root: string, baseline: string, copiedRoot: string) {
  const script = path.join(copiedRoot, 'scripts/generate-gate-c-scan-artifact.ts');
  return execFileSync('npx', ['tsx', script, '--scan-core', '--root', root, '--baseline', baseline], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe']
  });
}

function args() {
  const out = new Map<string, string | boolean>();
  for (let index = 2; index < process.argv.length; index += 1) {
    const arg = process.argv[index]!;
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      if (index + 1 < process.argv.length && !process.argv[index + 1]!.startsWith('--')) out.set(key, process.argv[++index]!);
      else out.set(key, true);
    }
  }
  return out;
}

const parsed = args();
const root = path.resolve(String(parsed.get('root') ?? process.cwd()));
const baseline = String(parsed.get('baseline') ?? 'b7d217f1eed32674903810692ab51365d2f50074');

if (parsed.get('scan-core')) {
  process.stdout.write(canonicalJson(coreArtifact(root, baseline)));
} else {
  const copiedRoot = copyScannerOutside(root);
  const first = runOutsideScan(root, baseline, copiedRoot);
  const second = runOutsideScan(root, baseline, copiedRoot);
  const byteIdentical = first === second;
  const core = JSON.parse(first) as Record<string, unknown>;
  const artifact: Record<string, unknown> = {
    ...core,
    reproducibility: {
      independent_scan_runs: 2,
      byte_identical_canonical_json: byteIdentical,
      scanner_files_copied_outside_scanned_worktree: true,
      scanner_execution_copy_sha256: sha256Text(scannerFiles.map((file) => fs.readFileSync(path.join(copiedRoot, file), 'utf8')).join('\n')),
      rerun_command: `npx tsx scripts/generate-gate-c-scan-artifact.ts --root <clean-detached-integration-worktree> --baseline ${baseline} --out docs/evidence/gate-c-final-zero-count-scan.json`
    }
  };
  artifact.artifact_payload_sha256 = sha256Text(canonicalJson(artifact));
  const output = canonicalJson(artifact);
  const outPath = String(parsed.get('out') ?? 'docs/evidence/gate-c-final-zero-count-scan.json');
  fs.mkdirSync(path.dirname(path.resolve(root, outPath)), { recursive: true });
  fs.writeFileSync(path.resolve(root, outPath), output);
  if (!byteIdentical) {
    console.error('Gate-C scan reproducibility failure: independent canonical JSON runs differ');
    process.exit(1);
  }
  console.log(JSON.stringify({ out: outPath, artifact_payload_sha256: artifact.artifact_payload_sha256, byte_identical: byteIdentical }, null, 2));
}
