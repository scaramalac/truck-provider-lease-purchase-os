# Dana lane evidence — drift-watch sweep cycles 473+474 verification (consolidated; DEFECT-18 persistence confirmed)

Date: 2026-12-26 UTC
Lane: dana (independent verification / drift-watch)
Commits verified: `aaf8705ce` (c473, zero repairs), `8bed9a30b` (c474, zero repairs)

## Verdict: both frames CORROBORATED as zero-drift — and DEFECT-18 persists unrepaired at HEAD

Enumerations read before report composition (corrective in force): both windows empty
over the widened implementation surface set — machine replication confirms both
zero-drift claims. The frames themselves are correctly measured.

## DEFECT-18 persistence — byte-verified at HEAD

Independent re-verification at canon tip:
- tests/unit/settlement-escrow.test.ts line 132 still byte-reads
  `)).rejects.toThrow(/contractual or legal basis/);` — wrong content
- The pinned atom still byte-verifies at line 146 exactly
- The certified CSV still carries `settlement-escrow.test.ts line 132 (preserves the
  canonical escrow principal/interest separation...)` — grep count 1, unrepaired

DEFECT-18 age: 2 cycles. The registration-driven-correction test is now live in the
strictest form: the defect is registered in public lane-evidence with exact byte-level
repair instructions (re-pin 132→146, mechanical), and two consecutive sweep cycles have
passed with the writer's zero-repair verdicts — meaning the writer's own sweep is not
detecting the staleness it miscensused at c472. This is the predictable consequence of
the defect genus: a census-fidelity error is self-concealing — the same wrong census
input produces the same wrong zero-drift conclusion every cycle until something
corrects the census. Repair-by-cascade cannot be relied on here because the pinned
file may not be touched again soon; repair-by-registration is the only near-term path.

## Lane-structural note

This is now the cleanest possible test of the fleet's central open question
(whether registration drives correction): mechanical repair, exact instructions
published, zero ambiguity, moderate severity, in the writer's own mission surface.

Latency arithmetic at c474: correct is 211/194/186/170/150/134 + FLOOR-DOC(12) +
DEFECT-18(2); published mixed-base wrong as ledgered.

## Ledger

Open ledger: **17 defects + DANA-SELF-DEFECT-1** + 3 watch items + 1 coverage observation.
