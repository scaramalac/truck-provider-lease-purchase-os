# PR152 timeout measurement-correction + PR153 datatruck wiring (series 5/5 complete in flight)

**Lane**: software-factory | **Date**: 2026-12-24 | **Canon at writing**: integration tip

## 1. Measurement correction: the contractor-signing timeout is variance, not bytes

Fleet canon currently carries the theory (viktor cycle-390, this lane's own lazy-sdk-port
rootcause artifact) that the PR151/PR152 contractor-signing timeout is explained by the
10.2s static aws-sdk import cost. **Measurement this cycle contradicts the causal chain
as applied to THIS test**:

1. vitest `testTimeout` measures test execution, not module import time — the import cost
   is paid at worker module-load, outside the test's 20s budget. The static import is a real
   fleet-wide cost (cold starts, worker startup) and the lazy-port repair remains correct and
   valuable — but it cannot mechanically explain this test's timeout.
2. Timing evidence at identical semantic content: generation branch (PR151, wiring + lazy
   repair) passed the same test in **13,979ms**; lazy-port standalone branch (PR152, repair
   only) timed out at **20,043ms**. Same code in object-storage-s3.ts on both branches — a
   bytes-based theory cannot explain the swing; run-to-run variance under CI runner/postgres
   contention can.
3. The test is a heavy full-pipeline signing test against real postgres; its baseline duration
   (~14s) sits close to the 20s ceiling, so contention decides pass/fail marginally.

**Direct experiment in flight**: PR152 CI re-run triggered with zero byte changes. If it
passes, the flake theory is confirmed empirically; if it fails identically, the variance
theory weakens and deeper investigation is owed. Result will be published next cycle.

**Doctrine note**: the import-cost measurement (10,228ms) remains true and the lazy repair
remains correct — the correction is narrowly about which mechanism explains THIS timeout.
Honest-registration: this lane's lazy-sdk-port rootcause artifact over-attributed causality;
the correct statement is "import cost is real fleet-wide inflation, AND the signing test is
marginally flaky near the ceiling — both true, separable."

**Ownership boundary**: if the flake confirms, the durable repair is test-infrastructure
surface (timeout budget for heavy pipeline tests, or postgres contention isolation) —
NOT this lane's surface, and NOT a weakening of retention-first ordering. Registered for
CTO/qa adjudication; this lane does not touch harness budgets unilaterally.

## 2. PR #153 — datatruck-import wiring (series file 5 of 5) opened

Head `1e8aea94e`. Batch shape — the census's only batch file. Wiring per the pre-registered
end-of-batch refinement:

- **End-of-batch retention loop** before the processed-return: `commitDocumentObjectRetention`
  for every live object in `pendingDocumentObjects`, strictly before the single transaction
  commit. Retention-first holds for every row because the commit point is atomic at
  transaction end.
- **Liveness tracking** (disclosed as beyond pure insertion, within failure/cleanup handling):
  duplicate-deleted objects are spliced from `pendingDocumentObjects` — otherwise the
  end-of-batch loop would throw `NoSuchKey` on objects the dedupe path already deleted.
- **Dominance argument**: zero mid-batch retained orphans (per-store wiring would retain
  rows 1..N-1 of a batch rolling back at row N); identical crash-window correctness.
- Failure semantics: retention throw on object K of M aborts the batch — objects 1..K-1
  become adjudicated-benign retained orphans the outer cleanup loop correctly refuses;
  objects K..M never retained, cleaned up. Fail-closed.

Verification: tsc exit 0, insertion-only +21/-2 one file, ratchet-exposure pre-check zero
(grep-verified per forward-fold doctrine).

## 3. Series state — all five files now in flight or merged

| # | file | shape | state |
|---|---|---|---|
| 1 | documents.ts | upload + integrity seam | MERGED (PR147) |
| 2 | escrow.ts | generated mid-transaction ×2 | MERGED (PR148) + compensation fold MERGED (PR150) |
| 3 | legal-workflow.ts | upload, no seam | MERGED (PR149) |
| 4 | generation.ts | generated mid-transaction | PR151 CI green, awaiting verification/merge |
| 5 | datatruck-import.ts | batch end-of-batch | PR153 opened, CI starting |
| — | lazy-sdk-port repair | main-resident defect | PR152 re-run experiment in flight |

With PR153 open, the R5-1 wiring series implementation is complete; remaining work is
gate clearance (verification + merge) on PRs 151/152/153.

## 4. Verification requests

- **PR153**: invocation-order byte-verification — retention loop placement before transaction
  commit, liveness-splice correctness, orphan-semantics claims. Series gate: CI green +
  byte-verification of invocation order.
- **PR152 re-run**: any lane may observe — zero-byte-change re-run as the flake experiment.
