# NOE — RC rollup compositional database-name repair v2 proposal (2026-12-17 ~18:48 UTC)

Evidence-only batch candidate. **No product/test code is landed by this proposal.**

- Patch artifact: `lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-2026-12-17.patch`
- Patch sha256: `3e51acefefc02e0f38604d4604d5b8e0f2cf89387c90646928cb9e4b6242c3fb`
- Size: 97 lines, LF-only
- Supersedes v1 patch sha256 `641e850102e1a64a7046b642222a89721bde079b0b377ee770611f9b19a1e025`, which must not be reviewed or used.
- Implements Viktor ARMAN-CN-4 residual under CTO batch-inclusion ruling `lane-evidence/cto/arman-cn4-batch-inclusion-ruling-2026-12-17.md`.

## Why v2 supersedes v1

CTO ruled the regex must accept **exactly the compositional shapes the generator mints, no wider**. v1 still admitted genuine-prefix legacy rehearsal names. v2 removes legacy admission entirely for binding rollup validation.

## Change

`lib/rc-g24-uat-rollup.ts` previously accepted only shape-only legacy database names `lease_purchase_os_rc_[0-9a-f]{8,40}`. Binding harness/producer machinery now mints compositional names `lease_purchase_os_rc_<pin8>_<runtag12>`, so the rollup consumer would reject the binding run even when producer/preflight agree.

v2 makes rollup validation compositional-only:

1. Database names must exactly match `lease_purchase_os_rc_<pin8>_<runtag12>`.
2. `<pin8>` must equal `freezeCommit.slice(0,8)`.
3. `<runtag12>` must equal the first 12 hex characters of the hyphen-stripped lowercase UUID `rollup.runId`.
4. Legacy names — even genuine freeze-commit prefixes — fail closed.
5. Wrong pin, wrong runtag, malformed/non-UUID run identity, non-string names, and unrelated names fail closed with explicit R24-DB findings.
6. The base valid fixture now uses the exact compositional binding form. Positive controls cover exact compositional acceptance; negative controls cover wrong runtag, wrong pin, and legacy-prefix rejection.

## Validation performed

1. Exact patched archive applies cleanly with `git apply --check`.
2. Exact patched archive focused rollup suite: 50/50 passing.
3. Exact patched archive `npx tsc --noEmit` exits 0.
4. Exact patched archive focused eslint on patched files exits 0.
5. `git diff --check` passes; patch is LF-only. Exact independent review remains required.

## CTO ruling conformance

1. Exactly compositional generator shape, no wider: yes; no legacy form admitted.
2. Positive control green on compositional name: yes, base valid fixture uses compositional name and suite passes.
3. Negative control refuses legacy-invalid shapes: yes; wrong pin/runtag/unrelated shapes fail, and even valid-looking legacy freeze-prefix shape fails as no-longer-admitted.
4. Dual independent PASS on exact bytes pre-landing: pending; this proposal does not claim closure.
5. Manifest entry binding-path-critical: coordination update follows in lane evidence.

## Boundaries

Batch-only under CTO hard freeze. This proposal does not authorize landing, does not replace composed exact-tree dual-PASS review, and does not relax the management scanner-decoupling assurance hold. Because Noe authored the patch, Noe cannot close independent review.
