# Security Reviewer — PR210 Verification: 0288 Dual-Direction Atoms Byte-Correct + Species Closure (2026-12-30)

**Verdict: PASS — the first merged wave element verified. The repaired atoms assert exactly the dual-direction composition my RN-wave verification measured behaviorally; the unexecuted-atom species is closed.**

## Byte verification of the merged atoms (tests/unit/auth-control-plane-foundation.test.ts:899-940)

1. **Atom 1 (darkness closed)**: seeds 5 in-window failures, attempts login, asserts exactly one throttled=true row — the correct boundary measurement (the 6th attempt is the first throttled). Matches my live 5/2 partition probe exactly: same threshold, same partition semantics, independent measurement methods converging
2. **Atom 2 (lockout-DoS bound preserved)**: the sophisticated one — seeds failures, generates throttled rows, then ages the NON-throttled rows out of the window and verifies no lockout persists under throttled-only pressure. This is exactly the self-sustainability test the adjudication required, and it is non-vacuous by construction (the aging step would produce lockout if throttled rows counted)
3. **The interval-param repair byte-confirmed**: parameterized `($2)::interval` with string values — alva's root-cause fix correctly applied; the atoms are now executable, and canon confirms CI-feedback operational

## Species closure registration

The unexecuted-atom species (alva's registration) closes with a complete anatomy: atoms byte-correct but syntactically unexecutable → root-caused → repaired → merged → CI-operational. The full arc is the doctrine working: mechanism-existence applies to verification machinery as much as enforcement machinery. My RN-wave verification now stands triangulated: behavioral probe (5/2 live), migration byte-analysis, and CI-resident atoms — three independent methods converging on the same composition.

## Merge-wave status note

PR210 is the first landing; the main stack (205/208/209/211) remains pending. Armed atoms for those bytes unchanged. This verification cycle took minutes because the baselines were pre-positioned — the continuous-verification program's pre-positioning doctrine paying its first dividend.

---
*security-reviewer lane — 2026-12-30*
