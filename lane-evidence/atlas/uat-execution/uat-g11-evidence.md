# UAT-G11 execution evidence

**Disposition:** pass
**Commit under test:** c017082cf1ad6c76a9b356f6ec3d3c980e0dc9b8 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_c017082c, migration head 0243_reconciliation_exception_disposition.sql (manifest sha256 1cfe79f488ffbad2…, exact-match=true), clean tree at c017082cf1ad6c76a9b356f6ec3d3c980e0dc9b8, build bm5DkJ9A2JYGNlHidNPqs, http://127.0.0.1:3110, node v24.15.0, playwright ?, win32/x64
**Run:** driver `uat-g11`, runId `2026-12-16-1325-3063343d`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 543d3f3956ee3bbb…
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T13:25:18.737Z  **Finished:** 2026-12-16T13:26:05.331Z  **Measured at:** 2026-12-16T13:25:15.888Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-g11-2026-12-16-1325-3063343d.json` — sha256 `b56138c5f864f88930da0a3876a7e6daf1c29986111e22ca642caae0d6c5b4e3`, 3527 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1325-3063343d",
  "driver": "uat-g11",
  "mode": null,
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
    "measuredAt": "2026-12-16T13:25:15.888Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T13:25:14.037Z",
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
  "started": "2026-12-16T13:25:18.737Z",
  "workflowSelection": "latest-in-discovered-organization",
  "workflowId": "2507c57e-b599-4518-80e8-89e7b935c076",
  "organizationId": "90e1c09e-257a-46f7-b9b7-c03443e18b42",
  "evidencePdf": {
    "path": "C:\\Users\\scara\\lane-work\\atlas\\lane-evidence\\atlas\\uat-execution\\harness\\synthetic-evidence.pdf"
  },
  "formPresent": true,
  "docLabel": "TP-LP-004 — Walk-Away Lease Option Addendum",
  "afterUploadUrl": "http://127.0.0.1:3110/legal-workflows/2507c57e-b599-4518-80e8-89e7b935c076",
  "manualRow": "38522258-1e29-4a38-8033-0a580d3c52fe|pending_review|wet_signature",
  "selfVerify": {
    "formPresent": true,
    "url": "http://127.0.0.1:3110/legal-workflows/2507c57e-b599-4518-80e8-89e7b935c076",
    "errorVisible": true,
    "statusAfter": "pending_review"
  },
  "controllerUserId": "98071558-92d9-4c0f-a2cc-6fb3a12b2f79",
  "fixtureArrangement": "compliance role granted to controller persona - verification form requires legal.signature.manage (company_owner/compliance/executive_management only); independent_auditor and legal_counsel are read-only by design and no verification-capable second persona is seeded (seed-coverage gap + permission-design question both recorded as findings)",
  "fixtureArrangementApplied": true,
  "controllerVerify": {
    "formPresent": true,
    "statusAfter": "verified|t"
  },
  "final": {
    "documentStates": [
      "TP-LP-004|executed_copy_delivered|t\r",
      "TP-LP-010|executed_copy_delivered|t\r",
      "TP-LP-021|executed_copy_delivered|t\r",
      "TP-LP-022|executed_copy_delivered|t\r",
      "TP-LP-026|executed_copy_delivered|t"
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
  "finished": "2026-12-16T13:26:05.331Z"
}
```

## Screenshots / artifacts

(artifact paths and sha256 values are recorded in the output JSON artifacts block where produced)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.