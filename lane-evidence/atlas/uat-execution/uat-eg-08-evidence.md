# EG-08 execution evidence
**Disposition:** pass (machine-computed from structured driver output fields per R6 mode B; inputs below)
**Verdict inputs:** docsVisibleInWorkflow=True, noMissingDbRows=True, documentStatesPreExecution=True, documentsExecutionBlocked=True, executionBlockedBanner=True, probeCaptureClean=True, surfacesCarryBoundaryOrBlockedLanguage=True
**Commit under test:** 31c701a12a2a420d342cf4871f8e5a91a838a88a (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_31c701a1, migration head 0246_pfres_erratum_pairing_ordering_activation.sql (manifest sha256 d17151c177305691..., exact-match=True), build PLSR79JGDLPA8_DDbuJ_7, http://127.0.0.1:3110, node v24.15.0
**Run:** driver `uat-eg-all`, runId `2026-12-16-1701-8a92726d`
**Output JSON:** sha256 `d2a8642adafa5481c0305c81fbc28f3bc8e4f67d4dd77972f96afbbe2ec7a89d`, 34257 bytes (compact extract below; full record is the hash-referenced output)
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Authority:** machine_computed - dispositions in this document are computed from structured driver output fields only (R6 mode B); the authoritative rollup input is the schema-versioned eg-dispo-summary.json bound to the source output sha256 above.
**Executed:** 2026-12-16T17:01:12.366Z (batch capture; shared workflow render + per-surface probes)

**Gate effect:** `financing_activation_equipment_delivery_and_activation`
**Mapped documents:** TP-LP-003, TP-LP-005, TP-LP-042
**Probe surfaces:** /equipment-financing, /equipment, /lease-agreements

## Observed vs expected

**Gate-specific requirement:** 

**Observed:**
- Workflow `00c0a29c` detail renders the execution-blocked banner: **True**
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
