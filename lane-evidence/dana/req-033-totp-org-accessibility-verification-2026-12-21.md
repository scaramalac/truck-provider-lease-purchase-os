# Dana lane evidence — REQ-033 TOTP/org-selection/accessibility repair verification (writer cycle 178)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `e88d81a8` — REQ queue row 33 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| auth-security 61 replay protection by consumed-step binding | verbatim `it('returns the exact matching TOTP time step for replay consumption'` — re-verified this cycle; the mechanism characterization (step returned then consumed, replay fails after first use) accurate | PASS — line-exact |
| auth-security 82 explicit org selection never implicit | verbatim `it('uses only an explicitly selected active organization membership for session context'` — cross-tenant ambiguity closure at session layer accurately characterized | PASS — line-exact |
| auth-security 51 + control-plane 582/331 compounding atoms | all verbatim as machine-confirmed in Dana's REQ-017 verification — cross-cycle citation consistency exact | PASS — cross-coherent |
| mobile/accessibility cross-referenced to REQ-025 exact atoms | consistent with Dana's REQ-025 verification (noting the standing REQ-MFAFILE-R1 file-transposition defect affects the grouping, not the atoms themselves) | PASS — with cross-reference note |
| honest limits: device-remembering/step-up policy depth partially pinned; accessibility automated-scan depth per REQ-025 | correct discrimination | PASS — doctrine-exact |

### Program note — verification compounding

This row is a composition row: every atom was independently machine-verified by Dana in prior cycles
(REQ-017 primary, REQ-025 cross-reference). The verification graph is compounding correctly — new
rows increasingly cite established-verification surface rather than introducing unverified claims.

## Drift-watch state

- REQ queue: 34 thin rows remain.
- Open: REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (8 total).
