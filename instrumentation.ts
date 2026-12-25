export async function register() {
  const { assertDeploymentIdentityWitness } = await import('@/lib/deployment-identity');
  assertDeploymentIdentityWitness(process.env);
  if (process.env.NODE_ENV === 'production' && process.env.NEXT_RUNTIME === 'nodejs') {
    // Migration-currency deployment witness (round-2): the artifact must not serve
    // against a database whose applied migration chain differs from the chain
    // embedded at build time — exact-match semantics, fail closed before service
    // registration. Runs in harness production-builds deliberately: CI exercising
    // this path IS the end-to-end validation of the witness machinery.
    const { assertMigrationCurrencyWitness } = await import('@/lib/migration-currency');
    const { Pool } = await import('pg');
    const witnessUrl = process.env.DATABASE_URL_SYSTEM ?? process.env.DATABASE_URL;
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
  const { assertRequestServerEnvironmentIsolated } = await import('@/lib/request-server-environment');
  assertRequestServerEnvironmentIsolated();
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { assertProductionAuthenticationIsolation } = await import('@/lib/auth/production-isolation');
  await assertProductionAuthenticationIsolation();
}
