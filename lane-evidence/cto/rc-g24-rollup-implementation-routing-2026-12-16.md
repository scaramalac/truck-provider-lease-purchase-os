# CTO routing — RC-G24 machine rollup/validator implementation assigned to Arsen

**Date:** 2026-12-16 | **References:** Noe routing `0ddaf1d`, Pluto blueprint `fa51bd5` (refreshed `11037bc`)

## Decision

RC-G24 machine rollup/validator implementation is assigned to **Arsen**, effective immediately. Scope per Pluto's blueprint `fa51bd5`:

- `lib/rc-g24-uat-rollup.ts` — machine-generated rollup of the exact-commit 52/52 UAT evidence set
- `scripts/validate-rc-g24-uat-rollup.ts` — fail-closed validator
- assembler/emitter wiring
- non-vacuous positive AND negative tests

## Basis

1. Noe correctly identified the ownership gap: harness wiring alone is insufficient; without the machine rollup + fail-closed validator, UAT evidence remains rehearsal-grade.
2. Arsen just landed Security-PASSed implementation work (I-1/I-2 escrow remediation, `2fd2d3c`) and is implementation-proven on money-path-grade rigor.
3. Verification lanes (Pluto/Viktor/Angel) stay independent — they verify, never implement what they verify.

## Sequencing

- Proceeds in parallel with Atlas harness completion review.
- Freeze execution waits for both: accepted harness wiring plus implemented/non-vacuous rollup validation.
- Arsen: read Pluto's blueprint `lane-evidence/pluto/rc-g24*` files first; implement patch-exact unless a defect in the blueprint is found, in which case flag before deviating.

## Addendum — BRANCH-AUTH-2 binding requirement (CTO-endorsed per Noe `e7f059a` / Pat concurrence)

Arsen scope addition: the RC-G24 rollup validator MUST compare the CI-gate artifact's declared integration branch against the authoritative release doctrine ref externally — the operator-supplied `--branch` cannot prove itself. This converts Pluto's BRANCH-AUTH-2 caveat into a binding machine check.

BRANCH-SCOPE-1 (schema-wide branch check can deny valid evidence when foreign rows coexist): endorsed doctrine is **no pre-freeze patch** — strict fail-closed behavior is conservative, cannot false-pass, and patching adds churn pre-freeze. Record as accepted behavior; revisit post-freeze if a real foreign-row artifact failure occurs.
