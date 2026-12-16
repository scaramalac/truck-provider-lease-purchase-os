# UAT-G01 execution evidence

**Disposition:** pass
**Commit under test:** a1ab14189ff59cd08dfa9c7202c07bed6bdfbef4 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_a1ab1418, migration head 0242_protected_floor_waterfall.sql (manifest sha256 943c78de59988aa4…, exact-match=true), clean tree at a1ab14189ff59cd08dfa9c7202c07bed6bdfbef4, build bm5DkJ9A2JYGNlHidNPqs, http://127.0.0.1:3110, node v24.15.0, playwright ?, win32/x64
**Run:** driver `uat-g00-g03`, runId `2026-12-16-1306-a3e1ed05`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 e2c91102fa1e248d…
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T13:06:22.005Z  **Finished:** 2026-12-16T13:06:51.225Z  **Measured at:** 2026-12-16T13:06:20.143Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-g00-g03-2026-12-16-1306-a3e1ed05.json` — sha256 `7c05837814bdbc8a34915c14f758d4fe7e988ca80b099a5fc1334fb8d1f49f08`, 5673 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1306-a3e1ed05",
  "driver": "uat-g00-g03",
  "mode": null,
  "commitSha": "a1ab14189ff59cd08dfa9c7202c07bed6bdfbef4",
  "environment": {
    "commit": "a1ab14189ff59cd08dfa9c7202c07bed6bdfbef4",
    "treeState": "clean",
    "branch": "devin/phase11-ancillary-election-consent",
    "nodeVersion": "v24.15.0",
    "platform": "win32/x64",
    "baseUrl": "http://127.0.0.1:3110",
    "dbName": "lease_purchase_os_rc_a1ab1418",
    "buildId": "bm5DkJ9A2JYGNlHidNPqs",
    "playwrightVersion": "",
    "measuredAt": "2026-12-16T13:06:20.143Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T13:06:19.556Z",
    "commit": "a1ab14189ff59cd08dfa9c7202c07bed6bdfbef4",
    "treeState": "clean",
    "buildId": "bm5DkJ9A2JYGNlHidNPqs",
    "syntheticCanary": "pass",
    "organizationCanary": "pass",
    "migrationManifest": {
      "plannedCount": 236,
      "appliedCount": 236,
      "exactMatch": true,
      "mismatches": [],
      "migrationHead": "0242_protected_floor_waterfall.sql",
      "manifestSha256": "943c78de59988aa4b1cc540f72688198653ee7cc991a47ee8c96cc536b3ef252"
    },
    "attestation": {
      "path": "C:\\Users\\scara\\lane-work\\atlas\\.deployment-attestation\\request-server-environment.json",
      "sha256": "e2c91102fa1e248d60290100df6be8cdb130ef5b4e7c191b68558a452da0318e"
    },
    "attestationProofPath": "spawn-env-construction-plus-readiness-guard",
    "serverLoginStatus": 200,
    "failures": [],
    "passed": true
  },
  "started": "2026-12-16T13:06:22.005Z",
  "scripts": {},
  "login": {
    "landingUrl": "Skip to main content Truck Provider OS Truck Provider LLC development synthetic data EXECUTIVE INTEL",
    "settledUrl": "http://127.0.0.1:3110/dashboard"
  },
  "g00": {
    "orgId": "90e1c09e-257a-46f7-b9b7-c03443e18b42",
    "workflowId": "20d9dbaa-ca54-4f49-bdef-2553d4aa00e8",
    "organizationName": "Truck Provider LLC",
    "manifestEntries": "49",
    "checklistRowCounts": "49|49",
    "workflowVersion": "1|approved_for_synthetic_modeling|4368eaae2ea5c7568b0e90b4608e350093568a209082992119fbd519df0c7baa|89bebfe2828f81655988a73be78ab5606002aaa76ee3519c87877a6594f9f85b|blocked_not_approved",
    "pageExcerpts": {
      "hasExecutionBlocked": true,
      "hasMissingCard": true
    },
    "detailExcerpt": "Skip to main content\nTruck Provider OS\nTruck Provider LLC\ndevelopment\nsynthetic data\nRECENT\nLegal Workflows\nExecutive Dashboard\nEXECUTIVE INTELLIGENCE\nExecutive Dashboard\nProfitability\nOperating KPIs\nPerformance Intelligence\nReports\nCONTRACTORS AND OPERATIONS\nContractors\nOperations Readiness\nEquipment\nOwnership Progress\nLease Agreements\nDisputes\nFINANCIAL MANAGEMENT\nSettlements\nEscrow and Reserves\nEquipment Financing\nAncillary Revenue\nLEGAL AND COMPLIANCE\nLegal Documents\nLegal Workflows\nCompliance\nManagement Decisions\nPLATFORM ADMINISTRATION\nIntegrations\nAdministration\nManagement UAT\nCollapse\n…[truncated-in-extract; full value in hash-referenced output JSON]"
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
    "hashBefore": "ba70435d6dbcda305a68621d7962a6747af540db7695244c0f33b61b6789c9d2",
    "recalculateButtonPresent": true,
    "hashAfter": "ba70435d6dbcda305a68621d7962a6747af540db7695244c0f33b61b6789c9d2",
    "resolutionEvents": "0"
  },
  "finished": "2026-12-16T13:06:51.225Z"
}
```

## Screenshots / artifacts

(artifact paths and sha256 values are recorded in the output JSON artifacts block where produced)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.