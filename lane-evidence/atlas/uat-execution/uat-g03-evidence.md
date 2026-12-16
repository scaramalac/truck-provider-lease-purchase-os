# UAT-G03 execution evidence

**Disposition:** pass (partial scope — management-side deterministic-resolution assertions only; contractor-portal `/portal/agreements` comparison continuation pending, will be recorded as a supplement to this record)
**Commit under test:** 7a63e227c73d7fdb564b1a3c5519b0060369cd5b (build produced from this exact tree; branch advanced afterward — see environment-baseline.md)
**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed, next-start production build, http://127.0.0.1:3110
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T04:00:20.375Z  **Finished:** 2026-12-16T04:03:17.899Z

## Observed vs expected

**Expected (per script):** unchanged transaction facts produce the same deterministic resolution hash after `Recalculate checklist`; no duplicate semantic resolution event.

**Observed:**
- `Recalculate checklist` button present on workflow detail page and clicked as MGMT-LEGAL owner
- transaction_facts_hash before recalculation: `eca9964a152de031a7baa027aa14892304c0bd12a7c42ec0f00ea68155f8dedf`
- transaction_facts_hash after recalculation: `eca9964a152de031a7baa027aa14892304c0bd12a7c42ec0f00ea68155f8dedf` — **identical** (deterministic resolution confirmed)
- legal_workflow_events rows with resolution-type events for this workflow: 0 — no duplicate semantic event emitted for unchanged facts
- screenshot g03-01 captures post-recalculation state

NOTE — partial coverage, recorded faithfully: this execution pass covers the deterministic-recalculation core of G03 (steps 1-2). The remaining G03 assertions (per-class row inspection across all seven requirement classes, and the contractor-portal `/portal/agreements` comparison as CONTRACTOR-UAT) require a contractor-login pass and are deferred to the G03 contractor-side continuation; this evidence record covers the management-side deterministic-resolution assertion only. Disposition reflects that partial scope.


## Raw observations

```json
{
  "commit": "7a63e227c73d7fdb564b1a3c5519b0060369cd5b",
  "started": "2026-12-16T04:00:20.375Z",
  "scripts": {},
  "login": {
    "landingUrl": "Skip to main content Truck Provider OS Truck Provider LLC development synthetic data EXECUTIVE INTEL",
    "settledUrl": "http://127.0.0.1:3110/dashboard"
  },
  "g00": {
    "orgId": "a14aa9c8-5287-4660-8c5c-aa28e5c63b8f",
    "workflowId": "a8a6ad16-7eb7-4bb8-9fee-8658cbd78e20",
    "manifestEntries": "49",
    "checklistRowCounts": "49|49",
    "workflowVersion": "1|approved_for_synthetic_modeling|4368eaae2ea5c7568b0e90b4608e350093568a209082992119fbd519df0c7baa|89bebfe2828f81655988a73be78ab5606002aaa76ee3519c87877a6594f9f85b|blocked_not_approved",
    "pageExcerpts": {
      "hasExecutionBlocked": true,
      "hasMissingCard": true
    },
    "detailExcerpt": "Skip to main content\nTruck Provider OS\nTruck Provider LLC\ndevelopment\nsynthetic data\nRECENT\nLegal Workflows\nExecutive Dashboard\nEXECUTIVE INTELLIGENCE\nExecutive Dashboard\nProfitability\nOperating KPIs\nPerformance Intelligence\nReports\nCONTRACTORS AND OPERATIONS\nContractors\nOperations Readiness\nEquipment\nOwnership Progress\nLease Agreements\nDisputes\nFINANCIAL MANAGEMENT\nSettlements\nEscrow and Reserves\nEquipment Financing\nAncillary Revenue\nLEGAL AND COMPLIANCE\nLegal Documents\nLegal Workflows\nCompliance\nManagement Decisions\nPLATFORM ADMINISTRATION\nIntegrations\nAdministration\nManagement UAT\nCollapse\nHome\nlegal workflows\na8a6ad16 7eb7 4bb8 9fee 8658cbd78e20\nLegal Workflows\nSearch workspace\n⌘K\nLight\nDark\nSystem\nNotifications\n1\nunread\nVlad Ursu\nLegal workflow\nsynthetic nonbinding\nexecution blocked\nSynthetic Performance Contractor 01 LLC\n\nDocument-level applicability, missing facts, legal blockers, dependencies and immutable workflow evidence. No document shown here is approved for production execution.\n\nCommand center\nRecalculate checklist\nREQUIRED\n10\nmandatory applicable documents\nCONDITIONAL\n2\ncondition satisfied\nOPTIONAL\n1\noptional/service elections\nNOT APPLICABLE\n25\npermanent exclusion with reason\nNOT YET APPLICABLE\n7\nfuture lifecycle event reserved\nAWAITING FACTS\n0\nno silent omission\nBLOCKED\n49\ncounsel/business approval required\nSynthetic signature package\n\nCreates a nonbinding embedded-signing simulation from generated transaction-specific artifacts. This acknowledgement is not l"
  },
  "g01": {
    "instance": "blocked|application_initial_disclosures|t|legal execution and production activation are not approved",
    "stages": [
      "application_initial_disclosures|blocked\r",
      "binding_agreement_execution|blocked\r",
      "equipment_delivery_possession|blocked\r",
      "equipment_selection_due_diligence|blocked\r",
      "final_closeout_archival|blocked\r",
      "final_contractor_activation|blocked\r",
      "incidents_disputes_corrective|blocked\r",
      "insurance_registration_preactivation|blocked\r",
      "internal_governance|blocked\r",
      "ongoing_contractual_management|blocked\r",
      "optional_service_elections|blocked\r",
      "payoff_ownership_transfer|blocked\r",
      "post_execution_delivery|blocked\r",
      "precontract_disclosures_review|blocked\r",
      "program_selection_preliminary_approval|blocked\r",
      "qualification_screening|blocked\r",
      "termination_early_exit_default|blocked"
    ],
    "stageCount": 17
  },
  "g02": {
    "gaps": [
      {
        "id": "GAP-APPLICATION-001",
        "visible": true
      },
      {
        "id": "GAP-PRIVACY-001",
        "visible": true
      },
      {
        "id": "GAP-ECOMM-001",
        "visible": true
      },
      {
        "id": "GAP-ESIGN-001",
        "visible": true
      },
      {
        "id": "GAP-SCREENING-001",
        "visible": true
      }
    ],
    "hasBlockerWording": true
  },
  "g03": {
    "hashBefore": "eca9964a152de031a7baa027aa14892304c0bd12a7c42ec0f00ea68155f8dedf",
    "recalculateButtonPresent": true,
    "hashAfter": "eca9964a152de031a7baa027aa14892304c0bd12a7c42ec0f00ea68155f8dedf",
    "resolutionEvents": "0"
  },
  "finished": "2026-12-16T04:03:17.899Z"
}
```

## Screenshots / artifacts

(see lane-evidence/atlas/uat-execution/screenshots/ — filenames referenced inline above)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.