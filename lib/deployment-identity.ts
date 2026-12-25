// Deployment-identity witness (PAPER gap closure — CTO round-2 retasking).
//
// The deployment-identity contract: APP_ENV is the exact, canonical environment
// identity signal. Before this witness, the application layer silently defaulted
// a missing APP_ENV to 'development' (lib/env.ts zod default) — meaning a
// production container deployed without correct injection would present
// development isolation semantics (production-isolation guards OFF) with no
// failure anywhere. The terraform layer compounded the hole by injecting the
// dead variable ENVIRONMENT (nothing in the repo reads it) instead of APP_ENV.
//
// Witness semantics:
//   1. Non-deployed build context (NODE_ENV !== 'production'): no-op — the
//      development default is correct and intended on developer machines.
//   2. Deployed-build context (NODE_ENV === 'production', includes local
//      production-mode harnesses): raw APP_ENV must be explicitly present and
//      an exact member of the environment enum. Missing/empty/unknown fails
//      closed before service registration. Explicit non-production values are
//      admitted here because harnesses legitimately run production builds with
//      APP_ENV=test — the guarded defect shape is IMPLICIT identity.
//   3. Genuine-deployment context (NODE_ENV=production AND AWS_EXECUTION_ENV
//      present — the ECS-injected runtime attestation): APP_ENV must
//      additionally be a deployed-environment value (staging|production).
//      development/test inside a real ECS runtime is misconfiguration even if
//      someone explicitly injected it — fail closed.
//
// Honest residual (registered, not hidden): if terraform injects a wrong but
// valid value — e.g. production in the staging environment — no application-
// layer witness can detect it, because the APP_ENV value IS the identity claim
// and the application has no independent infrastructure signal. That direction
// is guarded structurally: exact injection in the aws-compute module
// (APP_ENV = var.environment, no mapping logic to drift), terraform validate,
// and review. The witness closes every application-layer-detectable shape.
export const DEPLOYED_ENVIRONMENT_VALUES = ['staging', 'production'] as const;
export const APP_ENVIRONMENT_VALUES = ['development', 'test', ...DEPLOYED_ENVIRONMENT_VALUES] as const;

export function assertDeploymentIdentityWitness(env: {
  APP_ENV?: string | undefined;
  NODE_ENV?: string | undefined;
  AWS_EXECUTION_ENV?: string | undefined;
}): void {
  if (env.NODE_ENV !== 'production') return;
  const raw = env.APP_ENV;
  if (raw === undefined || raw.trim() === '') {
    throw new Error(
      'deployment-identity witness: APP_ENV is not set in a production-build context — ' +
      'the silent development default is exactly the misconfiguration this witness exists to ' +
      'prevent. Inject APP_ENV explicitly (harnesses: APP_ENV=test; deployments: terraform ' +
      'injects var.environment). Failing closed before service registration.'
    );
  }
  if (!(APP_ENVIRONMENT_VALUES as readonly string[]).includes(raw)) {
    throw new Error(
      `deployment-identity witness: APP_ENV='${raw}' is not a member of the exact environment ` +
      `enum [${APP_ENVIRONMENT_VALUES.join(', ')}] — mismatched or aliased environment identity ` +
      'fails closed; no normalization is applied because normalization of identity is how ' +
      'staging comes to present production semantics.'
    );
  }
  if (env.AWS_EXECUTION_ENV && !(DEPLOYED_ENVIRONMENT_VALUES as readonly string[]).includes(raw)) {
    throw new Error(
      `deployment-identity witness: APP_ENV='${raw}' inside a genuine deployed runtime ` +
      `(${env.AWS_EXECUTION_ENV}) — deployed containers must present deployed-environment ` +
      'identity (staging|production). development/test identity in ECS is misconfiguration ' +
      'even when explicitly injected. Failing closed.'
    );
  }
}
