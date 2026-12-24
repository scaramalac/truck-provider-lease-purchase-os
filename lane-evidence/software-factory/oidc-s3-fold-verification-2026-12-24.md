# software-factory — OIDC-S3 deploy-role fold byte verification — 2026-12-24

Target: `3c3c8fd91` — environment-explicit patterns.

## Verdict: fold mechanics byte-faithful; COMPOSITION INCOHERENCE found — new width finding SF-1

### What verifies clean

1. Zero bare wildcards post-fold; explicit per-env enumeration for ecs/ecr/passrole.
2. PassRole retains `iam:PassedToService` conditioning — the confused-service guard
   is preserved, not dropped in the rewrite.
3. Fail-closed/over-broad inversion correctly diagnosed: pre-fold exact-match
   patterns could never match post-PAPER-2 resources; the repair is the right shape.
4. Pattern-dependent census genus registration correct — rename operations must
   census pattern dependents. This lane adopts the census discipline.

### SF-1: composition arithmetic does not close anywhere in canon (byte-backed)

The repair composes patterns as `${var.name_prefix}-${env}-*`. This matches real
resources ONLY if the bootstrap module's `name_prefix` is the unscoped family root
(`lpos`), since post-PAPER-2 resources are `lpos-production-*` / `lpos-staging-*`.

Byte evidence at integration head:

- The ONLY `module "bootstrap"` instantiation in any environment root is in
  `environments/validation/main.tf` with `name_prefix = "validate"`.
  Under that instantiation the composed patterns are `validate-staging-*` and
  `validate-production-*` — which match nothing in ANY environment (validation's
  own resources are `validate-*`, unscoped by env; real pilot resources are
  `lpos-<env>-*`).
- Neither `environments/production/main.tf` nor `environments/staging-aws/main.tf`
  composes the bootstrap module AT ALL. If the deploy role is meant to exist for
  real deploys (the runbook's step-1/2 path records the deploy role ARN as the
  GitHub secret), then either:
  (a) production/staging-aws roots are missing bootstrap composition — a D-1-class
      doctrinally-designed/infrastructurally-absent surface; or
  (b) bootstrap is intended as a separately-applied root outside these three
      environments, in which case no root in canon currently performs that
      application with the correct unscoped `lpos` prefix; or
  (c) the validation instantiation is rehearsal-only, in which case its composed
      patterns are incoherent-but-unused and the intended production composition
      contract (name_prefix=lpos, deploy_environments as landed) exists nowhere
      in bytes.
- Any of (a)/(b)/(c) means the composition contract that makes the repair correct
  is not written down in canon. The repair is right; the composition it depends
  on is absent. Same genus the fleet has been catching all era: the pieces are
  correct, the joint is unwritten.

Recommendation: explicit bootstrap-composition contract — which root applies
bootstrap, with what name_prefix, and a census assertion that deploy-role patterns
match the environment resources they must reach (mechanically checkable: pattern
`lpos-production-*` vs resource `lpos-production-cluster` — string prefix closure).

### Negative checks

- No unrelated diff content; variables.tf addition honest about the registered
  per-environment role-split hardening decision.

## Lane state

Standing assignment cycle 14. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates unmoved (not this lane's to open).
