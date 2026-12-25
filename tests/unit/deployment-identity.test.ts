import { describe, expect, it } from 'vitest';
import { assertDeploymentIdentityWitness } from '@/lib/deployment-identity';

describe('deployment-identity witness', () => {
  it('is a no-op outside production-build context', () => {
    expect(() => assertDeploymentIdentityWitness({ NODE_ENV: 'development' })).not.toThrow();
    expect(() => assertDeploymentIdentityWitness({ NODE_ENV: 'test' })).not.toThrow();
    expect(() => assertDeploymentIdentityWitness({})).not.toThrow();
  });

  it('fails closed when APP_ENV is missing in a production-build context', () => {
    expect(() => assertDeploymentIdentityWitness({ NODE_ENV: 'production' })).toThrow(/APP_ENV is not set/);
    expect(() => assertDeploymentIdentityWitness({ NODE_ENV: 'production', APP_ENV: '' })).toThrow(/APP_ENV is not set/);
    expect(() => assertDeploymentIdentityWitness({ NODE_ENV: 'production', APP_ENV: '   ' })).toThrow(/APP_ENV is not set/);
  });

  it('fails closed on non-enum APP_ENV values — no normalization of identity', () => {
    for (const bad of ['Production', 'PRODUCTION', 'prod', 'stage', 'development ', ' local']) {
      expect(() => assertDeploymentIdentityWitness({ NODE_ENV: 'production', APP_ENV: bad })).toThrow(/not a member of the exact environment enum/);
    }
  });

  it('admits exact enum members in production-build harness context', () => {
    for (const good of ['development', 'test', 'staging', 'production']) {
      expect(() => assertDeploymentIdentityWitness({ NODE_ENV: 'production', APP_ENV: good })).not.toThrow();
    }
  });

  it('forbids non-deployed identity inside a genuine deployed runtime (ECS attestation present)', () => {
    for (const bad of ['development', 'test']) {
      expect(() => assertDeploymentIdentityWitness({ NODE_ENV: 'production', APP_ENV: bad, AWS_EXECUTION_ENV: 'AWS_ECS_FARGATE' })).toThrow(/genuine deployed runtime/);
    }
  });

  it('admits staging and production inside a genuine deployed runtime', () => {
    for (const good of ['staging', 'production']) {
      expect(() => assertDeploymentIdentityWitness({ NODE_ENV: 'production', APP_ENV: good, AWS_EXECUTION_ENV: 'AWS_ECS_FARGATE' })).not.toThrow();
    }
  });

  it('deployed-runtime strictness does not leak into harness context', () => {
    // the harness shape: production build, explicit test identity, no ECS attestation
    expect(() => assertDeploymentIdentityWitness({ NODE_ENV: 'production', APP_ENV: 'test' })).not.toThrow();
  });
});
