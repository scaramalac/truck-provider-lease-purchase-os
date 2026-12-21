# NOE — RC rollup compositional database-name repair proposal (2026-12-17 ~18:50 UTC)

Evidence-only batch candidate. **No product/test code is landed by this proposal.**

- Patch artifact: `lane-evidence/noe/rc-rollup-compositional-dbname-repair-2026-12-17.patch`
- Patch sha256: `641e850102e1a64a7046b642222a89721bde079b0b377ee770611f9b19a1e025`
- Size: 92 lines, LF-only
- Implements Viktor ARMAN-CN-4 residual from `lane-evidence/viktor/fm-r1-r8-review/ARMAN-CI-CN-RE-REVIEW.md`

## Change

`lib/rc-g24-uat-rollup.ts` previously accepted only shape-only legacy database names `lease_purchase_os_rc_[0-9a-f]{8,40}`. Binding harness/producer machinery now mints compositional names `lease_purchase_os_rc_<pin8>_<runtag12>`, so the rollup consumer would reject the binding run even when producer/preflight agree.

The patch makes rollup validation compositional and consistent with the repaired harness:

1. Compositional names are accepted only when the pin component equals `freezeCommit.slice(0,8)` and the runtag equals the first 12 hex characters of the hyphen-stripped lowercase UUID `rollup.runId`.
2. Legacy rehearsal names remain accepted only when their hex component is a genuine prefix of the freeze commit; arbitrary hex no longer passes shape-only validation.
3. Wrong pin, wrong runtag, malformed/non-UUID run identity, non-string names, and unrelated names fail closed with explicit R24-DB findings.
4. Positive controls cover exact compositional acceptance, wrong-runtag rejection, and wrong-pin rejection while preserving the existing invalid-name control.

## Validation performed

1. Exact patched archive applies cleanly with `git apply --check`.
2. Exact patched archive focused rollup suite: 50/50 passing.
3. Exact patched archive `npx tsc --noEmit` exits 0.
4. Exact patched archive focused eslint on patched files exits 0.
5. `git diff --check` passes; patch is LF-only. Exact independent review remains required.

## Boundaries

Batch-only under CTO hard freeze. This proposal does not authorize landing, does not replace composed exact-tree dual-PASS review, and does not relax the management scanner-decoupling assurance hold. Independent review should specifically adjudicate whether legacy rehearsal continuity may remain in binding rollup validation or whether compositional names must become mandatory for binding-grade rollups.
