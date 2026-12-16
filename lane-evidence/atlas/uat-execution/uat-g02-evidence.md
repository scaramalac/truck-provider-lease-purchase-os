# UAT-G02 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `25b518f3851fee84268b0d01b46815ef5c460f712fca0b905547ff72241a301f`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_e8b65f1f, migration head 0245_pf_res_posting_activation_lifecycle_repair.sql (manifest sha256 628fd8263eb53476…, exact-match=true), clean tree at e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250, build UKXonuORTZiYPFSbZ4Xlj, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `uat-g00-g03`, runId `2026-12-16-1609-f0e5bc7a`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 eb7c1d7e876f17b3…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T16:09:51.674Z  **Finished:** 2026-12-16T16:10:38.185Z  **Measured at:** 2026-12-16T16:09:49.929Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-g00-g03-2026-12-16-1609-f0e5bc7a.json` — sha256 `25b518f3851fee84268b0d01b46815ef5c460f712fca0b905547ff72241a301f`, 7302 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1609-f0e5bc7a",
  "driver": "uat-g00-g03",
  "mode": null,
  "commitSha": "e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250",
  "environment": {
    "commit": "e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250",
    "treeState": "clean",
    "branch": "devin/phase11-ancillary-election-consent",
    "nodeVersion": "v24.15.0",
    "platform": "win32/x64",
    "baseUrl": "http://127.0.0.1:3110",
    "dbName": "lease_purchase_os_rc_e8b65f1f",
    "buildId": "UKXonuORTZiYPFSbZ4Xlj",
    "playwrightVersion": "1.65.2",
    "measuredAt": "2026-12-16T16:09:49.929Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T16:09:48.407Z",
    "commit": "e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250",
    "treeState": "clean",
    "buildId": "UKXonuORTZiYPFSbZ4Xlj",
    "syntheticCanary": "pass",
    "organizationCanary": "pass",
    "migrationManifest": {
      "plannedCount": 239,
      "appliedCount": 239,
      "exactMatch": true,
      "mismatches": [],
      "migrationHead": "0245_pf_res_posting_activation_lifecycle_repair.sql",
      "manifestSha256": "628fd8263eb53476e7ac432d1c3ab0507e83a336184a40610cbb9216802bd536"
    },
    "attestation": {
      "path": "C:\\Users\\scara\\lane-work\\atlas\\.deployment-attestation\\request-server-environment.json",
      "sha256": "eb7c1d7e876f17b3742d89ae4b224eea549aebe78f8b5f1b94597400931cb43d"
    },
    "attestationProofPath": "spawn-env-construction-plus-readiness-guard",
    "serverLoginStatus": 200,
    "failures": [],
    "passed": true
  },
  "artifactInventory": [
    {
      "artifactPath": "2026-12-16-1609-f0e5bc7a/g00-00-post-login.png",
      "sha256": "8935f1a7bec70d9f8bcdf3d85f09f0e83d79324bb80bd08ad2763e5c59337d9a",
      "byteLength": 146700,
      "kind": "screenshot",
      "driver": "uat-g00-g03"
    },
    {
      "artifactPath": "2026-12-16-1609-f0e5bc7a/g00-01-legal-workflows-command-center.png",
      "sha256": "967acdfb5417b9a7af5e42ff2c3cfdf0b9e787edc7a02e89d81f11358d35f130",
      "byteLength": 746965,
      "kind": "screenshot",
      "driver": "uat-g00-g03"
    },
    {
      "artifactPath": "2026-12-16-1609-f0e5bc7a/g00-02-workflow-detail.png",
      "sha256": "218840006476aa55a746e007d401c032b82fdf2b0065e98be8fd5cb4f00dab24",
      "byteLength": 2800049,
      "kind": "screenshot",
      "driver": "uat-g00-g03"
    },
    {
      "artifactPath": "2026-12-16-1609-f0e5bc7a/g01-01-workflow-status.png",
      "sha256": "218840006476aa55a746e007d401c032b82fdf2b0065e98be8fd5cb4f00dab24",
      "byteLength": 2800049,
      "kind": "screenshot",
      "driver": "uat-g00-g03"
    },
    {
      "artifactPath": "2026-12-16-1609-f0e5bc7a/g02-01-missing-docs-card.png",
      "sha256": "ebbdde13a5e6ff30d0bef1eb9014d8ea73459e1d2733333031752ce96cd5225d",
      "byteLength": 747448,
      "kind": "screenshot",
      "driver": "uat-g00-g03"
    },
    {
      "artifactPath": "2026-12-16-1609-f0e5bc7a/g03-01-after-recalculate.png",
      "sha256": "3da4b95d3dbaf28d5fa1691572508b388089d98acb27c352e4d8dca1bc8498c4",
      "byteLength": 2800136,
      "kind": "screenshot",
      "driver": "uat-g00-g03"
    }
  ],
  "started": "2026-12-16T16:09:51.674Z",
  "scripts": {},
  "login": {
    "landingUrl": "Skip to main content Truck Provider OS Truck Provider LLC development synthetic data EXECUTIVE INTEL",
    "settledUrl": "http://127.0.0.1:3110/dashboard"
  },
  "g00": {
    "orgId": "ea340fa3-024c-4108-882e-beb84c9f9a4e",
    "workflowId": "07b90414-837c-4248-b912-7db79d5026c4",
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
  "finished": "2026-12-16T16:10:38.185Z"
}
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.