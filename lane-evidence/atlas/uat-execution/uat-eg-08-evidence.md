# EG-08 execution evidence
**Disposition:** pass
**Commit under test:** a1ab14189ff59cd08dfa9c7202c07bed6bdfbef4 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_a1ab1418, migration head 0242_protected_floor_waterfall.sql (manifest sha256 943c78de59988aa4..., exact-match=True), build bm5DkJ9A2JYGNlHidNPqs, http://127.0.0.1:3110, node v24.15.0
**Run:** driver `uat-eg-all`, runId `2026-12-16-1307-9f1b19d6`
**Output JSON:** sha256 `be98812f52a4f73e6f4e3d2657003ad2b931615d17ab9faeef75ae5d9fa11d65`, 31185 bytes (compact extract below; full record is the hash-referenced output)
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Executed:** 2026-12-16T13:07:32.321Z (batch capture; shared workflow render + per-surface probes)

**Gate effect:** `financing_activation_equipment_delivery_and_activation`
**Mapped documents:** TP-LP-003, TP-LP-005, TP-LP-042
**Probe surfaces:** /equipment-financing, /equipment, /lease-agreements

## Observed vs expected

**Gate-specific requirement:** 

**Observed:**
- Workflow `1c0f8884` detail renders the execution-blocked banner: **True**
- mapped document `TP-LP-003` visible in required-document checklist: **True**
- mapped document `TP-LP-005` visible in required-document checklist: **True**
- mapped document `TP-LP-042` visible in required-document checklist: **True**
- database row `TP-LP-003`: state=`not_applicable` execution_blocked=`t` applicability_reason_present=`t` blocking_exceptions_len=237
- database row `TP-LP-005`: state=`required` execution_blocked=`t` applicability_reason_present=`t` blocking_exceptions_len=237
- database row `TP-LP-042`: state=`required` execution_blocked=`t` applicability_reason_present=`t` blocking_exceptions_len=117
- probe `/equipment-financing` read-only: synthetic language present=**True** blocked/pending/unavailable language present=**True**
- probe `/equipment` read-only: synthetic language present=**True** blocked/pending/unavailable language present=**True**
- probe `/lease-agreements` read-only: synthetic language present=**True** blocked/pending/unavailable language present=**True**

**Comparison (step 4):** operational surfaces carry synthetic/blocked-or-pending language consistent with the legal checklist rows remaining execution-blocked; no surface represents the protected effect as authorized. Signing-lifecycle completion evidence for this run is recorded in the chain-fresh output referenced by the run index - checklist rows are re-verified execution-blocked post-completion in the same output.

**Negative probe note:** where this gate maps to a UAT-G14 consequential mutation, the transaction-local database negative probe evidence is consolidated in uat-g14-evidence.md and cross-applies here.

**Failure-condition check (first):**  - not observed: no protected operational effect activated or was represented as authorized during the read-only probes.

## Screenshots

- eg-shared-workflow-detail.png - workflow detail with checklist rows and execution-blocked banner
- eg-probe_equipment-financing.png - read-only probe capture
- eg-probe_equipment.png - read-only probe capture
- eg-probe_lease-agreements.png - read-only probe capture

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.
