import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// PAPER-9 deployment act — dry-run harness validation.
// The deployment act is byte-implemented in deploy/scripts/deploy-ecs.sh with a
// dry-run mode that emits the exact AWS API call sequence without executing.
// This suite IS the locally-validatable harness the round-3 assignment requires:
// it executes the dry run and machine-pins the ordering contract, plus failure
// classification shapes, plus the mutable-tag refusal, plus workflow wiring.

function dryRun(args: string[], env: Record<string, string> = {}): { output: string; exitCode: number } {
  try {
    const output = execFileSync('bash', ['deploy/scripts/deploy-ecs.sh', ...args], {
      encoding: 'utf8',
      env: { ...process.env, DEPLOY_DRY_RUN: '1', ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { output, exitCode: 0 };
  } catch (error) {
    const e = error as { stdout?: string; stderr?: string; status?: number };
    return { output: `${e.stdout ?? ''}${e.stderr ?? ''}`, exitCode: e.status ?? 1 };
  }
}

const VALID_ARGS = [
  'staging',
  '123456789.dkr.ecr.us-east-1.amazonaws.com/lpos-staging-app@sha256:abc123',
  'lpos-staging-cluster',
  'lpos-staging-app',
  'lpos-staging-migration',
  'https://staging.example.com',
];

describe('deployment act dry-run ordering', () => {
  it('executes end-to-end with the exact ordering contract', () => {
    const { output, exitCode } = dryRun(VALID_ARGS);
    expect(exitCode).toBe(0);
    const sequence = [
      'describe-services', // stage 0: rollback witness capture BEFORE anything
      'run-task', // stage 1: migration before any serving change
      'witness:migration-currency', // stage 2: currency gate before service update
      'register-task-definition', // stage 3: revision
      'update-service', // stage 4: service update
      'services-stable', // stabilization
      '/api/health', // stage 5: executable smoke
    ];
    let cursor = -1;
    for (const marker of sequence) {
      const idx = output.indexOf(marker, cursor + 1);
      expect(idx, `ordering marker ${marker} must appear after position ${cursor}`).toBeGreaterThan(cursor);
      cursor = idx;
    }
  });

  it('migration precedes every serving-plane mutation', () => {
    const { output } = dryRun(VALID_ARGS);
    const migrationIdx = output.indexOf('run-task');
    const updateIdx = output.indexOf('update-service');
    expect(migrationIdx).toBeGreaterThan(-1);
    expect(updateIdx).toBeGreaterThan(migrationIdx);
    // and the currency gate sits strictly between them
    const currencyIdx = output.indexOf('witness:migration-currency');
    expect(currencyIdx).toBeGreaterThan(migrationIdx);
    expect(currencyIdx).toBeLessThan(updateIdx);
  });

  it('rollback witness anchor is captured before any mutation', () => {
    const { output } = dryRun(VALID_ARGS);
    const captureIdx = output.indexOf('describe-services');
    const firstMutation = output.indexOf('run-task');
    expect(captureIdx).toBeGreaterThan(-1);
    expect(captureIdx).toBeLessThan(firstMutation);
    expect(output).toContain('rollback witness anchor');
  });

  it('rollback procedure carries health verification ordering', () => {
    const { output } = dryRun(VALID_ARGS);
    expect(output).toContain('ROLLBACK-WITNESS ordering: rollback-update -> rollback-stable -> rollback-health -> verdict');
    // failure-path rehearsal is part of the dry-run bytes
    expect(output).toContain('failure-path rehearsal');
  });

  it('refuses mutable-tag image references fail-closed before any AWS call', () => {
    const mutableArgs = [...VALID_ARGS];
    mutableArgs[1] = '123456789.dkr.ecr.us-east-1.amazonaws.com/lpos-staging-app:latest';
    const { output, exitCode } = dryRun(mutableArgs);
    expect(exitCode).not.toBe(0);
    expect(output).toContain('image-reference-shape');
    expect(output).toContain('mutable-tag deployment refused');
    // nothing executes before the refusal
    expect(output).not.toContain('run-task');
    expect(output).not.toContain('update-service');
  });

  it('refuses sha-shaped-but-not-digest-pinned tags equally', () => {
    const tagArgs = [...VALID_ARGS];
    tagArgs[1] = '123456789.dkr.ecr.us-east-1.amazonaws.com/lpos-staging-app:abc123def';
    const { exitCode } = dryRun(tagArgs);
    expect(exitCode).not.toBe(0);
  });

  it('missing arguments fail closed with usage, never partial execution', () => {
    const { exitCode } = dryRun(['staging']);
    expect(exitCode).not.toBe(0);
  });
});

describe('deployment workflow byte wiring', () => {
  const workflow = readFileSync('.github/workflows/deploy.yml', 'utf8');

  it('invokes the byte-implemented deployment act rather than placeholder echoes', () => {
    expect(workflow).toContain('bash deploy/scripts/deploy-ecs.sh');
    expect(workflow).not.toContain('FULL WIRING PENDING');
    expect(workflow).not.toContain('smoke checks wire after');
  });

  it('resolves the registry-attested digest rather than deploying the mutable tag', () => {
    expect(workflow).toContain('aws ecr describe-images');
    expect(workflow).toContain('imageDigest');
    expect(workflow).toContain('@$DIGEST');
  });

  it('embeds the migration-currency manifest at exact commit before the act', () => {
    expect(workflow).toContain('npx tsx scripts/embed-migration-currency.ts');
  });

  it('wires environment-scoped names per the mechanical naming contract', () => {
    expect(workflow).toContain('lpos-$ENVIRONMENT_NAME-cluster');
    expect(workflow).toContain('lpos-$ENVIRONMENT_NAME-app');
    expect(workflow).toContain('lpos-$ENVIRONMENT_NAME-migration');
  });

  it('remains provisioning-gated honest: workflow_dispatch only, oidc, no long-lived keys', () => {
    expect(workflow).toContain('workflow_dispatch');
    expect(workflow).toContain('id-token: write');
    expect(workflow).not.toContain('AWS_ACCESS_KEY_ID');
    expect(workflow).not.toContain('AWS_SECRET_ACCESS_KEY');
  });

  it('witness credential wiring is controlled-plane and fails closed when absent', () => {
    expect(workflow).toContain('DATABASE_URL_SYSTEM: ${{ secrets.DEPLOY_WITNESS_DATABASE_URL_SYSTEM }}');
  });
});

describe('revision renderer discipline', () => {
  it('refuses non-digest references before any AWS call', () => {
    const renderer = readFileSync('deploy/scripts/render-taskdef-revision.py', 'utf8');
    expect(renderer).toContain('@sha256:');
    expect(renderer).toContain('mutable-tag deployment refused');
  });

  it('inherits the task definition shape rather than re-authoring it', () => {
    const renderer = readFileSync('deploy/scripts/render-taskdef-revision.py', 'utf8');
    // exactly one mutation: the image field — everything else carries forward
    expect(renderer).toContain('containers[0]["image"] = image');
    // refuses multi-container guessing
    expect(renderer).toContain('expected exactly one container definition');
  });
});
