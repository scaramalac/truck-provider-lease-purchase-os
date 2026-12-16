import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function nested(value: unknown, keys: string[]): unknown {
  let current = value;
  for (const key of keys) {
    if (!current || typeof current !== 'object' || Array.isArray(current)) return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

export function evaluateGateCScanArtifact(artifact: unknown, expectedCommitSha: string): string[] {
  const failures: string[] = [];
  const inputCommit = nested(artifact, ['input', 'implementation_commit_sha']);
  if (nested(artifact, ['schema_version']) !== 'gate-c-zero-count-scan/v1') {
    failures.push('Gate-C artifact schema_version must be gate-c-zero-count-scan/v1');
  }
  if (!/^[0-9a-f]{40}$/.test(expectedCommitSha)) {
    failures.push('Gate-C validation requires a 40-hex expected implementation commit');
  }
  if (inputCommit !== expectedCommitSha) {
    failures.push(`Gate-C artifact must pin the exact implementation commit ${expectedCommitSha}; found ${String(inputCommit ?? 'missing')}`);
  }
  const violations = nested(artifact, ['violations']);
  if (!Array.isArray(violations) || violations.length !== 0 || nested(artifact, ['scan_stage', 'closure_conditions', 'zero_violations']) !== true) {
    failures.push('Gate-C release evidence must report zero violations');
  }
  if (nested(artifact, ['scan_stage', 'final_closure_ready']) !== true) {
    failures.push('Gate-C release evidence must report final closure ready');
  }
  const externallyPending = nested(artifact, ['scan_stage', 'externally_pending_registry_ids']);
  if (!Array.isArray(externallyPending) || externallyPending.length !== 0 || nested(artifact, ['scan_stage', 'closure_conditions', 'externally_pending_empty']) !== true) {
    failures.push('Gate-C release evidence must have no externally pending registry ids');
  }
  if (nested(artifact, ['positive_controls', 'matrix_status']) !== 'pass' || nested(artifact, ['scan_stage', 'closure_conditions', 'positive_controls_passed']) !== true) {
    failures.push('Gate-C positive controls must pass in the same artifact');
  }
  if (nested(artifact, ['reproducibility', 'byte_identical_canonical_json']) !== true || nested(artifact, ['reproducibility', 'independent_scan_runs']) !== 2) {
    failures.push('Gate-C canonical JSON must be byte-identical across two independent scan runs');
  }
  if (nested(artifact, ['input', 'scan_root_clean']) !== true) {
    failures.push('Gate-C release evidence requires a clean scan root');
  }
  if (nested(artifact, ['input', 'input_commit_tree_pinned']) !== true || nested(artifact, ['scan_stage', 'closure_conditions', 'input_commit_tree_pinned']) !== true) {
    failures.push('Gate-C release evidence requires the implementation commit/tree pinned condition');
  }
  if (nested(artifact, ['input', 'scanner_files_outside_scanned_worktree']) !== true || nested(artifact, ['reproducibility', 'scanner_files_copied_outside_scanned_worktree']) !== true) {
    failures.push('Gate-C scanner files must execute outside the scanned immutable worktree');
  }
  return failures;
}

export function writeGateCSummary(inputPath: string, outputPath: string, expectedCommitSha: string) {
  let artifact: unknown;
  try {
    artifact = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  } catch (error) {
    artifact = { parseError: error instanceof Error ? error.message : String(error) };
  }
  const failures = evaluateGateCScanArtifact(artifact, expectedCommitSha);
  const summary = {
    artifactType: 'gate-c-release-scan-validation',
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    syntheticOnly: true,
    productionAuthorization: false,
    implementationCommitSha: expectedCommitSha,
    sourceArtifact: path.basename(inputPath),
    verdict: failures.length === 0 ? 'pass' : 'fail',
    failures
  };
  fs.mkdirSync(path.dirname(path.resolve(process.cwd(), outputPath)), { recursive: true });
  fs.writeFileSync(path.resolve(process.cwd(), outputPath), `${JSON.stringify(summary, null, 2)}\n`);
  return summary;
}

export function main() {
  const inputPath = process.argv[2] ?? path.join('.gate-c-evidence', 'gate-c-report.json');
  const outputPath = process.argv[3] ?? path.join('.gate-c-evidence', 'gate-c-summary.json');
  const expectedCommitSha = process.env.GATE_C_IMPLEMENTATION_COMMIT ?? process.env.GITHUB_SHA ?? '';
  const summary = writeGateCSummary(inputPath, outputPath, expectedCommitSha);
  console.log(`Gate-C release scan validation ${summary.verdict}; failures=${summary.failures.length}; summary=${outputPath}`);
  if (summary.verdict !== 'pass') process.exitCode = 1;
}

const entrypoint = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : undefined;
if (entrypoint === import.meta.url) main();
