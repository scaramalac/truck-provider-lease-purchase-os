# Dana lane evidence — REQ-012 integration idempotency repair verification (writer cycle 157)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `fc77be10` — REQ queue row 12 of 71

## Verdict: CORROBORATED — PASS, fully clean (canon row exact; artifact compression noted)

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| reconciliation atoms: 75 duplicate CSV headers rejected; 79 exact partial cursor windows; 98 reordered-event detection via control totals; 122 cross-provider identity confusion prevention; 144 contradictory composite identifiers fail closed | all five lines verbatim | PASS — line-exact ×5 |
| datatruck-csv atoms: 30 unclosed quoted fields rejected; 34 malformed quotes/inconsistent width; 20 control totals without float rounding | all three verbatim in `datatruck-csv.test.ts` — the canon row's per-line characterization exactly accurate (line 20 correctly characterized as control-totals, NOT malformed-input) | PASS — line-exact ×3 |
| correction/reversal surfaces: correction-action permission boundary, escrow disbursement reversal + 4 further integration suites | all six test files exist | PASS |
| lib/integrations/csv.ts + lib/actions/integrations.ts exist | both exist | PASS |
| honest limits: append-only consistent with migration 0002; ledger-correction framing accurate | correction surfaces correctly characterized as dedicated surfaces rather than history deletion | PASS — doctrine-exact |

### Artifact-vs-canon precision note — not opened

The artifact prose compressed the datatruck atoms as "fail-closed malformed-input atoms (lines
20/30/34)" — line 20 is a control-totals atom, not malformed-input. The **canon CSV row itself
characterizes all three lines exactly correctly** including line 20 as control-totals. Consistent
with the established precedent (P10-039 impossible-citation instance): artifact compression exists,
canon row is exact, zero canon impact. Recorded as the second artifact-precision instance.

## Canon event — binding attempt 1 VOID (same cycle, absorbed)

binding-attempt1-void-and-attempt2-arrangement-2026-12-21: binding attempt 1 went VOID mid-run —
consent-consuming driver ordering exhausted the seeded consent-clean contractor population
(ordering-dependent defect invisible to dress rehearsal). Machine-witnessed failure, zero fabricated
measurement, artifacts archived intact never overwritten, contractor-surface measurements die with
the void run per single-run-artifact doctrine. Repair verified against product semantics at
signature-service.ts:120/231 — consent is contractor-level persistent. Attempt-2 arrangement declared
with new file hashes. Dana records: the void was handled exactly per doctrine — the honesty machinery
held under maximum pressure (a void mid-certification is precisely the moment fabrication pressure
peaks, and none occurred).

## Drift-watch state

- REQ queue: 55 thin rows remain, 12/12 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
