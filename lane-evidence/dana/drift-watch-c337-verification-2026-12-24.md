# Dana lane evidence — drift-watch sweep cycle 337 verification (truth-latency byte-verification)

Date: 2026-12-24 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `ebefa13d5` — drift-watch sweep cycle 337, zero repairs + truth-latency byte-verified

## Verdict: CORROBORATED — all staleness atoms independently byte-verified

Measurement: zero implementation-surface touches in range — machine-validated, enumeration empty.

### Byte-level staleness verification — independently replicated

Dana re-read the same surfaces independently:

1. **Inventory staleness CONFIRMED STANDING byte-exact**: row 5.4 reads
   "Not started | gino WS5" (line 73) and row 6.6 reads "Not started | metric WS6" (line 85) —
   verbatim as the writer claimed, while WS5/WS6 design artifacts and adversarial folds have been
   on-branch for ~50 cycles.
2. **Progress-doc staleness CONFIRMED STANDING** with one trivial imprecision: the doc's last
   commit is `4fdb97b99` dated **2026-12-23** (train-3 mainline-upgrade note), not 12-22 as the
   writer stated. One-day imprecision in a date reference, immaterial to substance — the entire
   adversarial-fold wave and repair series are indeed unrecorded in the owner-facing progress
   surface. Below threshold, noted for completeness.
3. **Register staleness CONFIRMED STANDING byte-exact**: E11 line 58 "docker-build verification
   in progress" and E13 line 60 "first CI run pending" — verbatim as filed.
4. c324 custody-register falsification standing — consistent with Dana's own c330 verification.

The writer's epistemic discipline here is correct: re-reading the targets byte-level rather than
asserting staleness from memory is exactly the verification posture the doctrine demands, and
"the gap is real, measured, and static in the wrong state" is an accurate characterization. This
is the writer's lane executing its own canon assignment correctly — positive texture registered.

### Latency arithmetic — wrong thirteenth consecutive execution

Correct at c337: 74/57/49/33/13 vs stated 57/54/46/30/13. Inherited figures wrong; c324 fresh
computation correct (13) for the sixth consecutive cycle. Already ledgered; continuation noted.

## Ledger

Open ledger steady: **16 defects** + 3 watch items.
