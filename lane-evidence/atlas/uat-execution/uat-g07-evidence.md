# UAT-G07 execution evidence

**Disposition:** pass
**Commit under test:** c017082cf1ad6c76a9b356f6ec3d3c980e0dc9b8 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_c017082c, migration head 0243_reconciliation_exception_disposition.sql (manifest sha256 1cfe79f488ffbad2…, exact-match=true), clean tree at c017082cf1ad6c76a9b356f6ec3d3c980e0dc9b8, build bm5DkJ9A2JYGNlHidNPqs, http://127.0.0.1:3110, node v24.15.0, playwright ?, win32/x64
**Run:** driver `uat-chain-fresh` mode `complete`, runId `2026-12-16-1315-32687621`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 543d3f3956ee3bbb…
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T13:15:28.863Z  **Finished:** 2026-12-16T13:19:04.342Z  **Measured at:** 2026-12-16T13:15:25.859Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-chain-fresh-complete-2026-12-16-1315-32687621.json` — sha256 `ba0ef54944553a1f14b5c78b0ad0bd7e2c93cb85fe101c4f3b7a2d11bedf5ab9`, 4046 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1315-32687621",
  "driver": "uat-chain-fresh",
  "mode": "complete",
  "commitSha": "c017082cf1ad6c76a9b356f6ec3d3c980e0dc9b8",
  "environment": {
    "commit": "c017082cf1ad6c76a9b356f6ec3d3c980e0dc9b8",
    "treeState": "clean",
    "branch": "devin/phase11-ancillary-election-consent",
    "nodeVersion": "v24.15.0",
    "platform": "win32/x64",
    "baseUrl": "http://127.0.0.1:3110",
    "dbName": "lease_purchase_os_rc_c017082c",
    "buildId": "bm5DkJ9A2JYGNlHidNPqs",
    "playwrightVersion": "",
    "measuredAt": "2026-12-16T13:15:25.859Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T13:15:23.103Z",
    "commit": "c017082cf1ad6c76a9b356f6ec3d3c980e0dc9b8",
    "treeState": "clean",
    "buildId": "bm5DkJ9A2JYGNlHidNPqs",
    "syntheticCanary": "pass",
    "organizationCanary": "pass",
    "migrationManifest": {
      "plannedCount": 237,
      "appliedCount": 237,
      "exactMatch": true,
      "mismatches": [],
      "migrationHead": "0243_reconciliation_exception_disposition.sql",
      "manifestSha256": "1cfe79f488ffbad2e3187db330cf48e8cfadc4997e1bdfb46b675c3e29e03297"
    },
    "attestation": {
      "path": "C:\\Users\\scara\\lane-work\\atlas\\.deployment-attestation\\request-server-environment.json",
      "sha256": "543d3f3956ee3bbb020f48ea1beef3c61ba6105efb385f3fe52b5951437f02dc"
    },
    "attestationProofPath": "spawn-env-construction-plus-readiness-guard",
    "serverLoginStatus": 200,
    "failures": [],
    "passed": true
  },
  "started": "2026-12-16T13:15:28.863Z",
  "subjectSelectionBasis": "consent-clean-first-discoverable",
  "subjectConsentCleanAtSelection": true,
  "subject": {
    "contractorId": "607d7db4-a4c6-4c5b-9958-1250eba709b0",
    "email": "synthetic.performance.contractor1@example.invalid",
    "legalName": "Synthetic Performance Contractor 01 LLC",
    "selectionBasis": "consent-clean-first-discoverable"
  },
  "draftSelection": "ok:Synthetic Performance Contractor 01 LLC (active)",
  "contractInstanceId": "2942536c-7721-4da3-9752-0cf86a3b0f98",
  "inputsSaved": "1",
  "generatedCount": "28",
  "workflowId": "9d935849-fdf4-4231-b7ca-6268b22734a2",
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
    "b6fa3339-cc1f-4d44-b53b-87326eb07154|created"
  ],
  "envelopeId": "b6fa3339-cc1f-4d44-b53b-87326eb07154",
  "contractorRecipientId": "d986a89d-05ee-4b85-ae35-89332e9d0624",
  "intentFormPresent": true,
  "afterIntentUrl": "http://127.0.0.1:3110/portal/agreements/sign/6711973a-79d1-4802-a43b-03e839e39915",
  "contractorSessionId": "6711973a-79d1-4802-a43b-03e839e39915",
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
  "finished": "2026-12-16T13:19:04.342Z"
}
```

## Screenshots / artifacts

(artifact paths and sha256 values are recorded in the output JSON artifacts block where produced)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.