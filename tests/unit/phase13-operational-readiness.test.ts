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
  mkdirSync(path.join(root, 'db/migrations'), { recursive: true });
  cpSync(path.join(repoRoot, 'infra'), path.join(root, 'infra'), { recursive: true });
  cpSync(path.join(repoRoot, 'deploy/scripts'), path.join(root, 'deploy/scripts'), { recursive: true });
  cpSync(path.join(repoRoot, 'deploy/env'), path.join(root, 'deploy/env'), { recursive: true });
  cpSync(path.join(repoRoot, '.env.staging.example'), path.join(root, '.env.staging.example'));
  cpSync(path.join(repoRoot, 'db/migrations/0221_runtime_privilege_governance.sql'), path.join(root, 'db/migrations/0221_runtime_privilege_governance.sql'));
  cpSync(path.join(repoRoot, 'db/migrations/0223_role_derived_actor_identity.sql'), path.join(root, 'db/migrations/0223_role_derived_actor_identity.sql'));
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

  it('accepts quoted monitoring alert names', () => {
    const root = copyFixtureTree();
    const alertsPath = path.join(root, 'infra/monitoring/alerts.yml');
    writeFileSync(
      alertsPath,
      readFileSync(alertsPath, 'utf8').replace('- alert: LposApplicationUnavailable', '- alert: "LposApplicationUnavailable"')
    );
    const result = runValidator(root);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('operational readiness validation passed');
  });

  it('fails when a required alert name is renamed with an unseparated hash suffix', () => {
    const root = copyFixtureTree();
    const alertsPath = path.join(root, 'infra/monitoring/alerts.yml');
    writeFileSync(
      alertsPath,
      readFileSync(alertsPath, 'utf8').replace('- alert: LposApplicationUnavailable', '- alert: LposApplicationUnavailable#note')
    );
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('missing required monitoring alerts');
  });

  it('fails when severity is not a YAML mapping value', () => {
    const root = copyFixtureTree();
    const alertsPath = path.join(root, 'infra/monitoring/alerts.yml');
    writeFileSync(alertsPath, readFileSync(alertsPath, 'utf8').replace('severity: critical', 'severity:# pending'));
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('lacks a severity label');
  });

  it('fails when a monitoring alert sensitive-data boundary is commented out', () => {
    const root = copyFixtureTree();
    const alertsPath = path.join(root, 'infra/monitoring/alerts.yml');
    writeFileSync(alertsPath, readFileSync(alertsPath, 'utf8').replace(/^(\s*)sensitive_data_boundary:/m, '$1# sensitive_data_boundary:'));
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('sensitive-data boundary');
  });

  it('fails when staging cost ceiling uses a near-match numeric value', () => {
    const root = copyFixtureTree();
    const stagingPath = path.join(root, 'infra/terraform/environments/staging/main.tf');
    writeFileSync(
      stagingPath,
      readFileSync(stagingPath, 'utf8').replace(
        'monthly_cost_ceiling_usd = 250',
        'monthly_cost_ceiling_usd = 250.50 # monthly_cost_ceiling_usd = 250'
      )
    );
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('cost ceiling drifted');
  });

  it('fails when synthetic_data_only is disabled behind a preserving comment', () => {
    const root = copyFixtureTree();
    const stagingPath = path.join(root, 'infra/terraform/environments/staging/main.tf');
    writeFileSync(
      stagingPath,
      readFileSync(stagingPath, 'utf8').replace(
        'synthetic_data_only      = true',
        'synthetic_data_only      = false # synthetic_data_only      = true'
      )
    );
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('synthetic-data-only');
  });

  it('fails when the staging smoke runtime grant command is commented out', () => {
    const root = copyFixtureTree();
    const smokePath = path.join(root, 'deploy/scripts/staging-smoke.sh');
    writeFileSync(
      smokePath,
      readFileSync(smokePath, 'utf8').replace(
        'bash deploy/scripts/grant-runtime-access.sh',
        '# bash deploy/scripts/grant-runtime-access.sh'
      )
    );
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('deploy/scripts/staging-smoke.sh missing required control');
  });

  it('fails when a shell control operator comments out the smoke grant command', () => {
    const root = copyFixtureTree();
    const smokePath = path.join(root, 'deploy/scripts/staging-smoke.sh');
    writeFileSync(
      smokePath,
      readFileSync(smokePath, 'utf8').replace(
        'bash deploy/scripts/grant-runtime-access.sh',
        'true;# bash deploy/scripts/grant-runtime-access.sh'
      )
    );
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('deploy/scripts/staging-smoke.sh missing required control');
  });

  it('fails when the runtime role topology check is commented out of staging smoke', () => {
    const root = copyFixtureTree();
    const smokePath = path.join(root, 'deploy/scripts/staging-smoke.sh');
    writeFileSync(
      smokePath,
      readFileSync(smokePath, 'utf8').replace(
        'bash deploy/scripts/check-runtime-role-topology.sh',
        '# bash deploy/scripts/check-runtime-role-topology.sh'
      )
    );
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('deploy/scripts/staging-smoke.sh missing required control');
  });

  it('fails when request-server environment attestation is commented out of staging smoke', () => {
    const root = copyFixtureTree();
    const smokePath = path.join(root, 'deploy/scripts/staging-smoke.sh');
    writeFileSync(
      smokePath,
      readFileSync(smokePath, 'utf8').replace(
        'npm run attest:request-server-env',
        '# npm run attest:request-server-env'
      )
    );
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('deploy/scripts/staging-smoke.sh missing required control');
  });

  it('fails when schema migration privileges are only present in a SQL comment', () => {
    const root = copyFixtureTree();
    const migrationPath = path.join(root, 'db/migrations/0221_runtime_privilege_governance.sql');
    writeFileSync(
      migrationPath,
      readFileSync(migrationPath, 'utf8').replace(
        "execute format('revoke all on table public.schema_migrations from %I', p_runtime_role);",
        "-- execute format('revoke all on table public.schema_migrations from %I', p_runtime_role);"
      )
    );
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('missing required migration control: revoke all on table public.schema_migrations');
  });

  it('fails when the grant script bypasses registry-backed alignment with direct broad execute grants', () => {
    const root = copyFixtureTree();
    const grantPath = path.join(root, 'deploy/scripts/grant-runtime-access.sh');
    writeFileSync(
      grantPath,
      `${readFileSync(grantPath, 'utf8')}\ngrant execute on all functions in schema public to example\n`
    );
    const result = runValidator(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('obsolete direct privilege control');
  });
});
