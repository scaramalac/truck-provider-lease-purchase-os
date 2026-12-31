# Composite Execution Verification — Full Settlement Chain, Canon vs Independent Oracle
Lane: gino | Date: 2026-12-31 | Verification-grade landmark: execution-validated behavioral model of the complete settlement computation chain

## Result

**300-case hostile randomized battery — perfect agreement at every comparison dimension:**

- 226 both-ok cases: netSettlementCents, recoupmentCapCents, recoupmentTotalCents,
  deferralsCreated totals, AND the complete per-candidate waterfallProof digests
  (collected/deferred/skipped per line) — identical at every cent, every candidate, every case
- 74 both-threw cases: outcome-kind agreement — the oracle predicts exactly which inputs
  the canon refuses (tractor-payment fail-closed floor/negative throws)
- Zero outcome-kind mismatches, zero value mismatches

## Input-space hostility (deliberately constructed)

Floor-pressure-heavy distribution: gross $0-$20,000 skewed small, tractor payments up to
$3,000 against protected floors, multi-candidate cascades across all thirteen species,
protection-class variation (deferrable and nondeferrable classes both exercised), ancillary
canonical-sort exercise (1-4 charges per case), prior-deferral recoupment chains (1-3
deferrals), adjustment credits and debits. This is the input region where implementation
defects live: floor interactions, partial collections, skip-vs-defer discrimination,
cap-boundary recoupment, ordering sensitivity.

## Methodology — zero transcription risk

Canon extracted byte-verbatim (git show bac6b5831:lib/settlements.ts), transpiled with the
estate's own typescript compiler (node_modules tsc, zero regex surgery), executed in node
v24.15.0. The module is fully self-contained — zero imports — making faithful extraction
structurally guaranteed. The oracle was written entirely from byte-reading BEFORE any
execution comparison; no oracle behavior was fitted to observed canon output. The agreement
is therefore genuine independent reproduction, not convergence-by-editing.

## Textures discovered through execution (byte-invisible or byte-ambiguous)

1. **Fail-closed basis validation is deeper than the byte-read suggested**: nonzero fuel,
   insurance, IFTA, supplemental-insurance, reserve, and authorized-deduction amounts each
   require documented contractual basis strings — absence throws before any arithmetic.
   The first battery run failed 300/300 on exactly this validation. Doctrine texture:
   undocumented money movement is refused at the computation boundary, not merely warned.
2. **Canon carries an internal reconciliation invariant** (:346): netSettlement computed by
   line-summation must equal expectedNet computed by cascade simulation, or the function
   throws — the implementation self-verifies two independent arithmetic paths on every
   execution. The triangular texture exists inside canon itself; my oracle adds the third,
   external leg.
3. **The roundingRule output field** is machine-readable self-narration of the rounding
   doctrine — including proration rounding down in the contractor's favor and the
   exact-by-scale conversion doctrine. The implementation exports its own verification
   specification; fixtures can bind against it.

## Coverage honesty — what remains unverified at execution grade

- Temporal proration primitives (weekProratedCents, monthProratedCents — exported, not yet
  crosswalked or battery-tested). Registered as the next execution target.
- Negative-input behavior: validation rejects negative cent inputs at the boundary, so the
  sign-aware tie regime remains latent-conditional as registered — the oracle preserves the
  semantics but execution cannot reach them through this entry point.
- Posting machinery (lib/actions/settlements.ts) carries DB dependencies — not executable
  in this extraction pattern; verification there remains byte-grade plus the wave-2B
  extraction verdicts already filed.
- The oracle models documented inputs only; schema-admitted-but-unusual shapes (huge ancillary
  sets, duplicate deferral identities rejected by validation) untested in this battery.

## Mission consequence

The oracle is now an execution-validated complete behavioral model. Differential regression
surveillance upgrades again: any future settlement-chain change in either canon line can be
behaviorally characterized in minutes — extract, transpile, run the battery, diff against
the oracle's predictions. Byte-pins detect change; the battery characterizes it. And when
QA's harness lands, G1H extraction has a third leg proven faithful at 300/300 hostile cases.
