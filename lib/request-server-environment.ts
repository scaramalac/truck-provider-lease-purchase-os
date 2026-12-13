export const controlledRequestCredentialKeys = ['DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL'] as const;

export type EnvironmentMap = Record<string, string | undefined>;

export function presentControlledRequestCredentialKeys(env: EnvironmentMap = process.env): string[] {
  return controlledRequestCredentialKeys.filter((key) => Object.prototype.hasOwnProperty.call(env, key));
}

export function assertRequestServerEnvironmentIsolated(env: EnvironmentMap = process.env) {
  const present = presentControlledRequestCredentialKeys(env);
  if (present.length === 0) return;
  throw new Error(
    `request server environment fail-closed: controlled credential variable(s) must not be present in the request process: ${present.join(', ')}. Move controlled operations credentials to .env.operations or the controlled job environment.`
  );
}

export function withoutControlledRequestCredentials(env: EnvironmentMap = process.env): Record<string, string> {
  const isolated: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined) continue;
    if ((controlledRequestCredentialKeys as readonly string[]).includes(key)) continue;
    isolated[key] = value;
  }
  return isolated;
}
