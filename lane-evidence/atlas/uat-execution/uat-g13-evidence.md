# UAT-G13 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `e7312dd49c3f9409537d7dbbd3016dc1035145afa29af22e28d52653edd5ba48`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_e8b65f1f, migration head 0245_pf_res_posting_activation_lifecycle_repair.sql (manifest sha256 628fd8263eb53476…, exact-match=true), clean tree at e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250, build UKXonuORTZiYPFSbZ4Xlj, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `uat-chain-fresh` mode `suspend-then-consent`, runId `2026-12-16-1606-45b88a7f`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 eb7c1d7e876f17b3…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T16:06:31.753Z  **Finished:** 2026-12-16T16:09:43.757Z  **Measured at:** 2026-12-16T16:06:29.600Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-chain-fresh-suspend-then-consent-2026-12-16-1606-45b88a7f.json` — sha256 `e7312dd49c3f9409537d7dbbd3016dc1035145afa29af22e28d52653edd5ba48`, 6415 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1606-45b88a7f",
  "driver": "uat-chain-fresh",
  "mode": "suspend-then-consent",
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
    "measuredAt": "2026-12-16T16:06:29.600Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T16:06:26.671Z",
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
      "artifactPath": "2026-12-16-1606-45b88a7f/chain-01-prepare-page.png",
      "sha256": "1dfd53cffc1dc67acf24c94ed9fa7948a793cc020fbefba7ba139c64b986ceec",
      "byteLength": 938629,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1606-45b88a7f/chain-g13-01-suspended-portal.png",
      "sha256": "8ebcd2386838c08cdc6a2383ee2c4a6009c02c6446c6ffa53fdbc88627afb3b0",
      "byteLength": 1161451,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1606-45b88a7f/chain-02-portal-with-package.png",
      "sha256": "3a539705692985038587efb1c41fb8ab2aec682a3beb49aff1c3a79e31a30ec6",
      "byteLength": 1207205,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1606-45b88a7f/chain-03-ceremony.png",
      "sha256": "338598d2c7bcf6f97a50a8d66984e11390cc0b2e313c6ba3991f715d8e127fb6",
      "byteLength": 542777,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1606-45b88a7f/chain-04-signed.png",
      "sha256": "f2452136dc5b0edc5afc617b64281e7bae0f0830aa9ff1f60c8da25846dc1e81",
      "byteLength": 1174720,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1606-45b88a7f/chain-07-before-countersign.png",
      "sha256": "16ab1d5f9cbfbaad56af3d68f41c357acc93c51f7aaa8de59cb90584844cec23",
      "byteLength": 2822186,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    },
    {
      "artifactPath": "2026-12-16-1606-45b88a7f/chain-08-after-countersign.png",
      "sha256": "b6ce705c50c01f8cab51e3c46e1973e29521b31346e66898796d2c045d32c917",
      "byteLength": 2789335,
      "kind": "screenshot",
      "driver": "uat-chain-fresh"
    }
  ],
  "started": "2026-12-16T16:06:31.753Z",
  "subjectSelectionBasis": "FALLBACK-configured-or-first-discoverable-consent-contaminated",
  "subjectConsentCleanAtSelection": false,
  "subject": {
    "contractorId": "af5ddaa0-2e58-4ef5-b950-99d4576ce50c",
    "email": "synthetic.contractor1@example.invalid",
    "legalName": "Synthetic Contractor 1 LLC",
    "selectionBasis": "FALLBACK-configured-or-first-discoverable-consent-contaminated"
  },
  "draftSelection": "ok:Synthetic Contractor 1 LLC (active)",
  "contractInstanceId": "baa9787e-1a80-474c-85ec-868e86fd6b9b",
  "inputsSaved": "1",
  "generatedCount": "28",
  "workflowId": "07b90414-837c-4248-b912-7db79d5026c4",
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
    "restorationError": null,
    "restorationSqlObject": "contractors.status direct fixture arrangement reversal",
    "statusRestored": "active",
    "restored": true
  },
  "consentFormPresent": false,
  "consentRecord": "electronic_signatures|granted",
  "prepFormPresent": true,
  "envelopeRows": [
    "ade660d8-a4e6-4ea4-8d6c-e546099b0421|created"
  ],
  "envelopeId": "ade660d8-a4e6-4ea4-8d6c-e546099b0421",
  "contractorRecipientId": "f719f8c6-2834-41ff-978b-86f1f477739d",
  "intentFormPresent": true,
  "afterIntentUrl": "http://127.0.0.1:3110/portal/agreements/sign/1eec77b3-9bbc-4908-979c-4fada21f79f3",
  "contractorSessionId": "1eec77b3-9bbc-4908-979c-4fada21f79f3",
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
  "finished": "2026-12-16T16:09:43.757Z"
}
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.