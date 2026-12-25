export async function register() {
  const { assertDeploymentIdentityWitness } = await import('@/lib/deployment-identity');
  assertDeploymentIdentityWitness(process.env);
  const { assertRequestServerEnvironmentIsolated } = await import('@/lib/request-server-environment');
  assertRequestServerEnvironmentIsolated();
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { assertProductionAuthenticationIsolation } = await import('@/lib/auth/production-isolation');
  await assertProductionAuthenticationIsolation();
}
