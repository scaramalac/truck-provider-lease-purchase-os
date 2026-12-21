import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { evaluateGateCScanArtifact } from '@/scripts/validate-gate-c-scan';

const commit = 'a'.repeat(40);

function validArtifact() {
  return {
    schema_version: 'gate-c-zero-count-scan/v1',
    input: {
      implementation_commit_sha: commit,
      scan_root_clean: true,
      input_commit_tree_pinned: true,
      scanner_files_outside_scanned_worktree: true
    },
    reproducibility: {
      independent_scan_runs: 2,
      byte_identical_canonical_json: true,
      scanner_files_copied_outside_scanned_worktree: true
    },
    scan_stage: {
      final_closure_ready: true,
      externally_pending_registry_ids: [],
      closure_conditions: {
        zero_violations: true,
        externally_pending_empty: true,
        positive_controls_passed: true,
        input_commit_tree_pinned: true
      }
    },
    positive_controls: {
      matrix_status: 'pass'
    },
    violations: []
  };
}

describe('Gate-C release scan artifact validation', () => {
  it('accepts only a byte-reproducible zero-violation artifact pinned to the exact implementation commit', () => {
    expect(evaluateGateCScanArtifact(validArtifact(), commit)).toEqual([]);
  });

  it('fail-closes every release-gate closure condition rather than treating scan execution as proof', () => {
    const artifact = JSON.parse(JSON.stringify(validArtifact()));
    artifact.violations = [{ id: 'example' }];
    artifact.scan_stage.final_closure_ready = false;
    artifact.scan_stage.externally_pending_registry_ids = ['gatec-example'];
    artifact.scan_stage.closure_conditions.zero_violations = false;
    artifact.scan_stage.closure_conditions.externally_pending_empty = false;
    artifact.scan_stage.closure_conditions.positive_controls_passed = false;
    artifact.scan_stage.closure_conditions.input_commit_tree_pinned = false;
    artifact.positive_controls.matrix_status = 'fail';
    artifact.reproducibility.byte_identical_canonical_json = false;
    artifact.input.scan_root_clean = false;
    artifact.input.input_commit_tree_pinned = false;

    const failures = evaluateGateCScanArtifact(artifact, commit);
    expect(failures.join('\n')).toMatch(/zero violations/);
    expect(failures.join('\n')).toMatch(/final closure/);
    expect(failures.join('\n')).toMatch(/externally pending/);
    expect(failures.join('\n')).toMatch(/positive controls/);
    expect(failures.join('\n')).toMatch(/byte-identical/);
    expect(failures.join('\n')).toMatch(/clean scan root/);
    expect(failures.join('\n')).toMatch(/commit\/tree pinned/);
  });

  it('rejects artifacts pinned to a different commit or with the wrong schema', () => {
    expect(evaluateGateCScanArtifact(validArtifact(), 'b'.repeat(40)).join('\n')).toMatch(/exact implementation commit/);
    const artifact = JSON.parse(JSON.stringify(validArtifact()));
    artifact.schema_version = 'other';
    expect(evaluateGateCScanArtifact(artifact, commit).join('\n')).toMatch(/schema_version/);
  });

  it('machine-pins portable scanner execution instead of shell-dependent npx resolution', () => {
    const source = fs.readFileSync('scripts/generate-gate-c-scan-artifact.ts', 'utf8');
    expect(source).not.toContain("execFileSync('npx'");
    expect(source).toContain('node_modules');
    expect(source).toContain('tsx');
    expect(source).toContain('process.execPath');
  });
});
