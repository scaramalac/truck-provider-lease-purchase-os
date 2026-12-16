# UAT-G10 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `342d7ea59a630bfb76d02cc20bfdea868c6bdebbaf1ac1db871fa0fb86b77a14`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** 31c701a12a2a420d342cf4871f8e5a91a838a88a (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_31c701a1, migration head 0246_pfres_erratum_pairing_ordering_activation.sql (manifest sha256 d17151c177305691…, exact-match=true), clean tree at 31c701a12a2a420d342cf4871f8e5a91a838a88a, build PLSR79JGDLPA8_DDbuJ_7, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `uat-chain-fresh` mode `decline`, runId `2026-12-16-1655-341d2ed4`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 c94c4b4e3272803a…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T16:55:24.080Z  **Finished:** 2026-12-16T16:57:44.390Z  **Measured at:** 2026-12-16T16:55:23.514Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-chain-fresh-decline-2026-12-16-1655-341d2ed4.json` — sha256 `342d7ea59a630bfb76d02cc20bfdea868c6bdebbaf1ac1db871fa0fb86b77a14`, 5235 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1655-341d2ed4",
  "driver": "uat-chain-fresh",
  "mode": "decline",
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
    "measuredAt": "2026-12-16T16:55:23.514Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T16:55:23.043Z",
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
      "artifactPath": "2026-12-16-1655-341d2ed4/chain-01-prepare-page.png",
      "sha256": "a6dd468682438578667127538b8a7d8878e3071e96f073b338c1fa4ed406d538",
      "byteLength": 938410,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1655-341d2ed4/chain-02-portal-with-package.png",
      "sha256": "644eb4863d9a1a7fc52aef051f93bb94b0c955a1bc89035e3b94a26a684126a0",
      "byteLength": 1182533,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1655-341d2ed4/chain-03-ceremony.png",
      "sha256": "feb738094040f1dfe9dfd803b159a76b9fac0e020b4e9257a7245d33e5d01440",
      "byteLength": 542930,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1655-341d2ed4/chain-05-short-decline-result.png",
      "sha256": "8091997379f8f8ef6b7879f51236eceb49ef1c24a22de8d2f8445e578ac199ed",
      "byteLength": 14990,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1655-341d2ed4/chain-06-after-valid-decline.png",
      "sha256": "edc2e27e34012dc989b2ac90083d371baade68d04513bbe36b832848196ea31b",
      "byteLength": 1136545,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    }
  ],
  "started": "2026-12-16T16:55:24.080Z",
  "subjectSelectionBasis": "consent-clean-first-discoverable",
  "subjectConsentCleanAtSelection": true,
  "subject": {
    "contractorId": "16b17161-2623-4482-a994-c4c79f1e0a0a",
    "email": "synthetic.contractor2@example.invalid",
    "legalName": "Synthetic Contractor 2 LLC",
    "selectionBasis": "consent-clean-first-discoverable"
  },
  "draftSelection": "ok:Synthetic Contractor 2 LLC (active)",
  "contractInstanceId": "bbb3e333-614f-401d-8ac2-342c8506e0c7",
  "inputsSaved": "1",
  "generatedCount": "28",
  "workflowId": "d48b5f55-3d44-4dda-b72d-146a778c5c79",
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
    "94a0b913-e23f-4b6f-889c-5475e5f2dbcb|created"
  ],
  "envelopeId": "94a0b913-e23f-4b6f-889c-5475e5f2dbcb",
  "contractorRecipientId": "fe54a98e-109e-47cd-9012-51b4a710b2c8",
  "intentFormPresent": true,
  "afterIntentUrl": "http://127.0.0.1:3110/portal/agreements/sign/eb6b5a11-767c-4dee-9a73-bbbe462fe518",
  "contractorSessionId": "eb6b5a11-767c-4dee-9a73-bbbe462fe518",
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
  "finished": "2026-12-16T16:57:44.390Z"
}
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.