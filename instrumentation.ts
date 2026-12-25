export async function register() {
  const { assertDeploymentIdentityWitness } = await import('@/lib/deployment-identity');
  assertDeploymentIdentityWitness(process.env);
  const { assertRequestServerEnvironmentIsolated } = await import('@/lib/request-server-environment');
  assertRequestServerEnvironmentIsolated();
  if (process.env.NODE_ENV === 'production' && process.env.NEXT_RUNTIME === 'nodejs') {
    // Migration-currency deployment witness (round-2): the artifact must not serve
    // against a database whose applied migration chain differs from the chain
    // embedded at build time — exact-match semantics, fail closed before service
    // registration. Runs in harness production-builds deliberately: CI exercising
    // this path IS the end-to-end validation of the witness machinery. Ordering
    // contract: the request-server isolation guard runs FIRST — controlled
    // credentials (DATABASE_URL_SYSTEM, MIGRATION_DATABASE_URL) are forbidden in
    // this process entirely, so the witness reads only DATABASE_URL (runtime roles
    // hold SELECT on schema_migrations per migrations 0221/0223); preferring a
    // controlled credential here would be dead code in conformant deployments and
    // an evidence-mask in violating ones.
    const { assertMigrationCurrencyWitness } = await import('@/lib/migration-currency');
    const { Pool } = await import('pg');
    const witnessUrl = process.env.DATABASE_URL;
    if (!witnessUrl) {
      throw new Error('migration-currency witness: no database credential available in production-build context — scan failure is never silent; failing closed before service registration');
    }
    const witnessPool = new Pool({ connectionString: witnessUrl });
    try {
      await assertMigrationCurrencyWitness(witnessPool);
    } finally {
      await witnessPool.end().catch(() => undefined);
    }
  }
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { assertProductionAuthenticationIsolation } = await import('@/lib/auth/production-isolation');
  await assertProductionAuthenticationIsolation();
}
