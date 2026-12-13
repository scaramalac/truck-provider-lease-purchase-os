import { query } from '@/lib/db';
import { getEnv } from '@/lib/env';

export const PREVIEW_DEMO_OWNER_EMAIL = 'demo.owner.review@example.invalid';

export function previewDemoMfaBypassEnabled(email: string) {
  const env = getEnv();
  return env.ALLOW_PREVIEW_DEMO_MFA_BYPASS === 'true' && env.APP_ENV !== 'production' && email === PREVIEW_DEMO_OWNER_EMAIL;
}

export async function assertProductionAuthenticationIsolation() {
  const env = getEnv();
  if (env.APP_ENV !== 'production') return;
  if (env.ALLOW_PREVIEW_DEMO_MFA_BYPASS === 'true') {
    throw new Error('production authentication fail-closed: preview demo MFA bypass is enabled');
  }
  await query('select auth_assert_production_isolation()');
}
