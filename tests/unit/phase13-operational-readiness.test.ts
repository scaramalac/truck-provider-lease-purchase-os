import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const repoRoot = process.cwd();
const validator = path.join(repoRoot, 'deploy/scripts/check-operational-readiness.py');

function runValidator(root: string) {
  return spawnSync('python3', [validator, '--repo-root', root], {
    cwd: repoRoot,
    encoding: 'utf8'
  });
}

function copyFixtureTree() {
  const root = mkdtempSync(path.join(tmpdir(), 'lpos-readiness-'));
  mkdirSync(path.join(root, 'deploy'), { recursive: true });
  mkdirSync(path.join(root, 'docs'), { recursive: true });
  cpSync(path.join(repoRoot, 'infra'), path.join(root, 'infra'), { recursive: true });
  cpSync(path.join(repoRoot, 'deploy/scripts'), path.join(root, 'deploy/scripts'), { recursive: true });
  cpSync(path.join(repoRoot, 'deploy/env'), path.join(root, 'deploy/env'), { recursive: true });
  cpSync(path.join(repoRoot, '.env.staging.example'), path.join(root, '.env.staging.example'));
  for (const document of [
    'PHASE13_STAGING_DEPLOYMENT.md',
    'PHASE13_SECRETS_ROTATION_EVIDENCE.md',
    'PHASE13_OPERATIONAL_READINESS.md'
  ]) {
    cpSync(path.join(repoRoot, 'docs', document), path.join(root, 'docs', document));
  }
  return root;
}

describe('Phase 13 operational readiness validator', () => {
  it('passes the repository operational readiness policy', () => {
    const result = runValidator(repoRoot);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('operational readiness validation passed');
  });

  it('fails when a monitoring alert loses its sensitive-data boundary', () => {
    const root = copyFixtureTree();
    const alertsPath = path.join(root, 'infra/monitoring/alerts.yml');
    writeFileSync(alertsPath, readFileSync(alertsPath, 'utf8').replace(/^\s*sensitive_data_boundary:.*$/m, ''));
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('sensitive-data boundary');
  });

  it('fails when staging cost-ceiling policy drifts', () => {
    const root = copyFixtureTree();
    const stagingPath = path.join(root, 'infra/terraform/environments/staging/main.tf');
    writeFileSync(stagingPath, readFileSync(stagingPath, 'utf8').replace('monthly_cost_ceiling_usd = 250', 'monthly_cost_ceiling_usd = 249'));
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('cost ceiling drifted');
  });
});
