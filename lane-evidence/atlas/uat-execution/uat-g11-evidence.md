# UAT-G11 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `076cf3ce0dd4f170665a141e60576d56b9f6a47ce7a4162b287cd75ee238ce5a`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** 31c701a12a2a420d342cf4871f8e5a91a838a88a (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_31c701a1, migration head 0246_pfres_erratum_pairing_ordering_activation.sql (manifest sha256 d17151c177305691…, exact-match=true), clean tree at 31c701a12a2a420d342cf4871f8e5a91a838a88a, build PLSR79JGDLPA8_DDbuJ_7, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `uat-g11`, runId `2026-12-16-1651-8866e2f6`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 c94c4b4e3272803a…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T16:51:51.469Z  **Finished:** 2026-12-16T16:52:33.683Z  **Measured at:** 2026-12-16T16:51:50.911Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-g11-2026-12-16-1651-8866e2f6.json` — sha256 `076cf3ce0dd4f170665a141e60576d56b9f6a47ce7a4162b287cd75ee238ce5a`, 7535 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1651-8866e2f6",
  "driver": "uat-g11",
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
    "measuredAt": "2026-12-16T16:51:50.911Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T16:51:50.521Z",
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
      "artifactPath": "2026-12-16-1651-8866e2f6/g11-01-workflow-before.png",
      "sha256": "e08b9d037a1eb01e7a0be42e3273501bed1d3c38ad5857765cffef19f9fe9486",
      "byteLength": 2366799,
      "kind": "screenshot",
      "driver": "uat-g11"
    },
    {
      "artifactPath": "2026-12-16-1651-8866e2f6/g11-02-after-upload.png",
      "sha256": "47919a6c1607d119b8569addb7f4bb956dcc311e8bd4ce50e357dbbc2bb20628",
      "byteLength": 2382253,
      "kind": "screenshot",
      "driver": "uat-g11"
    },
    {
      "artifactPath": "2026-12-16-1651-8866e2f6/g11-03-self-verify-result.png",
      "sha256": "5ecd239f2c2e2788d9f08f4dfc68cc8041f0b2f120e5fe86d5fd28defe46baa7",
      "byteLength": 171814,
      "kind": "screenshot",
      "driver": "uat-g11"
    },
    {
      "artifactPath": "2026-12-16-1651-8866e2f6/g11-04-controller-view.png",
      "sha256": "2eae36fb4f12e371dad986453b67106217b4192e49c673fab57aee8ab8797e35",
      "byteLength": 2385811,
      "kind": "screenshot",
      "driver": "uat-g11"
    },
    {
      "artifactPath": "2026-12-16-1651-8866e2f6/g11-05-after-verify.png",
      "sha256": "0e2320cb757cb3150c8eea70be77b0e335ab79c16ba49cdce67ba8f2624f0fd7",
      "byteLength": 2403466,
      "kind": "screenshot",
      "driver": "uat-g11"
    },
    {
      "artifactPath": "2026-12-16-1651-8866e2f6/g11-06-suspicious-upload-result.png",
      "sha256": "791986c20b48757c718fc40368103dfc39e55e1ed6eb83e32b2fa114f37b7fe9",
      "byteLength": 171994,
      "kind": "screenshot",
      "driver": "uat-g11"
    }
  ],
  "started": "2026-12-16T16:51:51.469Z",
  "workflowSelection": "latest-in-discovered-organization",
  "workflowId": "491a15d7-365c-4b19-ab5b-63d8714fdd33",
  "organizationId": "4161d1fd-67be-4253-87ff-625436c46df8",
  "evidencePdf": {
    "path": "lane-evidence/atlas/uat-execution/harness/synthetic-evidence.pdf",
    "sha256": "95ec25375ba033fa1a9bd4e48a16d85bfdb128be53eec6f16520d3167a0ba839",
    "byteLength": 658
  },
  "formPresent": true,
  "docLabel": "TP-LP-001 — Independent Contractor Operating Agreement",
  "afterUploadUrl": "http://127.0.0.1:3110/legal-workflows/491a15d7-365c-4b19-ab5b-63d8714fdd33",
  "manualRow": "897fb459-f0b3-4111-9348-0fed03bd47e7|pending_review|wet_signature",
  "selfVerify": {
    "formPresent": true,
    "url": "http://127.0.0.1:3110/legal-workflows/491a15d7-365c-4b19-ab5b-63d8714fdd33",
    "errorVisible": true,
    "statusAfter": "pending_review"
  },
  "controllerUserId": "7e7c6b5c-3580-4364-97f1-dc6824f20395",
  "fixtureArrangement": "compliance role granted to controller persona - verification form requires legal.signature.manage (company_owner/compliance/executive_management only); independent_auditor and legal_counsel are read-only by design and no verification-capable second persona is seeded (seed-coverage gap + permission-design question both recorded as findings)",
  "fixtureArrangementApplied": true,
  "controllerVerify": {
    "formPresent": true,
    "statusAfter": "verified|t"
  },
  "final": {
    "documentStates": [
      "TP-LP-001|executed_copy_delivered|t"
    ],
    "blockedCount": "49|49",
    "scanRows": "clean|local_heuristic_development_scanner",
    "docObject": "t|clean|t",
    "workflowEvents": [
      "manual_execution_verified\r",
      "manual_execution_received_pending_review"
    ],
    "pageBoundaryLanguage": true
  },
  "quarantineProbe": {
    "fixtureConstruction": "deterministic minimal PDF: %PDF-1.4 magic + /OpenAction + /JavaScript active-content markers, latin1 bytes, generated at runtime - never committed",
    "fixtureSha256": "69d3ee0e9f9ffc4f9a1ccc18b76c10e207bf7440ff7a37c34e9e88f763cdbe06",
    "fixtureByteLength": 267,
    "uploadFormPresent": true,
    "afterUploadUrl": "http://127.0.0.1:3110/legal-workflows/491a15d7-365c-4b19-ab5b-63d8714fdd33",
    "uploadErrorVisible": true,
    "surfaceRejection": {
      "artifactRowRaw": "NONE",
      "atomicAbsenceDocumentObject": true,
      "scanEventRowsForFixture": "0",
      "rejectionErrorNamesScanRequirement": false,
      "scanEventsAbsent": true,
      "rejectionEvidenceExcerpt": "Skip to main content\nTruck Provider OS\nTruck Provider LLC\ndevelopment\nsynthetic data\nRECENT\nExecutive Dashboard\nEXECUTIVE INTELLIGENCE\nExecutive Dashboard\nProfitability\nOperating KPIs\nPerformance Intelligence\nReports\nCONTRACTORS AND OPERATIONS\nContractors\nOperations Readiness\nEquipment\nOwnership Pro",
      "genericProductionErrorPage": true,
      "clientSideErrorIsGenericByDesign": true,
      "serverLogCorrelated": false,
      "serverLogPath": "env-configured",
      "serverLogWindow": {
        "baselineByteOffset": 4626,
        "byteLength": 0,
        "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
      },
      "manualExecutionRecordCount": "1"
    },
    "arrangedArtifact": {
      "fixtureArrangement": "direct-sql quarantined document_objects row + storage write - probes download-surface enforcement only, not application intake behavior",
      "rowRaw": "21aec3da-e1c0-4ae6-acf6-87797f198dd0|suspicious|t",
      "persisted": true,
      "scanStatus": "suspicious",
      "quarantined": true
    },
    "scanStatus": "suspicious",
    "quarantined": true,
    "artifactPersisted": true,
    "downloadStatus": 403,
    "downloadBodyExcerpt": "Forbidden",
    "downloadRefused": true,
    "unauthenticatedStatus": 401,
    "unauthenticatedRefused": true,
    "positiveControl": {
      "cleanArtifactRow": "0e0a3684-29e2-4eb7-8e36-6267df6a8051|clean",
      "downloadStatus": 200,
      "byteLengthMatch": true,
      "sha256Match": true,
      "served": true
    },
    "verdict": {
      "surfaceRejectionAtomicAndEvidenced": false,
      "suspiciousArtifactArrangedForDownloadProbe": true,
      "downloadRefusedForAuthorized": true,
      "downloadRefusedForUnauthenticated": true,
      "positiveControlServedByteExact": true
    },
    "passed": false
  },
  "finished": "2026-12-16T16:52:33.683Z"
}
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.