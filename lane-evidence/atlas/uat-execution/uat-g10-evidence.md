# UAT-G10 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `57e060c691237567ec41f32f16a394ebd0904287a32582d3334174f40ecab648`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_e8b65f1f, migration head 0245_pf_res_posting_activation_lifecycle_repair.sql (manifest sha256 628fd8263eb53476…, exact-match=true), clean tree at e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250, build UKXonuORTZiYPFSbZ4Xlj, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `uat-chain-fresh` mode `decline`, runId `2026-12-16-1603-893b2cc3`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 eb7c1d7e876f17b3…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T16:03:11.634Z  **Finished:** 2026-12-16T16:05:39.509Z  **Measured at:** 2026-12-16T16:03:10.781Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-chain-fresh-decline-2026-12-16-1603-893b2cc3.json` — sha256 `57e060c691237567ec41f32f16a394ebd0904287a32582d3334174f40ecab648`, 5311 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1603-893b2cc3",
  "driver": "uat-chain-fresh",
  "mode": "decline",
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
    "measuredAt": "2026-12-16T16:03:10.781Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T16:03:10.048Z",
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
      "artifactPath": "2026-12-16-1603-893b2cc3/chain-01-prepare-page.png",
      "sha256": "d4d64a8c48aa2082b4a7a5045e8af3078fc3d4f82e767e38a4a12e68ee39d167",
      "byteLength": 938082,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1603-893b2cc3/chain-02-portal-with-package.png",
      "sha256": "644eb4863d9a1a7fc52aef051f93bb94b0c955a1bc89035e3b94a26a684126a0",
      "byteLength": 1182533,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1603-893b2cc3/chain-03-ceremony.png",
      "sha256": "12783acfc4dd05791edfe5202764d90099f5f11233faaa63860b8f91c0f379cb",
      "byteLength": 543857,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1603-893b2cc3/chain-05-short-decline-result.png",
      "sha256": "8091997379f8f8ef6b7879f51236eceb49ef1c24a22de8d2f8445e578ac199ed",
      "byteLength": 14990,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1603-893b2cc3/chain-06-after-valid-decline.png",
      "sha256": "edc2e27e34012dc989b2ac90083d371baade68d04513bbe36b832848196ea31b",
      "byteLength": 1136545,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    }
  ],
  "started": "2026-12-16T16:03:11.634Z",
  "subjectSelectionBasis": "consent-clean-first-discoverable",
  "subjectConsentCleanAtSelection": true,
  "subject": {
    "contractorId": "f6b5c46a-34ea-4cc0-a3ca-349aaf988a01",
    "email": "synthetic.performance.contractor1@example.invalid",
    "legalName": "Synthetic Performance Contractor 01 LLC",
    "selectionBasis": "consent-clean-first-discoverable"
  },
  "draftSelection": "ok:Synthetic Performance Contractor 01 LLC (active)",
  "contractInstanceId": "d2949356-47e0-45b4-b31f-b9abcff12dd0",
  "inputsSaved": "1",
  "generatedCount": "28",
  "workflowId": "831e7c80-bd64-47ef-a8f1-69f2488135f7",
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
    "9e3ea9c0-3148-43a4-bd07-635bc0ee15b6|created"
  ],
  "envelopeId": "9e3ea9c0-3148-43a4-bd07-635bc0ee15b6",
  "contractorRecipientId": "6bed96c6-d778-47fd-8d48-d48a6c857fa6",
  "intentFormPresent": true,
  "afterIntentUrl": "http://127.0.0.1:3110/portal/agreements/sign/35276cc5-2f83-4163-b98c-0e29aeeb3f05",
  "contractorSessionId": "35276cc5-2f83-4163-b98c-0e29aeeb3f05",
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
      "completed|2\r",
      "cancelled|1"
    ],
    "blockedAfter": "49|49",
    "workflowEvents": [
      "signature_envelope_declined"
    ]
  },
  "finished": "2026-12-16T16:05:39.509Z"
}
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.