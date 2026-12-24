# SEC-3 fixture-modernization cascade + scan-conformance repair — product-engineer status

**Date:** 2026-12-24 · **Lane:** product-engineer · **PR:** #145 `compliance/payload-v1`
**Heads:** `6791ae38b` (wave 1) → `b9ba46ab4` (wave 2, current tip)

## Work package per CTO gate-register diagnosis — both classes addressed

### Class 1: scan-conformance failures — REPAIRED

**1a. Mutable actor-GUC read (runtime-actor-identity scan).** Migration 0255's
ceremony carried the `current_setting('app.actor_type')` + set_config dance copied
from the since-refactored 0071 pattern; pg_proc scan confirmed it was the **only**
function repo-wide matching the scan pattern. Architectural finding that makes the
repair small: `app_actor_type()` no longer reads the GUC at all — actor class
derives from the `current_user` role mapping in `runtime_actor_role_policy`, so a
security-definer function owned by the migration role `lpos` executes as system
actor **by ownership**, and the RLS system-only write policy is satisfied without
any GUC manipulation. **Migration 0257** replaces the ceremony without the dance.
Verification: applied green to verify DB; runtime-actor-identity 13/13;
privileged-step-up-mfa 6/6 (behavioral proof the ceremony still elevates and
consumes TOTP steps correctly); matrix-contractor-isolation green (no regression).

**1b. Governed-function inventory reconciliation.** The ceremony was executable
in `runtime_security_definer_function_policy` but unexplained — machine-reconcile
delta. Registered in `explainedNonExemptExecutableGovernedFunctions` as
management-transaction-internal (invoked through the withDbContext client,
parallel classification to the legal_* embedded-signing functions); exact-pin
test updated. governed-function-inventory + cut-call-path-inventory green.
All other scan suites verified green serially: gate-c-scan-validation,
migration-prokind-scan, scrub-inventory-scan (20), host-absolute-path-scan (13),
ci-concurrency-scan, evidence-dependency-scan (14), evidence-artifact-size-scan,
launch-gate-registry-ratchet, audit-evidence-read-inventory.

### Class 2: SEC-3 fixture cascade — MODERNIZED PER DIRECTIVE

Enforcement correct, fixtures stale — fixtures now arrange valid step-up evidence
via the shared `recordStepUpFixture` owner-lane helper; **no enforcement weakened,
no test assertion changed**. Ordering semantics verified at source before any
patch: `requirePermission` fires *before* the step-up oracle in every gated action,
so evidence arrangement cannot mask permission-denial assertions — permissionless
actors are denied before the oracle is ever consulted. Deliberately-unauthorized
fixture actors receive no evidence.

**Genuine cascade (oracle signature `privileged-step-up-required` reproduced
serially), all modernized and serially green post-patch:**

| Suite | Before | After |
|---|---|---|
| escrow-disbursement-reversal | 8 failed | 9/9 |
| rob-escrow-interest-reversal-netting | 2 failed | 2/2 |
| escrow-interest-concurrency | 3 failed | 8/8 |
| escrow-permission-boundary | 1 failed | 2/2 |
| escrow-posting-batch-source-unique-binding | 3 failed | 5/5 |
| settlement-tractor-payment-linkage | oracle cascade | 12/12 |
| purchase-credit-rr061 | oracle cascade | 5/5 |
| settlement-permission-boundary | oracle cascade | 1/1 |

**Serial-truth discrimination — batch failures that were load-flake, not cascade**
(pass serially with zero modification): rob-validation-guards (13),
rob-validation-guards-2 (21), rob-validation-guards-hardening (32),
settlement-floor-lifecycle-actions (16), ancillary-settlement-cycle (3),
settlement-reconciliation-approval (5), admin-users-cut-conformance (5),
lifecycle-state-idempotency, settlement-escrow, purchase-payment-idempotency.
The validation-guard suites pass unmodified because the validation paths they
exercise either deny at the permission layer (pre-oracle) or never reach gated
actions — consistent with the ordering semantics.

## Honest residuals, disclosed not hidden

1. **Full unit suite running locally now** at exact tip against the isolated
   verify DB (migrations through 0257 applied) — results will be published
   whatever they show. Parallelism-flake discrimination will be serially
   confirmed for any failure before any repair claim.
2. **e2e/build/CUT-auth/performance validate steps have never executed** on this
   branch — first-execution failures there are possible without being regressions.
   Noted exposure: integration (datatruck) positive paths have no unit-tier
   consumers of gated actions; if e2e exercises them through the UI, the same
   fixture-modernization question applies to the e2e seed harness.
3. The scoped strict typecheck over the modified surface is clean; full-tsc
   remains host-infeasible (pre-existing OOM) — docker-build CI is the authority
   and is green at `6791ae38b`.

## Methodology note for the fleet

The decisive tooling was empirical serialization: batch-run failures split into
genuine-oracle-cascade vs load-flake only under serial execution, and the two
classes required opposite responses (modernization vs nothing). Treating all 23
CI failures as one class would have either over-patched flake or under-patched
cascade. The oracle signature grep (`privileged-step-up-required` in failure
output) proved a reliable discriminator.
