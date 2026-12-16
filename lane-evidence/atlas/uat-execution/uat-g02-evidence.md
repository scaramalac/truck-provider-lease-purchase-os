# UAT-G02 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `655fb9bad9a586fa67aa692e50ce9ed4bc9c25607e16decc9403a85b1c4ef278`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** 31c701a12a2a420d342cf4871f8e5a91a838a88a (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_31c701a1, migration head 0246_pfres_erratum_pairing_ordering_activation.sql (manifest sha256 d17151c177305691…, exact-match=true), clean tree at 31c701a12a2a420d342cf4871f8e5a91a838a88a, build PLSR79JGDLPA8_DDbuJ_7, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `uat-g00-g03`, runId `2026-12-16-1700-0bf8bd42`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 c94c4b4e3272803a…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T17:00:36.911Z  **Finished:** 2026-12-16T17:01:06.618Z  **Measured at:** 2026-12-16T17:00:36.156Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-g00-g03-2026-12-16-1700-0bf8bd42.json` — sha256 `655fb9bad9a586fa67aa692e50ce9ed4bc9c25607e16decc9403a85b1c4ef278`, 7264 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1700-0bf8bd42",
  "driver": "uat-g00-g03",
  "mode": null,
  "commitSha": "31c701a12a2a420d342cf4871f8e5a91a838a88a",
  "environment": {
    "commit": "31c701a12a2a420d342cf4871f8e5a91a838a88a",
    "treeState": "clean",
    "branch": "devin/phase11-ancillary-election-consent",
    "nodeVersion": "v24.15.0",
    "platform": "win32/x64",
    "baseUrl": "http://127.0.0.1:3110",
    "dbName": "lease_purchase_os_rc_31c701a1",
    "buildId": "PLSR79JGDLPA8_DDbuJ_7",
    "playwrightVersion": "1.65.2",
    "measuredAt": "2026-12-16T17:00:36.156Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T17:00:35.543Z",
    "commit": "31c701a12a2a420d342cf4871f8e5a91a838a88a",
    "treeState": "clean",
    "buildId": "PLSR79JGDLPA8_DDbuJ_7",
    "syntheticCanary": "pass",
    "organizationCanary": "pass",
    "migrationManifest": {
      "plannedCount": 240,
      "appliedCount": 240,
      "exactMatch": true,
      "mismatches": [],
      "migrationHead": "0246_pfres_erratum_pairing_ordering_activation.sql",
      "manifestSha256": "d17151c1773056916998d9b3354b8fa36ae7bf178251d341f4455a9561143558"
    },
    "attestation": {
      "path": ".deployment-attestation/request-server-environment.json",
      "sha256": "c94c4b4e3272803a18d770c921f1a5917cfa18e00d386d6e3ceb7bc1a4aa626a"
    },
    "attestationProofPath": "spawn-env-construction-plus-readiness-guard",
    "serverLoginStatus": 200,
    "failures": [],
    "passed": true
  },
  "artifactInventory": [
    {
      "artifactPath": "2026-12-16-1700-0bf8bd42/g00-00-post-login.png",
      "sha256": "8935f1a7bec70d9f8bcdf3d85f09f0e83d79324bb80bd08ad2763e5c59337d9a",
      "byteLength": 146700,
      "kind": "screenshot",
      "driver": "uat-g00-g03"
    },
    {
      "artifactPath": "2026-12-16-1700-0bf8bd42/g00-01-legal-workflows-command-center.png",
      "sha256": "0c41a4e42e8874d97d662c6e3728fc0f50930e61df4d7e91d0549af00d863659",
      "byteLength": 744120,
      "kind": "screenshot",
      "driver": "uat-g00-g03"
    },
    {
      "artifactPath": "2026-12-16-1700-0bf8bd42/g00-02-workflow-detail.png",
      "sha256": "65005ddafb61d5c75ab24f0496cc3f2d6caf93c9992c4f8e5afaac319e8bddb8",
      "byteLength": 2795668,
      "kind": "screenshot",
      "driver": "uat-g00-g03"
    },
    {
      "artifactPath": "2026-12-16-1700-0bf8bd42/g01-01-workflow-status.png",
      "sha256": "65005ddafb61d5c75ab24f0496cc3f2d6caf93c9992c4f8e5afaac319e8bddb8",
      "byteLength": 2795668,
      "kind": "screenshot",
      "driver": "uat-g00-g03"
    },
    {
      "artifactPath": "2026-12-16-1700-0bf8bd42/g02-01-missing-docs-card.png",
      "sha256": "225a3dce7a21b92b597437ceef7914eb10fcf073043ca1502b176b7cf8fa381d",
      "byteLength": 744616,
      "kind": "screenshot",
      "driver": "uat-g00-g03"
    },
    {
      "artifactPath": "2026-12-16-1700-0bf8bd42/g03-01-after-recalculate.png",
      "sha256": "939b2e19812be8a5a406872893af69893e4a89ee2417339e4abc091c461764ab",
      "byteLength": 2793172,
      "kind": "screenshot",
      "driver": "uat-g00-g03"
    }
  ],
  "started": "2026-12-16T17:00:36.911Z",
  "scripts": {},
  "login": {
    "landingUrl": "Skip to main content Truck Provider OS Truck Provider LLC development synthetic data EXECUTIVE INTEL",
    "settledUrl": "http://127.0.0.1:3110/dashboard"
  },
  "g00": {
    "orgId": "4161d1fd-67be-4253-87ff-625436c46df8",
    "workflowId": "d498f04a-26f0-4903-acb9-dfce0e80c0e1",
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
  "finished": "2026-12-16T17:01:06.618Z"
}
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.