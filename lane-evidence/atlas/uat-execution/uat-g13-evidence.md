# UAT-G13 execution evidence

**Disposition:** fail-open
**Commit under test:** c017082cf1ad6c76a9b356f6ec3d3c980e0dc9b8 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_c017082c, migration head 0243_reconciliation_exception_disposition.sql (manifest sha256 1cfe79f488ffbad2…, exact-match=true), clean tree at c017082cf1ad6c76a9b356f6ec3d3c980e0dc9b8, build bm5DkJ9A2JYGNlHidNPqs, http://127.0.0.1:3110, node v24.15.0, playwright ?, win32/x64
**Run:** driver `uat-chain-fresh` mode `suspend-then-consent`, runId `2026-12-16-1321-61bd32f4`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 543d3f3956ee3bbb…
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T13:21:48.984Z  **Finished:** 2026-12-16T13:25:07.257Z  **Measured at:** 2026-12-16T13:21:48.189Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-chain-fresh-suspend-then-consent-2026-12-16-1321-61bd32f4.json` — sha256 `df2a3add747e908fab2963555d5ed749c01c10947dcaec9577978d1b98cb6054`, 4374 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1321-61bd32f4",
  "driver": "uat-chain-fresh",
  "mode": "suspend-then-consent",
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
    "measuredAt": "2026-12-16T13:21:48.189Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T13:21:47.466Z",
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
  "started": "2026-12-16T13:21:48.984Z",
  "subjectSelectionBasis": "FALLBACK-configured-or-first-discoverable-consent-contaminated",
  "subjectConsentCleanAtSelection": false,
  "subject": {
    "contractorId": "1a6038fb-a92c-4311-90a4-d39d078bc313",
    "email": "synthetic.contractor1@example.invalid",
    "legalName": "Synthetic Contractor 1 LLC",
    "selectionBasis": "FALLBACK-configured-or-first-discoverable-consent-contaminated"
  },
  "draftSelection": "ok:Synthetic Contractor 1 LLC (active)",
  "contractInstanceId": "4e84ad0b-d2da-4b49-ab6d-3101182472e5",
  "inputsSaved": "1",
  "generatedCount": "28",
  "workflowId": "2507c57e-b599-4518-80e8-89e7b935c076",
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
  "g13": {
    "fixtureArrangement": "direct-sql-contractor-suspension-not-application-behavior",
    "consentBefore": "1",
    "statusDuringTest": "suspended",
    "portalReadable": true,
    "consentFormPresent": false,
    "consentAfterSuspended": "1",
    "statusRestored": "active"
  },
  "consentFormPresent": false,
  "consentRecord": "electronic_signatures|granted",
  "prepFormPresent": true,
  "envelopeRows": [
    "090deecc-d925-4d58-a1e3-a04230da0cfd|created"
  ],
  "envelopeId": "090deecc-d925-4d58-a1e3-a04230da0cfd",
  "contractorRecipientId": "ddab1d70-6f93-460d-bad6-ea488e2e0190",
  "intentFormPresent": true,
  "afterIntentUrl": "http://127.0.0.1:3110/portal/agreements/sign/742898c1-92f4-4a8a-aa0c-6ea960afc2e0",
  "contractorSessionId": "742898c1-92f4-4a8a-aa0c-6ea960afc2e0",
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
  "finished": "2026-12-16T13:25:07.257Z"
}
```

## Screenshots / artifacts

(artifact paths and sha256 values are recorded in the output JSON artifacts block where produced)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.