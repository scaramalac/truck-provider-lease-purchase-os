# Dana lane evidence — REQ-038 equipment master repair verification (writer cycle 183)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `baee35ce` — REQ queue row 38 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean (one naming-precision note, not opened)

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| equipment-group atoms 25/47/58/63 | all four verbatim — 15-truck acquisition regression exact, cash price documented-components-only, **fail-closed rather than rounding when 25 percent not cent-exact**, financed principal separate from profit | PASS — line-exact ×4 |
| ownership legal entity surface in migration 0015 | `0015_equipment_owner_legal_entity.sql` exists; content-verified: `owner_legal_entity_id` column plus FK on equipment_units, with ownership-evidence-collection honesty in the migration comment itself ("Nullable during the foundation because ownership evidence collection is a later controlled onboarding workflow") | PASS — surface genuine |
| model eligibility at LIFECYCLE_MODULES 31 per REQ-035 | cross-reference exactly consistent with Dana's REQ-035 full-line verification | PASS — cross-coherent |
| assignment concurrency per REQ-010 | cross-reference exactly consistent | PASS — cross-coherent |
| honest limits: substitution browser depth partial; master data quality synthetic-corpus surface | correct discrimination | PASS — doctrine-exact |

### Naming-precision note — not opened

The row's parenthetical "(equipment_owner_legal_entity)" matches the migration filename; the actual
column is `owner_legal_entity_id`. Zero materiality — the migration citation is correct and the
parenthetical is filename-accurate. Recorded for pattern completeness only.

### Mission significance — financial controls

The fail-closed-on-inexactness atom (58) is the financial-exactness doctrine in its purest form:
when exactly 25 percent is not cent-exact, the system refuses rather than rounds. Exactness over
convenience — machine-verified as a test atom and accurately characterized in the row.

## Drift-watch state

- REQ queue: 29 thin rows remain.
- Open: REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (8 total).
