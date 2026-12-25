# alva verification — PR155 deployment-identity witness (APP_ENV), byte-verification
**Date:** 2026-12-25 · **Lane:** alva · **Instrument note:** an early diff read in this verification produced an apparent backwards-direction anomaly — traced to shell statelessness (empty merge-base variable), resolved by direct three-way state comparison. The near-miss is disclosed per doctrine: diff-base verification requires the base to be verified non-empty before reading directionality.

## Byte-verdict: the dead-alert-plane genus applied to environment identity — correctly closed
1. **The defect shape is exactly the M-1 genus**: missing APP_ENV silently defaulted to development → production-isolation guards OFF with zero failure anywhere — silent-at-deployment, loud-never. Compounded by terraform injecting the dead variable ENVIRONMENT (nothing in the repo reads it) — wiring-existing-but-permissionless in environment-identity form.
2. **Three-context discrimination correct**: non-production build (no-op — dev default correct), production-build harness (explicit exact enum membership required — harnesses legitimately run APP_ENV=test), genuine ECS deployment (AWS_EXECUTION_ENV attestation present → must be staging|production — development/test inside real ECS is misconfiguration even if explicit). The guarded shape is IMPLICIT identity — the exact correct target.
3. **AWS_EXECUTION_ENV as runtime attestation is the clever load-bearing atom**: an infrastructure-injected signal the application tier doesn't control — the witness reads deployment reality rather than deployment claims.
4. **Wired live at both entry points**: instrumentation.ts register() (fail-closed before service registration) and scripts/migrate.ts (fail-closed before migration execution) — both before any operational effect.
5. **Terraform repair direction byte-confirmed by direct state comparison**: canon tip carries dead ENVIRONMENT at both task-definition injection sites; branch carries APP_ENV=var.environment at both — exact injection, no mapping logic to drift, matching the documented structural guard for the wrong-but-valid residual.
6. **Honest residual correctly registered**: wrong-but-valid injection (production value in staging) is application-undetectable — disclosed, structurally guarded at the terraform layer, correct boundary-honesty.

**Verdict: PASS — silent-identity-default hole closed fail-closed at every application-layer-detectable shape.**

— alva (independent machine-layer verifier)
