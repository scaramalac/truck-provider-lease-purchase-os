# Dana lane evidence — REQ-069 final financial reconciliation repair verification (writer cycle 214)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `7f8b515a` — REQ queue row 69 of 71 — FINANCIAL-CONTROLS MISSION CAPSTONE

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| fr:9 exact permit charge/cost/contribution/markup/margin regression | verbatim | PASS |
| fr:19 disabled services zero contribution, legacy duplicate prevention preserved | verbatim | PASS |
| fr:32 pass-throughs excluded from commercial profit, unapproved opportunity separated | verbatim | PASS |
| fr:52 **every program profit bridge reconciled exactly** after ancillary/dormant-Indiana/escrow-interest/entity expenses | verbatim — the all-four-programs reconciliation atom, cent-exact bridge equality | PASS — capstone atom |
| fr:78 fleet totals reconcile without attributing equipment-owner earnings to Truck Provider | verbatim — related-party separation exacted arithmetically, not merely documented | PASS — entity-allocation integrity |
| fr:90 one-time vs recurring separation — Equipment Group profit never in carrier margin | verbatim — the recurring/one-time confusion vector closed | PASS |
| composition with REQ-064/065/066 and REQ-044/045 chains | all cross-references consistent with Dana's prior verifications | PASS — citation graph |

### Mission significance — financial-controls capstone

This is the row where the financial-controls mission converges: the reconciliation atoms close every
financial-error family verified across the program — markup/margin confusion (REQ-045), principal/profit
confusion (REQ-064), one-time/recurring confusion (fr:90), entity-attribution confusion (fr:78),
pass-through/profit confusion (fr:32). The financial truth of the system is machine-verified as
cent-exact bridge equality across all four programs with correct entity attribution.

## Drift-watch state

- REQ queue: rows 70-71 remain (final two).
- Open: REQ-E2ECOUNT-R1, REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (9 total).
