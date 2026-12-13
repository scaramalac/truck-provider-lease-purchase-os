import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('request server environment attestation contract', () => {
  it('machine-registers the staging-like artifact evidence and credential exclusions', () => {
    const source = readFileSync('scripts/attest-request-server-environment.ts', 'utf8');
    expect(source).toContain("artifactType: 'request-server-environment-attestation'");
    expect(source).toContain("environment: 'staging-like'");
    expect(source).toContain('parentEnvironmentPresence');
    expect(source).toContain('nextDotenvFileEvidence');
    expect(source).toContain('spawnEnvironmentPresence');
    expect(source).toContain('procEnvironmentPresence');
    expect(source).toContain('expected 200');
    expect(source).toContain('readinessWouldHaveFailedClosedIfPresent');
    expect(source).toContain('startupGuardEvidencePresent');
    expect(source).toContain('negativeProbeScript');
    expect(source).toContain('nonemptyControlledValueLeakInOutput');
    expect(source).toContain('environment variable values');
    expect(source).toContain('server standard output or standard error content');
    expect(source).toContain('credential material');
    expect(source).not.toContain('console.log(output');
    expect(source).not.toContain('console.error(output');
  });

  it('wires attestation after the production build and uploads only the machine JSON artifact', () => {
    const packageJson = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> };
    const ci = readFileSync('.github/workflows/ci.yml', 'utf8');
    expect(packageJson.scripts['attest:request-server-env']).toBe('tsx scripts/attest-request-server-environment.ts');
    expect(ci).toContain('run: npm run attest:request-server-env');
    expect(ci).toContain('DATABASE_URL_SYSTEM: controlled-system-attestation-canary');
    expect(ci).toContain('MIGRATION_DATABASE_URL: controlled-migration-attestation-canary');
    expect(ci).toContain('name: request-server-environment-attestation');
    expect(ci).toContain('path: .deployment-attestation/request-server-environment.json');
    expect(readFileSync('.gitignore', 'utf8')).toContain('.deployment-attestation');
  });

  it('requires staging smoke to produce the attestation artifact without production activation', () => {
    const smoke = readFileSync('deploy/scripts/staging-smoke.sh', 'utf8');
    const policy = readFileSync('infra/policy/staging-operational-readiness.json', 'utf8');
    const runbook = readFileSync('docs/PHASE13_STAGING_DEPLOYMENT.md', 'utf8');
    expect(smoke).toContain('npm run build');
    expect(smoke).toContain('npm run test:request-server-env');
    expect(smoke).toContain('npm run attest:request-server-env');
    expect(smoke).toContain('no production activation or external write-back was performed');
    expect(policy).toContain('npm run test:request-server-env');
    expect(policy).toContain('npm run attest:request-server-env');
    expect(runbook).toContain('.deployment-attestation/request-server-environment.json');
    expect(runbook).toContain('not a production deployment or activation');
  });
});
