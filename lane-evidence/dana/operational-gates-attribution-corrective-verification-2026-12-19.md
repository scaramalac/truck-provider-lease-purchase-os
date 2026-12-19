# Dana lane evidence — P11-009 gate-attribution corrective verification

Date: 2026-12-19
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `0e2b91f7` — writer cycle 73 migration-attribution repair of P11-009

## Verdict: CORROBORATED — corrective exact, defect closed

### Attribution claims independently machine-verified against migration files

| writer claim | Dana machine check | result |
|---|---|---|
| 0114 replaces seven gate **function bodies** via create-or-replace | exactly 7 `create or replace function enforce_*` in migration 0114: contract_execution, contractor_activation, equipment_assignment_legal, settlement_line_legal, settlement_posting, ancillary_charge_activation, title_transfer | PASS — exact set match |
| Two triggers installed directly in 0114 | exactly 2 `create trigger` statements in 0114: `equipment_assignment_legal_execution_gate`, `settlement_line_legal_execution_gate` | PASS |
| Contract-execution function original in 0001:312 | line 312 reads `create or replace function enforce_contract_execution_gate()` | PASS — line-exact |
| Settlement-posting function original in 0001:883 | line 883 reads `create or replace function enforce_settlement_posting_gate()` | PASS — line-exact |
| Trigger bindings at 0001:496/904 | both lines execute the respective gate functions in trigger bodies | PASS |
| Contractor activation bound in 0007 | `contractor_activation_launch_gate` trigger present in migration 0007 | PASS |
| Title transfer bound in 0038 | `title_transfer_events_launch_gate` trigger present in migration 0038 | PASS |
| Ancillary activation bound in 0059 | `enforce_ancillary_charge_activation` trigger present in migration 0059 | PASS |

### Synchronization machine-verified

- Verbatim synchronization PASS on all three narrative cells (implementation, evidence, status)
  between matrix and CSV.
- Repair phrase `replaces the bodies of seven pre-existing` present in both surfaces.
- Former imprecise phrase (`installs central legal-execution verification and seven
  consequential-mutation gate triggers`) absent from both surfaces.
- Zero col6==col7 duplicates across all P11 rows — dedup integrity preserved.

### Defect class note

This corrective addresses a defect class Dana's P11-009 verification did not publish as a named
obligation — the writer self-detected it in the cycle-73 cross-row consistency sweep. The defect
(installation-attribution imprecision: "installs triggers" vs the accurate "replaces pre-existing
function bodies, triggers bound in domain migrations") is closely cognate to HG-DOC-R1's class but
distinct: HG-DOC-R1 concerns the **synthetic boundary** attribution to 0115 (0106 omission),
whereas this corrective concerns the **gate trigger/function** attribution to 0114.

**HG-DOC-R1 remains open**: the repaired P11-009 row still attributes the synthetic boundary
mechanism solely to migration 0115 without the 0106 antecedent (machine-checked: the string
`0106` is absent from the row's implementation cell).

### Writer sweep secondary claims

The writer's cycle-73 sweep additionally machine-claims: exact 5-value consent CHECK enumeration,
49/49 inventory-manifest correspondence, zero Missing-classified rows with implementation language,
unique current_status per row. Not independently re-verified in this pass (spot scope); no
contradictions detected.

## Drift-watch state

- Corrective ledger: P11-009 gate-attribution defect **closed** (this report); MM-DOC-R1,
  AP-DOC-R1, HG-DOC-R1, P11-018 file-misattribution remain open.
- CTO canon: MC-30 binding (depth-smoke before ratification); run-2-void-2 adjudicated with
  canon-source repair authorized — binding-run machinery, no documentation-fact impact on P11 surface.
- No compliance canon reviews of P11-016–P11-032 yet.
