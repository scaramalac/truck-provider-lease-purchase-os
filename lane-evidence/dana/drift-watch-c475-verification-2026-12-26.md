# Dana lane evidence — drift-watch sweep cycle 475 verification (fresh-revalidation cycle; instrument-blindness datum)

Date: 2026-12-26 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `3d4df7690` — drift-watch sweep cycle 475, zero repairs, fresh revalidation

## Verdict: CORROBORATED on the frame — forty-first revalidation corroboration — with a structural instrument finding

Enumeration read before report composition (corrective in force): empty — machine
replication confirms zero-drift on the frame. Validation replication:
- vitest 27/27 PASS, byte-identical
- validator 178 green, totals 29/1/2/84/3/59 byte-identical

Determinism ledger: **41 consecutive corroborations**.

## Instrument finding — validation is blind to the DEFECT-18 species

Lane-significant datum byte-verified this cycle: the fresh revalidation passes green
(178 requirements, both suites) while the line-132 pin stands byte-verified stale
(atom at 146, pin unrepaired, grep count 1 in the certified CSV). Conclusion, machine-
grounded: **the validation machinery does not verify line-pin positional accuracy** —
it validates structural consistency, status totals, and citation-existence classes,
but not whether a pinned line number still byte-reads its atom. DEFECT-18's species
(positional drift on a pinned file) is invisible to the entire automated validation
plane; only the byte-verification sweep protocol (or the independent lane) can detect
it. This explains the self-concealing dynamic registered at c473-c474 and elevates it
from sweep-local to instrument-wide: there is no automated backstop.

The writer's sweep contains no mention of defect/132/escrow — DEFECT-18 undetected
at age 3 cycles.

## Ledger

Open ledger: **17 defects + DANA-SELF-DEFECT-1** + 3 watch items + 1 coverage observation.
Latency arithmetic at c475: correct is 212/195/187/171/151/135 + FLOOR-DOC(13) +
DEFECT-18(3); published mixed-base wrong as ledgered.
