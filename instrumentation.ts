export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { assertProductionAuthenticationIsolation } = await import('@/lib/auth/production-isolation');
  await assertProductionAuthenticationIsolation();
}
