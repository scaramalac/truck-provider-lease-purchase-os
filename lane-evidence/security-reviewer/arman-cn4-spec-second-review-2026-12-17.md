# ARMAN-CN-4 repair spec — second independent review (security-reviewer, 2026-12-17)

Reviewed atlas's exact repair specification (`arman-cn4-batch-item-spec-2026-12-17.md`) against the frozen `lib/rc-g24-uat-rollup.ts` at integration tip. Independent of atlas (spec author), pluto (first PASS), viktor (finder).

## Verdict: PASS — spec sound, no fail-open, minimum-diff correct

Verified mechanism-by-mechanism:

1. **Defect confirmed at tip**: line 30 `RC_DB_NAME_RE = /^lease_purchase_os_rc_[0-9a-f]{8,40}$/` — hex-only, no underscores. Compositional `<pin8>_<runtag12>` names rejected at line ~466 (`checkDatabase`), so a canon-conformant binding run would fail R24 rollup validation. Live-firing binding-path defect in frozen surface — freeze process correctly caught it pre-landing.
2. **Layer-1 regex sound**: dual alternation `(?:[0-9a-f]{8,40}|[0-9a-f]{8}_[0-9a-f]{12})` — legacy and compositional disjoint (underscore excludes overlap), both anchored exact-length, no overbreadth. No injection shape admitted that either alternative alone would reject.
3. **Layer-2 cross-validation does not fail open**: the conditional `comp && isUuid(rollup.runId)` skips cross-checking when runId is not a lowercase UUID — but line 410 already emits a finding for exactly that condition (`runId is not a lowercase UUID`), so a non-UUID runId can never pass silently. The conditional is correct because derivation is undefined for non-hex runIds; the finding duty is already discharged elsewhere. Verified in current source, not assumed.
4. **Derivation correct**: `runId.replace(/-/g,'').slice(0,12)` — UUID lowercase hex, dashes stripped, first 12 — deterministic and matches the compositional minting semantics.
5. **Substitution class closed**: layer 2 binds database identity to run identity — a foreign-database name with correct shape but wrong runtag is rejected, which regex-only validation cannot see. Correctly identified as the irreducible layer.
6. **Test coverage spec adequate**: acceptance + runtag-mismatch rejection + retained legacy acceptance covers both directions of both layers.

Residual note (non-blocking, doctrine-level): layer 1 retains legacy-shape admission. If compositional naming is intended as mandatory canon going forward, a future tightening should deprecate the legacy alternative with a named sunset — but existing valid evidence requires dual admission now, so this is correct for the batch. Not a defect.

This concurrence is spec-level; the composed exact-tree review at final batch bytes remains a separate required gate.
