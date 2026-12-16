# UAT-G10 execution evidence

**Disposition:** pass
**Commit under test:** c017082cf1ad6c76a9b356f6ec3d3c980e0dc9b8 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_c017082c, migration head 0243_reconciliation_exception_disposition.sql (manifest sha256 1cfe79f488ffbad2…, exact-match=true), clean tree at c017082cf1ad6c76a9b356f6ec3d3c980e0dc9b8, build bm5DkJ9A2JYGNlHidNPqs, http://127.0.0.1:3110, node v24.15.0, playwright ?, win32/x64
**Run:** driver `uat-chain-fresh` mode `decline`, runId `2026-12-16-1319-1b1b6cb2`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 543d3f3956ee3bbb…
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T13:19:16.686Z  **Finished:** 2026-12-16T13:21:45.800Z  **Measured at:** 2026-12-16T13:19:15.469Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-chain-fresh-decline-2026-12-16-1319-1b1b6cb2.json` — sha256 `006faa6702492e8b3071d3c33b563d764377f34b80debb0331003c87ebf3e056`, 3960 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1319-1b1b6cb2",
  "driver": "uat-chain-fresh",
  "mode": "decline",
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
    "measuredAt": "2026-12-16T13:19:15.469Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T13:19:13.835Z",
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
  "started": "2026-12-16T13:19:16.686Z",
  "subjectSelectionBasis": "FALLBACK-configured-or-first-discoverable-consent-contaminated",
  "subjectConsentCleanAtSelection": false,
  "subject": {
    "contractorId": "1a6038fb-a92c-4311-90a4-d39d078bc313",
    "email": "synthetic.contractor1@example.invalid",
    "legalName": "Synthetic Contractor 1 LLC",
    "selectionBasis": "FALLBACK-configured-or-first-discoverable-consent-contaminated"
  },
  "draftSelection": "ok:Synthetic Contractor 1 LLC (active)",
  "contractInstanceId": "0838e23f-9e9a-4770-9b39-7f67fa1f6e20",
  "inputsSaved": "1",
  "generatedCount": "28",
  "workflowId": "0d7384f2-eb93-4bfc-bb30-5a5d39c344bd",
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
  "consentFormPresent": false,
  "consentRecord": "electronic_signatures|granted",
  "prepFormPresent": true,
  "envelopeRows": [
    "3f722151-3a85-4e24-845b-154f27dfaa02|created"
  ],
  "envelopeId": "3f722151-3a85-4e24-845b-154f27dfaa02",
  "contractorRecipientId": "feb71938-b423-4e46-a5d3-94d1044662d7",
  "intentFormPresent": true,
  "afterIntentUrl": "http://127.0.0.1:3110/portal/agreements/sign/56c842a1-6957-4953-8df6-fb5a93bf57a4",
  "contractorSessionId": "56c842a1-6957-4953-8df6-fb5a93bf57a4",
  "decline": {
    "formPresent": true,
    "envelopeAfterShort": "sent",
    "shortCrash": true,
    "envelopeFinal": "declined",
    "recipientsFinal": [
      "carrier|created\r",
      "contractor|declined"
    ],
    "sessionsFinal": [
      "completed|6\r",
      "cancelled|2"
    ],
    "blockedAfter": "49|49",
    "workflowEvents": [
      "signature_envelope_declined"
    ]
  },
  "finished": "2026-12-16T13:21:45.800Z"
}
```

## Screenshots / artifacts

(artifact paths and sha256 values are recorded in the output JSON artifacts block where produced)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.