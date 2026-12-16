# UAT-G12 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `00782c2e1c6f2dcd32e7ff19391c41ecca438b1165b8d304a6ba550af5742366`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_e8b65f1f, migration head 0245_pf_res_posting_activation_lifecycle_repair.sql (manifest sha256 628fd8263eb53476…, exact-match=true), clean tree at e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250, build UKXonuORTZiYPFSbZ4Xlj, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `uat-g12`, runId `2026-12-16-1600-e798c5dc`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 eb7c1d7e876f17b3…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T16:00:13.229Z  **Finished:** 2026-12-16T16:00:27.621Z  **Measured at:** 2026-12-16T16:00:11.980Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-g12-2026-12-16-1600-e798c5dc.json` — sha256 `00782c2e1c6f2dcd32e7ff19391c41ecca438b1165b8d304a6ba550af5742366`, 19398 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1600-e798c5dc",
  "driver": "uat-g12",
  "mode": null,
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
    "measuredAt": "2026-12-16T16:00:11.980Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T16:00:10.406Z",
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
  "artifactInventory": [],
  "started": "2026-12-16T16:00:13.229Z",
  "combos": {
    "inventory.csv": {
      "purpose": "rc-g12-2026-12-16-1600-e798c5dc-inventory-csv",
      "status": 200,
      "byteLength": 54739,
      "sha256": "c0efa16928fdec58abccaa4022a264ddbfef0459e364f2f94d84584c8d60be4d",
      "contentType": "text/csv",
      "contentDisposition": "attachment; filename=\"synthetic-legal-inventory.csv\"",
      "artifact": {
        "artifactPath": "2026-12-16-1600-e798c5dc/export-artifacts/inventory.csv",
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
        "requestId": "003d6275-8981-40b9-8dbf-9d618a312312"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "inventory.xlsx": {
      "purpose": "rc-g12-2026-12-16-1600-e798c5dc-inventory-xlsx",
      "status": 200,
      "byteLength": 8296,
      "sha256": "0d637671b80fa497eabc64a7cd499486ac384a762a2070b16f3d24066d3fab32",
      "contentType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "contentDisposition": "attachment; filename=\"synthetic-legal-inventory.xlsx\"",
      "artifact": {
        "artifactPath": "2026-12-16-1600-e798c5dc/export-artifacts/inventory.xlsx",
        "sha256": "0d637671b80fa497eabc64a7cd499486ac384a762a2070b16f3d24066d3fab32",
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
        "afterHash": "0d637671b80fa497eabc64a7cd499486ac384a762a2070b16f3d24066d3fab32",
        "byteLength": "8296",
        "rowCount": "49",
        "requestId": "8ddf04bc-28af-4154-9e6d-5caff3644246"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "inventory.pdf": {
      "purpose": "rc-g12-2026-12-16-1600-e798c5dc-inventory-pdf",
      "status": 200,
      "byteLength": 25810,
      "sha256": "97341196e5bee73ea95e2196cb318a5a997408a423fff8c28799a30485353267",
      "contentType": "application/pdf",
      "contentDisposition": "attachment; filename=\"synthetic-legal-inventory.pdf\"",
      "artifact": {
        "artifactPath": "2026-12-16-1600-e798c5dc/export-artifacts/inventory.pdf",
        "sha256": "97341196e5bee73ea95e2196cb318a5a997408a423fff8c28799a30485353267",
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
        "afterHash": "97341196e5bee73ea95e2196cb318a5a997408a423fff8c28799a30485353267",
        "byteLength": "25810",
        "rowCount": "49",
        "requestId": "bb696ed5-0169-4d5c-beaf-48f52832cb13"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "dependency_matrix.csv": {
      "purpose": "rc-g12-2026-12-16-1600-e798c5dc-dependency_matrix-csv",
      "status": 200,
      "byteLength": 10682,
      "sha256": "7c5f97315def75441c7d3d62ab378c241ce72f39a40443a2808f92132efe6c7b",
      "contentType": "text/csv",
      "contentDisposition": "attachment; filename=\"synthetic-legal-dependency_matrix.csv\"",
      "artifact": {
        "artifactPath": "2026-12-16-1600-e798c5dc/export-artifacts/dependency_matrix.csv",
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
        "requestId": "2b7e149d-e0c5-446a-baa5-19271a89f779"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "dependency_matrix.xlsx": {
      "purpose": "rc-g12-2026-12-16-1600-e798c5dc-dependency_matrix-xlsx",
      "status": 200,
      "byteLength": 4220,
      "sha256": "21075ad975f8270d851ad255a10871608070b6ce346a2d5f11b49a01895fa053",
      "contentType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "contentDisposition": "attachment; filename=\"synthetic-legal-dependency_matrix.xlsx\"",
      "artifact": {
        "artifactPath": "2026-12-16-1600-e798c5dc/export-artifacts/dependency_matrix.xlsx",
        "sha256": "21075ad975f8270d851ad255a10871608070b6ce346a2d5f11b49a01895fa053",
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
        "afterHash": "21075ad975f8270d851ad255a10871608070b6ce346a2d5f11b49a01895fa053",
        "byteLength": "4220",
        "rowCount": "82",
        "requestId": "4173913a-2c94-4550-9174-546f10f201af"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "dependency_matrix.pdf": {
      "purpose": "rc-g12-2026-12-16-1600-e798c5dc-dependency_matrix-pdf",
      "status": 200,
      "byteLength": 22655,
      "sha256": "3d6c88c3b026b6b5a1c8fb7a8f0c5bcd3b75d953be758a4a578640fbd479059c",
      "contentType": "application/pdf",
      "contentDisposition": "attachment; filename=\"synthetic-legal-dependency_matrix.pdf\"",
      "artifact": {
        "artifactPath": "2026-12-16-1600-e798c5dc/export-artifacts/dependency_matrix.pdf",
        "sha256": "3d6c88c3b026b6b5a1c8fb7a8f0c5bcd3b75d953be758a4a578640fbd479059c",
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
        "afterHash": "3d6c88c3b026b6b5a1c8fb7a8f0c5bcd3b75d953be758a4a578640fbd479059c",
        "byteLength": "22655",
        "rowCount": "82",
        "requestId": "55926c78-8d42-4f4b-bd44-2bea66944e1c"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "readiness.csv": {
      "purpose": "rc-g12-2026-12-16-1600-e798c5dc-readiness-csv",
      "status": 200,
      "byteLength": 237828,
      "sha256": "c35fa5d882960cbf4ce1c1fa4e0c988900069aaeb854942f83fd32c58b170b0d",
      "contentType": "text/csv",
      "contentDisposition": "attachment; filename=\"synthetic-legal-readiness.csv\"",
      "artifact": {
        "artifactPath": "2026-12-16-1600-e798c5dc/export-artifacts/readiness.csv",
        "sha256": "c35fa5d882960cbf4ce1c1fa4e0c988900069aaeb854942f83fd32c58b170b0d",
        "byteLength": 237828,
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
        "afterHash": "c35fa5d882960cbf4ce1c1fa4e0c988900069aaeb854942f83fd32c58b170b0d",
        "byteLength": "237828",
        "rowCount": "392",
        "requestId": "201a2639-108c-4f9a-8b8a-9f4fecdf0cca"
      },
      "hashBound": true,
      "byteLengthBound": true,
      "requestIdUuidShape": true
    },
    "readiness.xlsx": {
      "purpose": "rc-g12-2026-12-16-1600-e798c5dc-readiness-xlsx",
      "status": 200,
      "byteLength": 34408,
      "sha256": "c4bba3eebb06cd33431ea82ce9b582d0b21ccf308502cbc9ca3b59217f317448",
      "contentType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "contentDisposition": "attachment; filename=\"synthetic-legal-readiness.xlsx\"",
      "artifact": {
        "artifactPath": "2026-12-16-1600-e798c5dc/export-artifacts/readiness.xlsx",
        "sha256": "c4bba3eebb06cd33431ea82ce9b582d0b21ccf308502cbc9ca3b59217f317448",
        "byteLength": 34408,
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
        "afterHash": "c4bba3eebb06cd33431ea82ce
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.