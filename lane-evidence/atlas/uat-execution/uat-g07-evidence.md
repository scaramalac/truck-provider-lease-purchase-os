# UAT-G07 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `e8bc219b6a423410e35fb813ff2b9a4f063c9bc4d8ebfdf2ef562d7c3c3bfe9e`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_e8b65f1f, migration head 0245_pf_res_posting_activation_lifecycle_repair.sql (manifest sha256 628fd8263eb53476…, exact-match=true), clean tree at e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250, build UKXonuORTZiYPFSbZ4Xlj, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `uat-chain-fresh` mode `complete`, runId `2026-12-16-1600-8eab69fc`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 eb7c1d7e876f17b3…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T16:00:32.352Z  **Finished:** 2026-12-16T16:03:08.282Z  **Measured at:** 2026-12-16T16:00:31.407Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-chain-fresh-complete-2026-12-16-1600-8eab69fc.json` — sha256 `e8bc219b6a423410e35fb813ff2b9a4f063c9bc4d8ebfdf2ef562d7c3c3bfe9e`, 5639 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1600-8eab69fc",
  "driver": "uat-chain-fresh",
  "mode": "complete",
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
    "measuredAt": "2026-12-16T16:00:31.407Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T16:00:30.360Z",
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
      "artifactPath": "2026-12-16-1600-8eab69fc/chain-01-prepare-page.png",
      "sha256": "9b474ef1dbb33ebccc4e1416790d46ed11e9567040864d1c9b72c053b9c86f4d",
      "byteLength": 938892,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1600-8eab69fc/chain-02-portal-with-package.png",
      "sha256": "644eb4863d9a1a7fc52aef051f93bb94b0c955a1bc89035e3b94a26a684126a0",
      "byteLength": 1182533,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1600-8eab69fc/chain-03-ceremony.png",
      "sha256": "4aae3419bb2035f6ee49d8a3524e5267c792535290256a6d561be9010ca0927b",
      "byteLength": 542886,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1600-8eab69fc/chain-04-signed.png",
      "sha256": "4ea94075d8205430450494754a59728480a254d5ae8cdfd12ff9bf9b35211246",
      "byteLength": 1152886,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1600-8eab69fc/chain-07-before-countersign.png",
      "sha256": "d39c54cef9333ca6e76272b01b147728b24806b1f4c3446fe1becb3ad76307e4",
      "byteLength": 2815477,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1600-8eab69fc/chain-08-after-countersign.png",
      "sha256": "43537aacf4bd349cd78d79f35de4db6b5420dec0883f52661de4771730b93986",
      "byteLength": 2783263,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    }
  ],
  "started": "2026-12-16T16:00:32.352Z",
  "subjectSelectionBasis": "consent-clean-first-discoverable",
  "subjectConsentCleanAtSelection": true,
  "subject": {
    "contractorId": "af5ddaa0-2e58-4ef5-b950-99d4576ce50c",
    "email": "synthetic.contractor1@example.invalid",
    "legalName": "Synthetic Contractor 1 LLC",
    "selectionBasis": "consent-clean-first-discoverable"
  },
  "draftSelection": "ok:Synthetic Contractor 1 LLC (active)",
  "contractInstanceId": "29ff2cf1-9067-42a6-9801-18fd4ad39d76",
  "inputsSaved": "1",
  "generatedCount": "28",
  "workflowId": "8fadcfcb-c435-4fbc-928b-2c701a95e3b3",
  "g04": {
    "hashCoverage": "28|28",
    "blockedAtGeneration": "49|49",
    "regenerationIdempotent": true,
    "regenerationCounts": {
      "before": 28,
      "after": 28
    },
    "regenerationResponseExcerpt": "Skip to main content\nTruck Provider OS\nTruck Provider LLC\ndevelopment\nsynthetic data\nRECENT\nLease Agreements\nExecutive Dashboard\nEXECUTIVE INTELLIGENCE\nExecutive Dashboard\nProfitability\nOperating KPIs\nPerformance Intelligence\nReports\nCONTRACTORS AND OPERATIONS\nContractors\nOperations Readiness\nEquipment\nOwnership Progress\nLease Agreements\nDisputes\nFINANCIAL MANAGEMENT\nSettlements\nEscrow and Reserve"
  },
  "g05": {
    "reviewDecisionRows": "0",
    "blockedAfterGeneration": "49|49",
    "blockersIntactPostGeneration": true
  },
  "consentFormPresent": true,
  "consentRecord": "electronic_signatures|granted",
  "prepFormPresent": true,
  "envelopeRows": [
    "ee18c5ee-0bdc-4c5c-a55c-c279d8c8e1b1|created"
  ],
  "envelopeId": "ee18c5ee-0bdc-4c5c-a55c-c279d8c8e1b1",
  "contractorRecipientId": "540e72ba-cc45-47ca-a15b-9dd30a7cfcfd",
  "intentFormPresent": true,
  "afterIntentUrl": "http://127.0.0.1:3110/portal/agreements/sign/5b05290d-6c8c-4d81-82d2-003be66ab050",
  "contractorSessionId": "5b05290d-6c8c-4d81-82d2-003be66ab050",
  "signing": {
    "formPresent": true,
    "afterUrl": "http://127.0.0.1:3110/portal/agreements",
    "contractorStatus": "signed",
    "envelopeStatus": "partially_signed",
    "recipientsFinal": [
      "contractor|signed\r",
      "carrier|signed"
    ],
    "certHashPresent": "f",
    "blockedAfter": "49|49",
    "executedDocs": "23",
    "carrierStatus": "signed",
    "envelopeStatusFinal": "completed"
  },
  "countersign": {
    "formPresent": true,
    "completionFormPresent": true
  },
  "finished": "2026-12-16T16:03:08.282Z"
}
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.