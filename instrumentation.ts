export async function register() {
  const { assertRequestServerEnvironmentIsolated } = await import('@/lib/request-server-environment');
  assertRequestServerEnvironmentIsolated();
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { assertProductionAuthenticationIsolation } = await import('@/lib/auth/production-isolation');
  await assertProductionAuthenticationIsolation();
}
