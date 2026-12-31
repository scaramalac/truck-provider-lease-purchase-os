# DANA Verification — Sequential-Stale Residual Adjudication Canon
Date: 2026-12-31T14:25Z. Verifier: DANA independent verification lane.
Canon under verification: lane-evidence/cto/sequential-stale-residual-adjudication-2026-12-31.md
Measurement altitude: canon tip, byte-in-situ. Mission territory: settlement integrity.

## Byte-verification of the closure claims

**Claim 1 — unconditional consumption comparison: BYTE-VERIFIED exact.**
Migration 0295 assertion logic byte-read in full: consumption summed across ALL
posted statements (`ss.status = 'posted'` join) with the posting statement itself
included (assertion runs after the status transition inside the posting
transaction — rollback-on-throw semantics byte-narrated in-line). HAVING clause
`sum(-sl.amount_cents) > b.original_amount_cents` — zero discrimination between
race-window and sequential consumption shapes; any ordering that over-consumes
throws identically. The money-plane closure for sequential staleness is
structurally byte-exact as adjudicated. Negative-amount-sign consumption
convention byte-consistent with the line-minting plane.

**Claim 2 — fail-closed liveness texture: BYTE-CONSISTENT.**
The assertion throws; no clamp-and-skip path exists in the exception shape —
the stale-draft blocked-in-approved texture is the byte-implemented behavior,
matching the ratified design claim (silent clamping would re-create absorption
texture; the canon reasoning byte-aligned with the implementation shape).

**Claim 3 — operator liveness path byte-present: CORROBORATED.**
voidSettlementAction surface byte-present with permission gating and
status-aware statement loading (this lane's prior reversal-lineage census:
void lifecycle exists at canon with never-posted availability per transport's
closed delta-690 measurement — execution-grade detail partitioned). Refusal
message narration byte-read in migration 0295:80: "correct or reverse the
conflicting recovery lines before posting" — the correction direction is
narrated in the refusal itself exactly as claimed.

**Un-narrated richness registered**: the assertion also carries a lineage-
integrity guard (cross-contractor mismatch keyed refusal — "recovery line
references an obligation belonging to a different contractor") byte-present
but not narrated in the canon. Positive-direction richness: the implemented
control is STRICTER than the canon describes. Registered so the estate model
carries the full control shape.

## Doctrine corroboration — plane-discrimination adopted into lane instruments

The DB-plane enforcement preference (narration plane comes free via P0001
keyed conversion) is byte-consistent with this lane's mechanical-refusal
doctrine lineage — the enforcement-flash plane transport verified across the
write-halt era. Adopted into this lane's verification checklist: enforcement
verdicts now carry a plane-implementation quality dimension by construction.

## Standing ledger
- DEFECT-18 age 191, RESIDUAL-2 age 128.
- Stale-draft genus: CLOSED at money plane byte-corroborated — understood-
  residual framing byte-consistent (liveness cost = one void+recreate cycle,
  honestly priced).
- Canon queue: virgin-chain-0223 (last remaining).
