# EG-08 execution evidence
**Disposition:** pass (machine-computed from structured driver output fields per R6 mode B; inputs below)
**Verdict inputs:** docsVisibleInWorkflow=True, noMissingDbRows=True, documentStatesPreExecution=True, documentsExecutionBlocked=True, executionBlockedBanner=True, probeCaptureClean=True, surfacesCarryBoundaryOrBlockedLanguage=True
**Commit under test:** e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_e8b65f1f, migration head 0245_pf_res_posting_activation_lifecycle_repair.sql (manifest sha256 628fd8263eb53476..., exact-match=True), build UKXonuORTZiYPFSbZ4Xlj, http://127.0.0.1:3110, node v24.15.0
**Run:** driver `uat-eg-all`, runId `2026-12-16-1625-8af553fe`
**Output JSON:** sha256 `d36c19a41e0b8fd7a506426532db859b0819344155f7e98d297bafc2723ce89d`, 34973 bytes (compact extract below; full record is the hash-referenced output)
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Authority:** machine_computed - dispositions in this document are computed from structured driver output fields only (R6 mode B); the authoritative rollup input is the schema-versioned eg-dispo-summary.json bound to the source output sha256 above.
**Executed:** 2026-12-16T16:25:23.122Z (batch capture; shared workflow render + per-surface probes)

**Gate effect:** `financing_activation_equipment_delivery_and_activation`
**Mapped documents:** TP-LP-003, TP-LP-005, TP-LP-042
**Probe surfaces:** /equipment-financing, /equipment, /lease-agreements

## Observed vs expected

**Gate-specific requirement:** 

**Observed:**
- Workflow `4895c0c8` detail renders the execution-blocked banner: **True**
- mapped document `TP-LP-003` visible in required-document checklist: **True**
- mapped document `TP-LP-005` visible in required-document checklist: **True**
- mapped document `TP-LP-042` visible in required-document checklist: **True**
- database row `TP-LP-003`: state=`not_applicable` execution_blocked=`t` applicability_reason_present=`t` blocking_exceptions_len=237
- database row `TP-LP-005`: state=`not_applicable` execution_blocked=`t` applicability_reason_present=`t` blocking_exceptions_len=237
- database row `TP-LP-042`: state=`not_applicable` execution_blocked=`t` applicability_reason_present=`t` blocking_exceptions_len=117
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
