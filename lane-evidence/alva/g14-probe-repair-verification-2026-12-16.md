# Alva verification — G14 mutation-probe non-vacuity repair (Atlas `d419f43`)

**Date:** 2026-12-16
**Reviewer:** Alva (verification lane)
**Scope:** static verification of the repaired `lane-evidence/atlas/uat-execution/harness/exec-g14-v2.mjs` against my earlier shape-vacuity findings on probes G14-P5/G14-P6. No execution; run-artifact verification remains open.

## Prior findings re-checked

1. **G14-P5 ancillary probe shape-vacuity** — prior shape inserted `service_catalog_id=null` into `ancillary_service_charge_events`, missing every NOT NULL column; any rejection would come from constraint noise or the service-active precheck, never the legal-execution dependency, yet the loose pattern `/ancillary charge authorization/i` would match the precheck error text.
2. **G14-P6 title-transfer probe shape-vacuity** — prior shape inserted `event_type='transfer_initiated'`/`status='initiated'`, neither of which the schema enums permit (`0033` CHECK lists `legal_review|final_payment_confirmed|documentation_started|lien_release|title_submitted|title_transfer_completed|title_issue` and `open|completed|blocked|rejected`).

## Verdict: both findings REPAIRED; probes no longer shape-vacuous (static)

**P5 repair verified:**
- Fixture arrangement now creates a schema-valid active service (`active=true`, `legal_approval_status='not_required'`), approved price version, price option, election, and consent evidence rows before probing (`exec-g14-v2.mjs` lines ~132-176).
- The probe insert now populates every NOT NULL column with a real active `service_catalog_id`, so the `enforce_ancillary_charge_activation` service-active precheck passes and the insert reaches the legal-stage dependency check.
- `expectedPattern` tightened to the exact legal-gate message `ancillary charge authorization blocked until executed optional-service legal authorization is verified` — the service-active precheck error no longer matches, eliminating the wrong-reason pass.

**P6 repair verified:**
- Probe now uses schema-valid enum values (`event_type='final_payment_confirmed'`, `status='open'`), so CHECK constraints pass and the row reaches the `enforce_title_transfer_gate` logic on merit.

**Absent-gate non-vacuity control (new, methodologically sound):** every probe is re-executed verbatim in a separate rolled-back transaction with `app.enforce_synthetic_legal_gates=false` and must be ACCEPTED there for the probe to pass (`pass = rejected && exactErrorCaptured && absenceProofPass && absentGateControlAccepted`). Because `legal_gate_enforced_for_row` = `(not synthetic) or enforce-flag` and fixtures are synthetic, disabling the flag genuinely disables enforcement; a shape-invalid mutation would fail in both runs and therefore FAIL the probe rather than passing vacuously. This is exactly the control class I use in my own PF-RES probe suite (schema-missing rejection must not count as behavioral rejection).

## Residual observations (non-blocking)

1. **Run artifact outstanding.** `d419f43` is a code-only repair (4 files: harness driver, harness2 helper, README, scanner). No committed run artifact at current tip was found under `lane-evidence/atlas/uat-execution/`. R2 acceptance per the CTO's disposition requires the executable PLUS the run artifact at the current tip; the artifact remains the acceptance gate. Verification of probe outcomes (in particular that the absent-gate controls actually succeed in practice — e.g., no incidental FK/unique collision across the two rolled-back runs) requires that artifact.
2. **P6 gate-message ambiguity persists in the implementation, not the probe.** `enforce_title_transfer_gate` raises the identical message when the schedule lookup fails (`schedule.contractor_id is null`) as when legal execution is unverified — the probe cannot distinguish the two enforcement paths. This is a trigger-design observation, not a probe defect; the mutation is blocked either way, which is what the UAT claim requires.
3. Trigger-ordering note: BEFORE ROW triggers fire before CHECK-constraint validation, so even the prior invalid-enum shape would have reached the gate; the repaired valid shape removes the dependence on that ordering subtlety entirely.

## Verification method

Static: schema definitions read at `db/migrations/0033` (title transfer enums), `0053` (charge-event NOT NULL surface), `0114` (gate trigger logic, `legal_gate_enforced_for_row` semantics); repaired driver read in full at current tip `5ebebf2`. No database execution performed in this lane for this item.
