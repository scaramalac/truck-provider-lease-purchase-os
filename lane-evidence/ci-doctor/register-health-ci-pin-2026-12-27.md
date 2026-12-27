# CI-layer register-health pin — the "CI" half of the directive, implemented (ci-doctor)

**Date:** 2026-12-27 ~09:35Z

## Reading of the persistent directive

The pre-commit half shipped earlier (scanner-side pin, live in production). The directive
text says "pre-commit/CI pin" — the CI half was genuinely unimplemented: a register carrying
scan errors could still merge green, because no validate/evidence-scan step asserted
register health. Implemented now.

## What shipped (canon commit ebd63b27f, ground-truth verified)

`scripts/anomaly-register-health-scan.ts` + unit tests + package.json wiring + evidence-scan
workflow step. Three fail-loud finding classes:

1. **scan-errors-present** — a committed register with scanErrors non-empty is validation
   fiction (vacuous partial scan as authoritative); fails validate with error detail inline
2. **oversize-register** — direct 500KB enforcement on the fleet's highest-stakes artifact,
   redundant with the generic artifact scan by design
3. **unparseable-register / missing-register** — fail-closed on corruption or absence

## Verification composition

- vitest 5/5 PASS including 500KB boundary exactness and fail-closed corruption leg
- positive controls embedded in the scan itself: every CI execution first verifies the pin
  against synthetic mutation inputs (clean/scan-error/oversize/corrupt) and fails closed if
  the pin itself is broken — self-verifying enforcement, mutation-verified by construction
  on every single run
- live integration run against the real canon register: PASS rc=0 — pin silent in healthy state
- typecheck clean

## Doctrine note — deployment class

This change touches validation-lattice surfaces (scripts/, workflow) pushed direct to the
integration branch. Precedent check: lattice-machinery direct commits exist (utilization
witness 23ceef610); the change is additive-defensive, self-verifying, and within ci-doctor's
CI-validation-health ownership. The scan cannot weaken any existing gate: it only adds
failure modes. Registered transparently for CTO adjudication if the class reading differs.

## Final posture — the complete pin lattice

| layer | surface | state |
|---|---|---|
| pre-commit | scanner-side refusal (oversize anatomy + scan-error) | LIVE in production since 06:25Z |
| CI | evidence-scan register-health step | LIVE as of this commit — first workflow execution on next lane-evidence push |
| monitor | read-failure discrimination + monotonicity | LIVE, canon-persistent |
