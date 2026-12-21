# UAT-G04 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `e5e35de78682755d709a6607d62c52714a2193e20a93064884581ca1d20a7319`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** 31c701a12a2a420d342cf4871f8e5a91a838a88a (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_31c701a1, migration head 0246_pfres_erratum_pairing_ordering_activation.sql (manifest sha256 d17151c177305691…, exact-match=true), clean tree at 31c701a12a2a420d342cf4871f8e5a91a838a88a, build PLSR79JGDLPA8_DDbuJ_7, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `uat-chain-fresh` mode `complete`, runId `2026-12-16-1652-50db77ae`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 c94c4b4e3272803a…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T16:52:49.525Z  **Finished:** 2026-12-16T16:55:21.540Z  **Measured at:** 2026-12-16T16:52:49.040Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-chain-fresh-complete-2026-12-16-1652-50db77ae.json` — sha256 `e5e35de78682755d709a6607d62c52714a2193e20a93064884581ca1d20a7319`, 5601 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1652-50db77ae",
  "driver": "uat-chain-fresh",
  "mode": "complete",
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
    "measuredAt": "2026-12-16T16:52:49.040Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T16:52:48.623Z",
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
      "artifactPath": "2026-12-16-1652-50db77ae/chain-01-prepare-page.png",
      "sha256": "41b87562cd42b1bbc6dd0d45f2e99a6541531fa4d6726997ba0b718902f29dfb",
      "byteLength": 939078,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1652-50db77ae/chain-02-portal-with-package.png",
      "sha256": "644eb4863d9a1a7fc52aef051f93bb94b0c955a1bc89035e3b94a26a684126a0",
      "byteLength": 1182533,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1652-50db77ae/chain-03-ceremony.png",
      "sha256": "d5da33c6240bb5641c0470157f824644c912f08f137feea4f7462306785f1660",
      "byteLength": 542528,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1652-50db77ae/chain-04-signed.png",
      "sha256": "4ea94075d8205430450494754a59728480a254d5ae8cdfd12ff9bf9b35211246",
      "byteLength": 1152886,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1652-50db77ae/chain-07-before-countersign.png",
      "sha256": "b544358535101236f6c53d95ec17186f61b9e8a1242cbce314bc88759d6abb89",
      "byteLength": 2818062,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1652-50db77ae/chain-08-after-countersign.png",
      "sha256": "ddc0b0fcc7c9fee6ce373c9050bf4a6a3a7a3a7f95e695f1fb98c545c3db6200",
      "byteLength": 2785106,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    }
  ],
  "started": "2026-12-16T16:52:49.525Z",
  "subjectSelectionBasis": "consent-clean-first-discoverable",
  "subjectConsentCleanAtSelection": true,
  "subject": {
    "contractorId": "fbf37334-ba55-42a9-98a2-67463470036a",
    "email": "synthetic.contractor1@example.invalid",
    "legalName": "Synthetic Contractor 1 LLC",
    "selectionBasis": "consent-clean-first-discoverable"
  },
  "draftSelection": "ok:Synthetic Contractor 1 LLC (active)",
  "contractInstanceId": "9e8308a2-86ca-4f14-92bb-85c768d2ce0e",
  "inputsSaved": "1",
  "generatedCount": "28",
  "workflowId": "d498f04a-26f0-4903-acb9-dfce0e80c0e1",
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
    "bfbfd979-4f4d-4369-bf64-163b150b8b80|created"
  ],
  "envelopeId": "bfbfd979-4f4d-4369-bf64-163b150b8b80",
  "contractorRecipientId": "149aaaee-8e20-4bad-9bcf-5cb5a3005d37",
  "intentFormPresent": true,
  "afterIntentUrl": "http://127.0.0.1:3110/portal/agreements/sign/29a88751-1a1d-45e4-91b6-027e2113a9fb",
  "contractorSessionId": "29a88751-1a1d-45e4-91b6-027e2113a9fb",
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
  "finished": "2026-12-16T16:55:21.540Z"
}
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.