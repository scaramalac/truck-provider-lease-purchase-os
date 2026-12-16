# UAT-G12 execution evidence

**Disposition:** pass
**Commit under test:** a1ab14189ff59cd08dfa9c7202c07bed6bdfbef4 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_a1ab1418, migration head 0242_protected_floor_waterfall.sql (manifest sha256 943c78de59988aa4…, exact-match=true), clean tree at a1ab14189ff59cd08dfa9c7202c07bed6bdfbef4, build bm5DkJ9A2JYGNlHidNPqs, http://127.0.0.1:3110, node v24.15.0, playwright ?, win32/x64
**Run:** driver `uat-g12`, runId `2026-12-16-1256-b953603e`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 e2c91102fa1e248d…
**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** 2026-12-16T12:56:52.402Z  **Finished:** 2026-12-16T12:57:09.908Z  **Measured at:** 2026-12-16T12:56:50.789Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-g12-2026-12-16-1256-b953603e.json` — sha256 `9b86035743237730eafab440bb95e0a097b9cef3f392881beb4ca5956983686b`, 15911 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1256-b953603e",
  "driver": "uat-g12",
  "mode": null,
  "commitSha": "a1ab14189ff59cd08dfa9c7202c07bed6bdfbef4",
  "environment": {
    "commit": "a1ab14189ff59cd08dfa9c7202c07bed6bdfbef4",
    "treeState": "clean",
    "branch": "devin/phase11-ancillary-election-consent",
    "nodeVersion": "v24.15.0",
    "platform": "win32/x64",
    "baseUrl": "http://127.0.0.1:3110",
    "dbName": "lease_purchase_os_rc_a1ab1418",
    "buildId": "bm5DkJ9A2JYGNlHidNPqs",
    "playwrightVersion": "",
    "measuredAt": "2026-12-16T12:56:50.789Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T12:56:49.802Z",
    "commit": "a1ab14189ff59cd08dfa9c7202c07bed6bdfbef4",
    "treeState": "clean",
    "buildId": "bm5DkJ9A2JYGNlHidNPqs",
    "syntheticCanary": "pass",
    "organizationCanary": "pass",
    "migrationManifest": {
      "plannedCount": 236,
      "appliedCount": 236,
      "exactMatch": true,
      "mismatches": [],
      "migrationHead": "0242_protected_floor_waterfall.sql",
      "manifestSha256": "943c78de59988aa4b1cc540f72688198653ee7cc991a47ee8c96cc536b3ef252"
    },
    "attestation": {
      "path": "C:\\Users\\scara\\lane-work\\atlas\\.deployment-attestation\\request-server-environment.json",
      "sha256": "e2c91102fa1e248d60290100df6be8cdb130ef5b4e7c191b68558a452da0318e"
    },
    "attestationProofPath": "spawn-env-construction-plus-readiness-guard",
    "serverLoginStatus": 200,
    "failures": [],
    "passed": true
  },
  "started": "2026-12-16T12:56:52.402Z",
  "combos": {
    "inventory.csv": {
      "purpose": "rc-g12-2026-12-16-1256-b953603e-inventory-csv",
      "status": 200,
      "byteLength": 54739,
      "sha256": "c0efa16928fdec58abccaa4022a264ddbfef0459e364f2f94d84584c8d60be4d",
      "contentType": "text/csv",
      "contentDisposition": "attachment; filename=\"synthetic-legal-inventory.csv\"",
      "artifact": {
        "path": "C:\\Users\\scara\\lane-work\\uat-output\\g12-artifacts-2026-12-16-1256-b953603e\\inventory.csv",
        "sha256": "c0efa16928fdec58abccaa4022a264ddbfef0459e364f2f94d84584c8d60be4d",
        "byteLength": 54739
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": true
      },
      "auditRowCount": 1,
      "audit": {
        "afterHash": "c0efa16928fdec58abccaa4022a264ddbfef0459e364f2f94d84584c8d60be4d",
        "byteLength": "54739",
        "rowCount": "49",
        "requestId": "8a41b4e1-3f76-4056-899d-4d95d004b9c3"
      },
      "hashBound": true,
      "byteLengthBound": true
    },
    "inventory.xlsx": {
      "purpose": "rc-g12-2026-12-16-1256-b953603e-inventory-xlsx",
      "status": 200,
      "byteLength": 8296,
      "sha256": "ac1c40ff952fb03bc38e819a15a4df5699abaad1a50c6a47d02b69bac49384d1",
      "contentType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "contentDisposition": "attachment; filename=\"synthetic-legal-inventory.xlsx\"",
      "artifact": {
        "path": "C:\\Users\\scara\\lane-work\\uat-output\\g12-artifacts-2026-12-16-1256-b953603e\\inventory.xlsx",
        "sha256": "ac1c40ff952fb03bc38e819a15a4df5699abaad1a50c6a47d02b69bac49384d1",
        "byteLength": 8296
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": "n/a-binary-format"
      },
      "auditRowCount": 1,
      "audit": {
        "afterHash": "ac1c40ff952fb03bc38e819a15a4df5699abaad1a50c6a47d02b69bac49384d1",
        "byteLength": "8296",
        "rowCount": "49",
        "requestId": "a3ef5712-bd17-4779-8266-080e5224ca56"
      },
      "hashBound": true,
      "byteLengthBound": true
    },
    "inventory.pdf": {
      "purpose": "rc-g12-2026-12-16-1256-b953603e-inventory-pdf",
      "status": 200,
      "byteLength": 25810,
      "sha256": "5e4b7571e3f6d938f20034c7a8f81a58bbb20829cb7413512c2ac7512b60641e",
      "contentType": "application/pdf",
      "contentDisposition": "attachment; filename=\"synthetic-legal-inventory.pdf\"",
      "artifact": {
        "path": "C:\\Users\\scara\\lane-work\\uat-output\\g12-artifacts-2026-12-16-1256-b953603e\\inventory.pdf",
        "sha256": "5e4b7571e3f6d938f20034c7a8f81a58bbb20829cb7413512c2ac7512b60641e",
        "byteLength": 25810
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": "n/a-binary-format"
      },
      "auditRowCount": 1,
      "audit": {
        "afterHash": "5e4b7571e3f6d938f20034c7a8f81a58bbb20829cb7413512c2ac7512b60641e",
        "byteLength": "25810",
        "rowCount": "49",
        "requestId": "650c3d2c-7bbc-4bbf-a2f4-ee27aa35a77a"
      },
      "hashBound": true,
      "byteLengthBound": true
    },
    "dependency_matrix.csv": {
      "purpose": "rc-g12-2026-12-16-1256-b953603e-dependency_matrix-csv",
      "status": 200,
      "byteLength": 10682,
      "sha256": "7c5f97315def75441c7d3d62ab378c241ce72f39a40443a2808f92132efe6c7b",
      "contentType": "text/csv",
      "contentDisposition": "attachment; filename=\"synthetic-legal-dependency_matrix.csv\"",
      "artifact": {
        "path": "C:\\Users\\scara\\lane-work\\uat-output\\g12-artifacts-2026-12-16-1256-b953603e\\dependency_matrix.csv",
        "sha256": "7c5f97315def75441c7d3d62ab378c241ce72f39a40443a2808f92132efe6c7b",
        "byteLength": 10682
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": true
      },
      "auditRowCount": 1,
      "audit": {
        "afterHash": "7c5f97315def75441c7d3d62ab378c241ce72f39a40443a2808f92132efe6c7b",
        "byteLength": "10682",
        "rowCount": "82",
        "requestId": "5292f396-33f1-4359-81c7-dde958cf4e7b"
      },
      "hashBound": true,
      "byteLengthBound": true
    },
    "dependency_matrix.xlsx": {
      "purpose": "rc-g12-2026-12-16-1256-b953603e-dependency_matrix-xlsx",
      "status": 200,
      "byteLength": 4220,
      "sha256": "956e23731ee48c9a784b5221eb72a5df8d2873ddeade87960367dd1be927447e",
      "contentType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "contentDisposition": "attachment; filename=\"synthetic-legal-dependency_matrix.xlsx\"",
      "artifact": {
        "path": "C:\\Users\\scara\\lane-work\\uat-output\\g12-artifacts-2026-12-16-1256-b953603e\\dependency_matrix.xlsx",
        "sha256": "956e23731ee48c9a784b5221eb72a5df8d2873ddeade87960367dd1be927447e",
        "byteLength": 4220
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": "n/a-binary-format"
      },
      "auditRowCount": 1,
      "audit": {
        "afterHash": "956e23731ee48c9a784b5221eb72a5df8d2873ddeade87960367dd1be927447e",
        "byteLength": "4220",
        "rowCount": "82",
        "requestId": "167f792f-a39b-4837-bbce-fcd4c134d14c"
      },
      "hashBound": true,
      "byteLengthBound": true
    },
    "dependency_matrix.pdf": {
      "purpose": "rc-g12-2026-12-16-1256-b953603e-dependency_matrix-pdf",
      "status": 200,
      "byteLength": 22655,
      "sha256": "b9803fb6cd9e2876caf7b0d76ce3b0421b0040bf5336bcfc8be8c66b3d2d487d",
      "contentType": "application/pdf",
      "contentDisposition": "attachment; filename=\"synthetic-legal-dependency_matrix.pdf\"",
      "artifact": {
        "path": "C:\\Users\\scara\\lane-work\\uat-output\\g12-artifacts-2026-12-16-1256-b953603e\\dependency_matrix.pdf",
        "sha256": "b9803fb6cd9e2876caf7b0d76ce3b0421b0040bf5336bcfc8be8c66b3d2d487d",
        "byteLength": 22655
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": "n/a-binary-format"
      },
      "auditRowCount": 1,
      "audit": {
        "afterHash": "b9803fb6cd9e2876caf7b0d76ce3b0421b0040bf5336bcfc8be8c66b3d2d487d",
        "byteLength": "22655",
        "rowCount": "82",
        "requestId": "8a377fe6-ee83-405e-af63-1dc7ae25c95d"
      },
      "hashBound": true,
      "byteLengthBound": true
    },
    "readiness.csv": {
      "purpose": "rc-g12-2026-12-16-1256-b953603e-readiness-csv",
      "status": 200,
      "byteLength": 237813,
      "sha256": "67fb677168af5793bb1b3fe17f97f19e6dfdc1ffc64a92b560bc84f2100abd60",
      "contentType": "text/csv",
      "contentDisposition": "attachment; filename=\"synthetic-legal-readiness.csv\"",
      "artifact": {
        "path": "C:\\Users\\scara\\lane-work\\uat-output\\g12-artifacts-2026-12-16-1256-b953603e\\readiness.csv",
        "sha256": "67fb677168af5793bb1b3fe17f97f19e6dfdc1ffc64a92b560bc84f2100abd60",
        "byteLength": 237813
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": true
      },
      "auditRowCount": 1,
      "audit": {
        "afterHash": "67fb677168af5793bb1b3fe17f97f19e6dfdc1ffc64a92b560bc84f2100abd60",
        "byteLength": "237813",
        "rowCount": "392",
        "requestId": "047e5ce3-d31b-4a51-bc19-002e344da830"
      },
      "hashBound": true,
      "byteLengthBound": true
    },
    "readiness.xlsx": {
      "purpose": "rc-g12-2026-12-16-1256-b953603e-readiness-xlsx",
      "status": 200,
      "byteLength": 34373,
      "sha256": "19a42af290c7001285a175208273703c0afd7eb9420c05a5578aa20ffe2a0d43",
      "contentType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "contentDisposition": "attachment; filename=\"synthetic-legal-readiness.xlsx\"",
      "artifact": {
        "path": "C:\\Users\\scara\\lane-work\\uat-output\\g12-artifacts-2026-12-16-1256-b953603e\\readiness.xlsx",
        "sha256": "19a42af290c7001285a175208273703c0afd7eb9420c05a5578aa20ffe2a0d43",
        "byteLength": 34373
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": "n/a-binary-format"
      },
      "auditRowCount": 1,
      "audit": {
        "afterHash": "19a42af290c7001285a175208273703c0afd7eb9420c05a5578aa20ffe2a0d43",
        "byteLength": "34373",
        "rowCount": "392",
        "requestId": "1a766d1a-797a-407e-bd2d-6b7098f11f75"
      },
      "hashBound": true,
      "byteLengthBound": true
    },
    "readiness.pdf": {
      "purpose": "rc-g12-2026-12-16-1256-b953603e-readiness-pdf",
      "status": 200,
      "byteLength": 25165,
      "sha256": "387665e33a301398b7a6cdf15c00865811d09a312d97ab27db69e91eb5f31c1a",
      "contentType": "application/pdf",
      "contentDisposition": "attachment; filename=\"synthetic-legal-readiness.pdf\"",
      "artifact": {
        "path": "C:\\Users\\scara\\lane-work\\uat-output\\g12-artifacts-2026-12-16-1256-b953603e\\readiness.pdf",
        "sha256": "387665e33a301398b7a6cdf15c00865811d09a312d97ab27db69e91eb5f31c1a",
        "byteLength": 25165
      },
      "scan": {
        "secretsShaped": false,
        "productionClaims": false,
        "realHostnames": false,
        "boundaryLanguage": "n/a-binary-format"
      },
      "auditRowCount": 1,
      "audit": {
        "afterHash": "387665e33a301398b7a6cdf15c00865811d09a312d97ab27db69e91eb5f31c1a",
        "byteLength": "25165",
        "rowCount": "392",
        "requestId": "74e265fd-9790-489d-905a-85e8a8c5ff4f"
      },
      "hashBound": true,
      "byteLengthBound": true
    },
    "audit.csv": {
      "purpose": "rc-g12-2026-12-16-1256-b953603e-audit-csv",
      "status": 200,
      "byteLength": 10350,
      "sha256": "ff6fe023056825376329fb7bef8c19b016d7a6fa4681e9b8f09d347dbd9080ba",
      "contentType": "text/csv",
      "contentDisposition": "attachment; filename=\"synthetic-legal-audit.csv\"",
      "artifact": {
```

## Screenshots / artifacts

(artifact paths and sha256 values are recorded in the output JSON artifacts block where produced)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.