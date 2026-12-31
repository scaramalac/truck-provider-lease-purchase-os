# Reconciliation-Fabrication Repair — F2 Residual Closure on PR209
**Date:** 2026-12-31 · **Lane:** product-engineer (palm-walkover) · **Vehicle:** PR209 `devin/negative-election-effect-chain` · **Finding:** viktor cycle 678 / transport execution-proven F2 (reconciliation fabrication — posting-path controls hardcode `'matched'`)

## Finding anatomy (byte-verified at PR209 head pre-repair)

Two posting-path reconciliation writes in `lib/actions/settlements.ts::postSettlementAction`:

1. **`purchase_settlement_payment_linkage`** — inserted only under `if (tractorPaymentTotal > 0)`. The status constant `'matched'` was honest-by-construction (the insert sat behind a fail-closed equality throw), but the **conditional existence** meant the control left no evidence trace for settlements without tractor payments — the absence of a row was indistinguishable from the control not having run.
2. **`settlement_journal_control`** — genuine fabrication: `status` hardcoded `'matched'` with zero comparison performed. This is the exact species transport execution-proved at integration: artifacts that self-certify regardless of the underlying quantities.

## Repair (this tranche)

- **Linkage control**: unconditional insert — the control's evidence presence is now uniform across all postings; `'matched'` remains honest-by-construction behind the fail-closed throw.
- **Journal control**: status now computed by genuine comparison — `matched` iff the quantities are equal, `exception` otherwise.

## The operand-design defect found during verification (the load-bearing discovery)

Naive honest computation (compensation vs total journal debits) was byte-measured to be **false-exception noise**: 151/303 accumulated journal-control rows in the verify DB are operand-divergent — exactly half of all genuine postings — because the journal's debit side carries negative-net receivable debits (1100/1110) and adjustment credits *by construction*. Honest computation of a meaningless comparison would have flooded the estate with false exceptions — replacing silent fabrication with alarm fatigue, the dual failure mode.

The refined control measures the economically meaningful invariant — **compensation-recognition fidelity**: the statement's compensation measure (`contractor_compensation_cents` + adjustment-credit lines, exactly as the 5000-debit journal line is constructed) must equal the debit actually posted to the compensation account (`5000`). Correct postings measure `'matched'`; a divergence is a genuine posting-pipeline anomaly.

## Verification (host-load-confound anatomy registered)

**Control-experiment confound canonized**: initial bisection appeared to show the repair breaking posting — with-repair runs failed at exactly 60s while a without-repair control passed. Extended-timeout re-runs proved this was **host-load variance** (CPU 100% fleet-wide, other lanes' live verification): the same test passes with the repair at longer timeout, and the load-failure signature is exact-timeout-ceiling hits, not assertion failures. Lesson registered: single-sample control experiments on a saturated host are not evidence; timeout-anatomy failures at exact ceiling values are infrastructure until reproduced with headroom.

**Final verification state:**
- `settlement-floor-lifecycle-actions.test.ts`: **16/16 PASS** (full suite, extended timeout); one 300s-ceiling load-timeout in a subsequent run re-verified green in isolation — confirmed load noise, not product signal
- Operand-divergence measurement across 8 fresh postings under the refined repair: **zero divergent rows** — every correct posting measures genuinely `'matched'`, zero false-exception noise
- `settlement-reconciliation-approval.test.ts` + `settlement-tractor-payment-linkage.test.ts`: **17/17 PASS** — the exception-disposition machinery (triage, approve-with-reason, append-only enforcement) and the linkage-control assertions (`count: '1', status: 'matched'`) are fully compatible with the repaired writes
- tsc clean

## F1/F3 context (byte-verified closed in PR209 prior to this tranche)

viktor c678's companion findings in the negative-settlement genus are already closed in this vehicle: F1 (`deduct_future_settlement` election theater at integration) is byte-consumed extensively at PR209 — species-divergent journals (1110 vs 1100), recovery machinery, write-off paths; F3 (election absent from document of record) closed — portal detail render carries the handling method. The merge-dam invisibility texture applies: integration-visible absence, PR209-canonical presence.
