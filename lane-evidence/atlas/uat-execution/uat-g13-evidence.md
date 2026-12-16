# UAT-G13 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `03a8c1a2d36c1451cf0287945f46daf531e256b0232bb487a88bc9fca38be014`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** 31c701a12a2a420d342cf4871f8e5a91a838a88a (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_31c701a1, migration head 0246_pfres_erratum_pairing_ordering_activation.sql (manifest sha256 d17151c177305691…, exact-match=true), clean tree at 31c701a12a2a420d342cf4871f8e5a91a838a88a, build PLSR79JGDLPA8_DDbuJ_7, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `uat-chain-fresh` mode `suspend-then-consent`, runId `2026-12-16-1657-dd28892a`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 c94c4b4e3272803a…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T16:57:47.394Z  **Finished:** 2026-12-16T17:00:33.556Z  **Measured at:** 2026-12-16T16:57:46.826Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-chain-fresh-suspend-then-consent-2026-12-16-1657-dd28892a.json` — sha256 `03a8c1a2d36c1451cf0287945f46daf531e256b0232bb487a88bc9fca38be014`, 6616 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1657-dd28892a",
  "driver": "uat-chain-fresh",
  "mode": "suspend-then-consent",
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
    "measuredAt": "2026-12-16T16:57:46.826Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T16:57:46.337Z",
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
      "artifactPath": "2026-12-16-1657-dd28892a/chain-01-prepare-page.png",
      "sha256": "96539bd84703579948c9cfb59fa5d9d9ee8d6b696a5534cac9e8a573abe5544e",
      "byteLength": 938712,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1657-dd28892a/chain-g13-01-suspended-portal.png",
      "sha256": "9e22010cce46fb990c5863e6802b138e14e0defe4ecf4caad4ba1af2a181781e",
      "byteLength": 1185901,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1657-dd28892a/chain-g13-02-write-attempt-result.png",
      "sha256": "ff88fb5735669215a51c9fdbfbc5dd3ad2e1b2f406cadd908179d0d8eb273a25",
      "byteLength": 1202762,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1657-dd28892a/chain-02-portal-with-package.png",
      "sha256": "644eb4863d9a1a7fc52aef051f93bb94b0c955a1bc89035e3b94a26a684126a0",
      "byteLength": 1182533,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1657-dd28892a/chain-03-ceremony.png",
      "sha256": "a85aa2bb92495b1ab08cfbf992f2b974d8b282ddb8edb1e46e5c9c3ebe49508e",
      "byteLength": 541813,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1657-dd28892a/chain-04-signed.png",
      "sha256": "4ea94075d8205430450494754a59728480a254d5ae8cdfd12ff9bf9b35211246",
      "byteLength": 1152886,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1657-dd28892a/chain-07-before-countersign.png",
      "sha256": "1a547c80bce4aa1c891e8e33bc4af9a76b18c62bbaecb0da654aafd352a2bd07",
      "byteLength": 2816751,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1657-dd28892a/chain-08-after-countersign.png",
      "sha256": "6ccace8bd39dceb579af28d8d7a8d1a5a77e04ab52dd4ddc5d0af98e16d1a209",
      "byteLength": 2783749,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    }
  ],
  "started": "2026-12-16T16:57:47.394Z",
  "subjectSelectionBasis": "consent-clean-first-discoverable",
  "subjectConsentCleanAtSelection": true,
  "subject": {
    "contractorId": "e16434b3-917b-4940-a948-e78260b160d8",
    "email": "synthetic.contractor3@example.invalid",
    "legalName": "Synthetic Contractor 3 LLC",
    "selectionBasis": "consent-clean-first-discoverable"
  },
  "draftSelection": "ok:Synthetic Contractor 3 LLC (active)",
  "contractInstanceId": "b96f4a86-26cc-45e9-b94f-a87aa6f1491c",
  "inputsSaved": "1",
  "generatedCount": "28",
  "workflowId": "708a5ee5-88c8-452a-970c-33b72bfc42d0",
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
    "consentBefore": "0",
    "statusDuringTest": "suspended",
    "portalReadable": true,
    "consentFormPresent": true,
    "errorVisible": true,
    "consentAfterSuspended": "0",
    "restorationError": null,
    "restorationSqlObject": "contractors.status direct fixture arrangement reversal",
    "statusRestored": "active",
    "restored": true
  },
  "consentFormPresent": true,
  "consentRecord": "electronic_signatures|granted",
  "prepFormPresent": true,
  "envelopeRows": [
    "549f651a-55f2-404a-8117-a60f6ac046f5|created"
  ],
  "envelopeId": "549f651a-55f2-404a-8117-a60f6ac046f5",
  "contractorRecipientId": "ad7e1e64-0f54-4b99-a6f4-e471c8167209",
  "intentFormPresent": true,
  "afterIntentUrl": "http://127.0.0.1:3110/portal/agreements/sign/3d964aa4-d946-44af-bde2-b44a9e80bbe2",
  "contractorSessionId": "3d964aa4-d946-44af-bde2-b44a9e80bbe2",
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
  "finished": "2026-12-16T17:00:33.556Z"
}
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.