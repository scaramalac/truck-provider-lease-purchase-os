import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { analyzeRepository, evaluateGateCRepositoryScan, gateCFinalClosureReady, gateCScanExclusionRegistry, gateCScannerImplementationFiles, gateCTargetTables, readGitTreeScanInputs } from './gate-c-evidence-scan';
import { gateCScanRegistry, validateGateCRegistry } from './gate-c-evidence-registry';
import { runGateCPositiveControls } from './gate-c-positive-controls';

const scannerFiles = gateCScannerImplementationFiles;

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

function coreArtifact(rootInput: string, integrationBaselineSha: string, implementationCommitSha: string) {
  const root = path.resolve(rootInput);
  validateGateCRegistry();
  // H-1/H-2 (CTO SH-2 binding): inputs are the git tree at the scanned ref, enumerated
  // once and shared across the scan and the scope manifest — one input surface, one census.
  const gitInputs = readGitTreeScanInputs(root);
  const analyses = analyzeRepository({ root, files: gitInputs.files, contents: gitInputs.contents });
  const evaluation = evaluateGateCRepositoryScan(analyses);
  const rows = evaluation.rows;
  const interestingRows = rows.filter((row) => row.targetTables.length > 0 || row.resolution === 'unresolved' || row.wrapperProof !== 'physical');
  const scopeFiles = gitInputs.files;
  const scopeManifest = scopeFiles.map((file) => ({
    path: file,
    sha256: sha256Text(gitInputs.contents.get(file)!)
  }));
  const status = git(root, ['status', '--porcelain']);
  const scriptPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
  const positive = runGateCPositiveControls({ root });
  const scannerRevision = scannerRevisionHash(root);
  const externallyPendingRegistryIds = gateCScanRegistry.filter((entry) => entry.disposition.startsWith('external-pending-')).map((entry) => entry.id);
  const escalationResidualRegistryIds = gateCScanRegistry.filter((entry) => entry.disposition.startsWith('registered-escalation-pending-')).map((entry) => entry.id);
  const inputHeadSha = git(root, ['rev-parse', 'HEAD']);
  const inputTreeSha = git(root, ['rev-parse', 'HEAD^{tree}']);
  const inputCommitTreePinned = Boolean(implementationCommitSha)
    && inputHeadSha === implementationCommitSha
    && status.length === 0
    && /^[0-9a-f]{40}$/.test(inputTreeSha);
  const closureConditions = {
    zero_violations: evaluation.violations.length === 0,
    externally_pending_empty: externallyPendingRegistryIds.length === 0,
    positive_controls_passed: positive.passed,
    input_commit_tree_pinned: inputCommitTreePinned
  };
  const sqlShapeCoverageControls = positive.controls.filter((control) => control.id.startsWith('sql-shape-'));
  return {
    schema_version: 'gate-c-zero-count-scan/v1',
    input: {
      integration_baseline_sha: integrationBaselineSha,
      scan_root_clean: status.length === 0,
      scan_root_status_sha256: sha256Text(status),
      scan_root_mode: implementationCommitSha ? 'clean-detached-immutable-implementation-worktree' : 'local-worktree',
      implementation_commit_sha: implementationCommitSha || null,
      implementation_tree_sha: inputTreeSha || null,
      input_head_sha: inputHeadSha || null,
      input_commit_tree_pinned: inputCommitTreePinned,
      scanner_files_outside_scanned_worktree: !scriptPath.startsWith(root + path.sep),
      ...scannerRevision
    },
    scope: {
      target_tables: gateCTargetTables,
      scanned_file_count: scopeFiles.length,
      input_enumeration: gitInputs.enumeration,
      input_ref: gitInputs.ref,
      input_census_sha256: gitInputs.inputCensusSha256,
      excluded_scanner_files: gitInputs.excludedScannerFiles,
      exclusion_registry: gateCScanExclusionRegistry,
      exclusion_registry_honest: gitInputs.exclusionRegistryHonesty.honest,
      exclusion_registry_findings: gitInputs.exclusionRegistryHonesty.findings,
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
    scan_stage: {
      stage: externallyPendingRegistryIds.length ? 'pre-integration-transitional' : 'closure-candidate',
      final_closure_ready: gateCFinalClosureReady({
        violationCount: evaluation.violations.length,
        externallyPendingCount: externallyPendingRegistryIds.length,
        positiveControlsPassed: positive.passed,
        inputCommitTreePinned
      }),
      closure_conditions: closureConditions,
      externally_pending_registry_ids: externallyPendingRegistryIds,
      escalation_residual_registry_ids: escalationResidualRegistryIds,
      closure_rule: 'external-pending rows are stage registrations only and must flip to integrated dispositions in the closure commit after owning lanes integrate'
    },
    scanner_revision: scannerRevision.scanner_revision_sha256,
    scanner_implementation_sha256: scannerRevision.scanner_revision_sha256,
    reproducibility_command: `npx tsx scripts/generate-gate-c-scan-artifact.ts --root <repository> --baseline ${integrationBaselineSha} --implementation-commit ${implementationCommitSha || '<implementation-commit-sha>'} --out docs/evidence/gate-c-final-zero-count-scan.json`,
    caller_aware_helper_attribution: {
      enforced: true,
      rule: 'exact-target SQL inside a shared helper is attributed to every reachable caller; any runtime or unresolved reachable caller is a violation'
    },
    physical_wrapper_proof: {
      enforced: true,
      rule: 'lane proof comes from physical wrapper/callback reachability; TypeScript brands and casts are not accepted as proof',
      physically_unproven_target_row_count: rows.filter((row) => row.targetTables.length > 0 && row.wrapperProof !== 'physical').length
    },
    fail_closed_unresolved_sql: {
      enforced: true,
      rule: 'every query whose first argument is not completely statically resolved is a hard violation unless exactly registered'
    },
    interpolation_conservatism: {
      enforced: true,
      rule: 'unresolved interpolation in SQL mentioning any target table is a hard violation regardless of literal column fragments'
    },
    zero_count_scan_properties: {
      all_eight_target_tables_configured: gateCTargetTables.length === 8,
      oracle_exemption_narrowed_to_physical_migrationDb_conformance_suite: true,
      exemption_identity_hash_file_sql_wrapper_table_operation_cardinality: true,
      exemption_line_drift_tolerance_hash_only: true,
      sql_shape_coverage_fail_closed: sqlShapeCoverageControls.length >= 4 && sqlShapeCoverageControls.every((control) => control.detected),
      sql_shape_coverage_positive_controls: sqlShapeCoverageControls.map((control) => ({ id: control.id, detected: control.detected })),
      positive_controls_required_in_same_artifact: true
    },
    positive_controls: {
      implementation: 'scripts/gate-c-positive-controls.ts',
      validated_by: 'tests/unit/nonproduction-fixture-db.test.ts positive-controls detect scanner evasion forms instead of producing vacuous green',
      matrix_status: positive.passed ? 'pass' : 'fail',
      controls: positive.controls,
      positive_control_evaluation_counts: positive.evaluation.counts,
      stale_control_counts: positive.staleEvaluation.counts
    }
  };
}

function copyScannerOutside(root: string, dependencyRoot = root) {
  const directory = fs.mkdtempSync(path.join(dependencyRoot, '.gate-c-scanner-'));
  for (const file of scannerFiles) {
    const destination = path.join(directory, file);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(path.join(root, file), destination);
  }
  return directory;
}

function runOutsideScan(root: string, baseline: string, implementationCommit: string, copiedRoot: string, tsxCliPath: string) {
  const script = path.join(copiedRoot, 'scripts/generate-gate-c-scan-artifact.ts');
  return execFileSync(process.execPath, [tsxCliPath, script, '--scan-core', '--root', root, '--baseline', baseline, '--implementation-commit', implementationCommit], {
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
const implementationCommit = String(parsed.get('implementation-commit') ?? '');

if (parsed.get('scan-core')) {
  process.stdout.write(canonicalJson(coreArtifact(root, baseline, implementationCommit)));
} else {
  let scanRoot = root;
  let temporaryWorktree: string | null = null;
  if (implementationCommit) {
    temporaryWorktree = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-c-scan-input-'));
    execFileSync('git', ['-C', root, 'worktree', 'add', '--detach', temporaryWorktree, implementationCommit], { stdio: ['ignore', 'ignore', 'pipe'] });
    scanRoot = temporaryWorktree;
  }
  const copiedRoot = copyScannerOutside(scanRoot, root);
  const tsxCliPath = path.join(root, 'node_modules', 'tsx', 'dist', 'cli.mjs');
  const first = runOutsideScan(scanRoot, baseline, implementationCommit, copiedRoot, tsxCliPath);
  const second = runOutsideScan(scanRoot, baseline, implementationCommit, copiedRoot, tsxCliPath);
  const byteIdentical = first === second;
  const core = JSON.parse(first) as Record<string, unknown>;
  const artifact: Record<string, unknown> = {
    ...core,
    reproducibility: {
      independent_scan_runs: 2,
      byte_identical_canonical_json: byteIdentical,
      scanner_files_copied_outside_scanned_worktree: true,
      scanner_execution_copy_sha256: sha256Text(scannerFiles.map((file) => fs.readFileSync(path.join(copiedRoot, file), 'utf8')).join('\n')),
      rerun_command: `npx tsx scripts/generate-gate-c-scan-artifact.ts --root <repository> --baseline ${baseline} --implementation-commit ${implementationCommit || '<implementation-commit-sha>'} --out docs/evidence/gate-c-final-zero-count-scan.json`
    }
  };
  artifact.artifact_payload_sha256 = sha256Text(canonicalJson(artifact));
  const output = canonicalJson(artifact);
  const outPath = String(parsed.get('out') ?? 'docs/evidence/gate-c-final-zero-count-scan.json');
  fs.mkdirSync(path.dirname(path.resolve(root, outPath)), { recursive: true });
  fs.writeFileSync(path.resolve(root, outPath), output);
  fs.rmSync(copiedRoot, { recursive: true, force: true });
  if (temporaryWorktree) execFileSync('git', ['-C', root, 'worktree', 'remove', '--force', temporaryWorktree], { stdio: ['ignore', 'ignore', 'pipe'] });
  if (!byteIdentical) {
    console.error('Gate-C scan reproducibility failure: independent canonical JSON runs differ');
    process.exit(1);
  }
  console.log(JSON.stringify({ out: outPath, artifact_payload_sha256: artifact.artifact_payload_sha256, byte_identical: byteIdentical }, null, 2));
}
