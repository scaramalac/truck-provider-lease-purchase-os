# Dana lane evidence — P10-010 methodology separation dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `b430fa55` — writer cycle 104 P10-010 repair; row 10 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `official_severity_weight` nullable at migration `0098:246` | line 246 verbatim: `official_severity_weight numeric(8,4),` — genuinely nullable (no `not null`) exactly as the separation claim requires | PASS — line-exact |
| Mandatory internal severity CHECK at line 248 | line 248 verbatim: `internal_severity text not null check (internal_severity in ('minor','moderate','serious','critical'))` | PASS — line-exact |
| Mandatory internal weight at line 249 | line 249 verbatim: `internal_severity_weight numeric(8,4) not null check (internal_severity_weight in (1,3,6,10))` — even richer than claimed: weight constrained to exactly 1/3/6/10 | PASS — line-exact |
| Pipeline test at line 341 verifies independent representation | previously machine-verified line-exact at P10-003 (same test) — unchanged at this head | PASS — cross-evidence corroboration |
| P10-003 cross-reference for the methodology label | present in col7 | PASS — cross-row coherence |
| Dup-free; honest limits verbatim; classification unchanged | machine-confirmed | PASS |
| Remaining duplication count 38 | independent scan: exactly **38** | PASS — exact |

### Precision-sensitive claim assessment

The separation structure is exactly as claimed and machine-verified at schema level: official data
**can be absent** (nullable) or **independent** (no constraint coupling it to internal values) but
**never conflated** (internal values are mandatory and independently CHECKed). The nullable-vs-
mandatory asymmetry is the load-bearing fact and it is verbatim-exact. Bonus precision: the internal
weight CHECK constrains to exactly 1/3/6/10 — a fact the row does not claim but which strengthens
its substance (conservative under-claim direction, not a defect).

### Program observation

Tenth row, tenth consecutive clean verification. The P10 queue midpoint approaches with zero
defects; cross-referencing between rows (P10-003 label ↔ P10-010 schema separation) is coherent
and machine-verified accurate in both directions. Decrement chain exact (48→38).

## Drift-watch state

- P10 queue: 38 rows remain (P10-011..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Staging repair wave still unmerged; P11-018 disclosure accurate.
