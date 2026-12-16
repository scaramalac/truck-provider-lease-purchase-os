# UAT-G12 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `6f7f8eab1b978f978c3f0cad54e0e07676a0015bd1968177cc6688eec06fcf53`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** 31c701a12a2a420d342cf4871f8e5a91a838a88a (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_31c701a1, migration head 0246_pfres_erratum_pairing_ordering_activation.sql (manifest sha256 d17151c177305691…, exact-match=true), clean tree at 31c701a12a2a420d342cf4871f8e5a91a838a88a, build PLSR79JGDLPA8_DDbuJ_7, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `uat-g12`, runId `2026-12-16-1652-d78c4fe0`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 c94c4b4e3272803a…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T16:52:36.437Z  **Finished:** 2026-12-16T16:52:47.277Z  **Measured at:** 2026-12-16T16:52:35.789Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-g12-2026-12-16-1652-d78c4fe0.json` — sha256 `6f7f8eab1b978f978c3f0cad54e0e07676a0015bd1968177cc6688eec06fcf53`, 19360 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1652-d78c4fe0",
  "driver": "uat-g12",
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
    "measuredAt": "2026-12-16T16:52:35.789Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T16:52:35.235Z",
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
  "artifactInventory": [],
  "started": "2026-12-16T16:52:36.437Z",
  "combos": {
    "inventory.csv": {
      "purpose": "rc-g12-2026-12-16-1652-d78c4fe0-inventory-csv",
      "status": 200,
      "byteLength": 54739,
      "sha256": "c0efa16928fdec58abccaa4022a264ddbfef0459e364f2f94d84584c8d60be4d",
      "contentType": "text/csv",
      "contentDisposition": "attachment; filename=\"synthetic-legal-inventory.csv\"",
      "artifact": {
        "artifactPath": "2026-12-16-1652-d78c4fe0/export-artifacts/inventory.csv",
        "sha256": "c0efa16928fdec58abccaa4022a264ddbfef0459e364f2f94d84584c8d60be4d",
        "byteLength": 54739,
        "kind": "export-bytes",
        "driver": "uat-g12",
        "report": "inventory",
        "format": "csv"
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": true
      },
      "auditRowCount": 1,
      "responseCorrelationHeaders": {},
      "responseCorrelation": "not_exposed",
      "audit": {
        "afterHash": "c0efa16928fdec58abccaa4022a264ddbfef0459e364f2f94d84584c8d60be4d",
        "byteLength": "54739",
        "rowCount": "49",
        "requestId": "7f211083-7cdc-49eb-b10d-9c34c26a82a1"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "inventory.xlsx": {
      "purpose": "rc-g12-2026-12-16-1652-d78c4fe0-inventory-xlsx",
      "status": 200,
      "byteLength": 8296,
      "sha256": "0678f649808d8e3aad14ac8965295afad424c87238bbd0be5f1e2cdba13887ce",
      "contentType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "contentDisposition": "attachment; filename=\"synthetic-legal-inventory.xlsx\"",
      "artifact": {
        "artifactPath": "2026-12-16-1652-d78c4fe0/export-artifacts/inventory.xlsx",
        "sha256": "0678f649808d8e3aad14ac8965295afad424c87238bbd0be5f1e2cdba13887ce",
        "byteLength": 8296,
        "kind": "export-bytes",
        "driver": "uat-g12",
        "report": "inventory",
        "format": "xlsx"
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": "n/a-binary-format"
      },
      "auditRowCount": 1,
      "responseCorrelationHeaders": {},
      "responseCorrelation": "not_exposed",
      "audit": {
        "afterHash": "0678f649808d8e3aad14ac8965295afad424c87238bbd0be5f1e2cdba13887ce",
        "byteLength": "8296",
        "rowCount": "49",
        "requestId": "4fd0c2e4-b109-4300-8a0b-bc16742fa0bd"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "inventory.pdf": {
      "purpose": "rc-g12-2026-12-16-1652-d78c4fe0-inventory-pdf",
      "status": 200,
      "byteLength": 25810,
      "sha256": "92ce6cc4443b2f4f7e1ef62a2a724c160a54cff9b4750a73a0d68f540ea29f66",
      "contentType": "application/pdf",
      "contentDisposition": "attachment; filename=\"synthetic-legal-inventory.pdf\"",
      "artifact": {
        "artifactPath": "2026-12-16-1652-d78c4fe0/export-artifacts/inventory.pdf",
        "sha256": "92ce6cc4443b2f4f7e1ef62a2a724c160a54cff9b4750a73a0d68f540ea29f66",
        "byteLength": 25810,
        "kind": "export-bytes",
        "driver": "uat-g12",
        "report": "inventory",
        "format": "pdf"
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": "n/a-binary-format"
      },
      "auditRowCount": 1,
      "responseCorrelationHeaders": {},
      "responseCorrelation": "not_exposed",
      "audit": {
        "afterHash": "92ce6cc4443b2f4f7e1ef62a2a724c160a54cff9b4750a73a0d68f540ea29f66",
        "byteLength": "25810",
        "rowCount": "49",
        "requestId": "e1e320c2-89df-4c0b-9b53-7ff682b930a9"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "dependency_matrix.csv": {
      "purpose": "rc-g12-2026-12-16-1652-d78c4fe0-dependency_matrix-csv",
      "status": 200,
      "byteLength": 10682,
      "sha256": "7c5f97315def75441c7d3d62ab378c241ce72f39a40443a2808f92132efe6c7b",
      "contentType": "text/csv",
      "contentDisposition": "attachment; filename=\"synthetic-legal-dependency_matrix.csv\"",
      "artifact": {
        "artifactPath": "2026-12-16-1652-d78c4fe0/export-artifacts/dependency_matrix.csv",
        "sha256": "7c5f97315def75441c7d3d62ab378c241ce72f39a40443a2808f92132efe6c7b",
        "byteLength": 10682,
        "kind": "export-bytes",
        "driver": "uat-g12",
        "report": "dependency_matrix",
        "format": "csv"
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": true
      },
      "auditRowCount": 1,
      "responseCorrelationHeaders": {},
      "responseCorrelation": "not_exposed",
      "audit": {
        "afterHash": "7c5f97315def75441c7d3d62ab378c241ce72f39a40443a2808f92132efe6c7b",
        "byteLength": "10682",
        "rowCount": "82",
        "requestId": "0ccc4f59-7daa-44c9-ba9d-6f31ce4448b8"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "dependency_matrix.xlsx": {
      "purpose": "rc-g12-2026-12-16-1652-d78c4fe0-dependency_matrix-xlsx",
      "status": 200,
      "byteLength": 4220,
      "sha256": "9f8bc7f93cc94bccb4b64ddab4047693b38db0f37581f1dbf9a4439801839dd5",
      "contentType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "contentDisposition": "attachment; filename=\"synthetic-legal-dependency_matrix.xlsx\"",
      "artifact": {
        "artifactPath": "2026-12-16-1652-d78c4fe0/export-artifacts/dependency_matrix.xlsx",
        "sha256": "9f8bc7f93cc94bccb4b64ddab4047693b38db0f37581f1dbf9a4439801839dd5",
        "byteLength": 4220,
        "kind": "export-bytes",
        "driver": "uat-g12",
        "report": "dependency_matrix",
        "format": "xlsx"
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": "n/a-binary-format"
      },
      "auditRowCount": 1,
      "responseCorrelationHeaders": {},
      "responseCorrelation": "not_exposed",
      "audit": {
        "afterHash": "9f8bc7f93cc94bccb4b64ddab4047693b38db0f37581f1dbf9a4439801839dd5",
        "byteLength": "4220",
        "rowCount": "82",
        "requestId": "42c5e8db-5cda-4790-84bc-f811af98e527"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "dependency_matrix.pdf": {
      "purpose": "rc-g12-2026-12-16-1652-d78c4fe0-dependency_matrix-pdf",
      "status": 200,
      "byteLength": 22655,
      "sha256": "26caf4f460e9c7ae4bf6738db23075461d7abdb4b80ee31b616568fd478d0198",
      "contentType": "application/pdf",
      "contentDisposition": "attachment; filename=\"synthetic-legal-dependency_matrix.pdf\"",
      "artifact": {
        "artifactPath": "2026-12-16-1652-d78c4fe0/export-artifacts/dependency_matrix.pdf",
        "sha256": "26caf4f460e9c7ae4bf6738db23075461d7abdb4b80ee31b616568fd478d0198",
        "byteLength": 22655,
        "kind": "export-bytes",
        "driver": "uat-g12",
        "report": "dependency_matrix",
        "format": "pdf"
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": "n/a-binary-format"
      },
      "auditRowCount": 1,
      "responseCorrelationHeaders": {},
      "responseCorrelation": "not_exposed",
      "audit": {
        "afterHash": "26caf4f460e9c7ae4bf6738db23075461d7abdb4b80ee31b616568fd478d0198",
        "byteLength": "22655",
        "rowCount": "82",
        "requestId": "caba2038-41c6-47a2-b992-0e6f0aa989a3"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "readiness.csv": {
      "purpose": "rc-g12-2026-12-16-1652-d78c4fe0-readiness-csv",
      "status": 200,
      "byteLength": 237437,
      "sha256": "70185216529ddfc339aae2f00e0f6366db7fecb1fd1a86f0e70ee6a1f8435048",
      "contentType": "text/csv",
      "contentDisposition": "attachment; filename=\"synthetic-legal-readiness.csv\"",
      "artifact": {
        "artifactPath": "2026-12-16-1652-d78c4fe0/export-artifacts/readiness.csv",
        "sha256": "70185216529ddfc339aae2f00e0f6366db7fecb1fd1a86f0e70ee6a1f8435048",
        "byteLength": 237437,
        "kind": "export-bytes",
        "driver": "uat-g12",
        "report": "readiness",
        "format": "csv"
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": true
      },
      "auditRowCount": 1,
      "responseCorrelationHeaders": {},
      "responseCorrelation": "not_exposed",
      "audit": {
        "afterHash": "70185216529ddfc339aae2f00e0f6366db7fecb1fd1a86f0e70ee6a1f8435048",
        "byteLength": "237437",
        "rowCount": "392",
        "requestId": "96a2cabd-3c84-44ec-a633-ca872d25c617"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "readiness.xlsx": {
      "purpose": "rc-g12-2026-12-16-1652-d78c4fe0-readiness-xlsx",
      "status": 200,
      "byteLength": 34455,
      "sha256": "fba24efe888ed640c3c7aa19168131ff05a635a000eb93df1a214d259969d3ca",
      "contentType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "contentDisposition": "attachment; filename=\"synthetic-legal-readiness.xlsx\"",
      "artifact": {
        "artifactPath": "2026-12-16-1652-d78c4fe0/export-artifacts/readiness.xlsx",
        "sha256": "fba24efe888ed640c3c7aa19168131ff05a635a000eb93df1a214d259969d3ca",
        "byteLength": 34455,
        "kind": "export-bytes",
        "driver": "uat-g12",
        "report": "readiness",
        "format": "xlsx"
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": "n/a-binary-format"
      },
      "auditRowCount": 1,
      "responseCorrelationHeaders": {},
      "responseCorrelation": "not_exposed",
      "audit": {
        "afterHash": "fba24efe888ed640c3c7aa19168131ff05a635a000eb93df1a214d259969d3c
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.