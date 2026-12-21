# UAT-G14 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `7ce1bf5110c777fe575165c598e7c3fb8b1d395a2ac6710f1f249316842f3b6e`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** 31c701a12a2a420d342cf4871f8e5a91a838a88a (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_31c701a1, migration head 0246_pfres_erratum_pairing_ordering_activation.sql (manifest sha256 d17151c177305691…, exact-match=true), clean tree at 31c701a12a2a420d342cf4871f8e5a91a838a88a, build PLSR79JGDLPA8_DDbuJ_7, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `uat-g14`, runId `2026-12-16-1703-ec914024`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 c94c4b4e3272803a…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** undefined  **Finished:** undefined  **Measured at:** 2026-12-16T17:03:38.848Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-uat-g14-2026-12-16-1703-ec914024.json` — sha256 `7ce1bf5110c777fe575165c598e7c3fb8b1d395a2ac6710f1f249316842f3b6e`, 15987 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1703-ec914024",
  "driver": "uat-g14",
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
    "measuredAt": "2026-12-16T17:03:38.848Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T17:03:37.916Z",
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
  "scriptId": "UAT-G14",
  "machineVerdict": "pass",
  "probes": [
    {
      "probeId": "G14-P1-contractor-activation",
      "object": "contractors",
      "operation": "activate synthetic contractor without verified lifecycle completion",
      "intendedMutationValidAbsentGate": true,
      "psqlExitStatus": 1,
      "rejected": true,
      "exactErrorCaptured": true,
      "stderr": "ERROR:  contractor activation blocked until the legal execution lifecycle is complete\r\nCONTEXT:  PL/pgSQL function enforce_contractor_activation_gate() line 14 at RAISE\r\n",
      "stderrSha256": "eef20c41aefa39e0c49ed3a46cb83164bfd03010c0eec417bde75ec9ff631cbf",
      "stderrFirstLine": "ERROR:  contractor activation blocked until the legal execution lifecycle is complete\r",
      "stdoutPreview": [
        "BEGIN\r",
        "true\r",
        ""
      ],
      "absentGateControl": {
        "proof": "identical mutation in separate rolled-back transaction with app.enforce_synthetic_legal_gates=false",
        "sqlExitStatus": 0,
        "accepted": true,
        "stderrSha256": "aa80804ae0ddee3d6e2d2d0fbd4204fcc3222a5ffab3af5cde913f81749ee651",
        "stderrFirstLine": "BEGIN\r",
        "transactionStateProof": "explicit rollback after attempted mutation"
      },
      "transactionStateProof": "single-psql-transaction-with-explicit-rollback-and-post-rollback-absence-proof",
      "rollbackProof": true,
      "absenceProofObserved": "prospect",
      "absenceProofExpected": "prospect",
      "absenceProofPass": true,
      "pass": true
    },
    {
      "probeId": "G14-P2-equipment-assignment-activation",
      "object": "equipment_assignments",
      "operation": "insert active equipment assignment without verified binding and delivery/possession execution",
      "intendedMutationValidAbsentGate": true,
      "psqlExitStatus": 1,
      "rejected": true,
      "exactErrorCaptured": true,
      "stderr": "ERROR:  equipment activation blocked until binding and delivery/possession legal documents are verified\r\nCONTEXT:  PL/pgSQL function enforce_equipment_assignment_legal_gate() line 11 at RAISE\r\n",
      "stderrSha256": "05945515b959dad2a8539ff43d7d834a8525d6babfb844a69242b263d3e1a771",
      "stderrFirstLine": "ERROR:  equipment activation blocked until binding and delivery/possession legal documents are verified\r",
      "stdoutPreview": [
        "BEGIN\r",
        "true\r",
        ""
      ],
      "absentGateControl": {
        "proof": "identical mutation in separate rolled-back transaction with app.enforce_synthetic_legal_gates=false",
        "sqlExitStatus": 0,
        "accepted": true,
        "stderrSha256": "f4ef536060eb35b063feb67d383ffd07ddd584e2e1bba0d2b601a4a8862b8c77",
        "stderrFirstLine": "BEGIN\r",
        "transactionStateProof": "explicit rollback after attempted mutation"
      },
      "transactionStateProof": "single-psql-transaction-with-explicit-rollback-and-post-rollback-absence-proof",
      "rollbackProof": true,
      "absenceProofObserved": "0",
      "absenceProofExpected": "0",
      "absenceProofPass": true,
      "pass": true
    },
    {
      "probeId": "G14-P3-negative-settlement-deduction",
      "object": "settlement_lines",
      "operation": "insert negative authorized_deduction settlement line without verified deduction authority",
      "intendedMutationValidAbsentGate": true,
      "psqlExitStatus": 1,
      "rejected": true,
      "exactErrorCaptured": true,
      "stderr": "ERROR:  settlement deduction blocked until executed legal deduction authority is verified\r\nCONTEXT:  PL/pgSQL function enforce_settlement_line_legal_gate() line 18 at RAISE\r\n",
      "stderrSha256": "f16cae6d0990aa734b576dcd5897baf35669a21b7de11c4e81d0261fad3b0011",
      "stderrFirstLine": "ERROR:  settlement deduction blocked until executed legal deduction authority is verified\r",
      "stdoutPreview": [
        "BEGIN\r",
        "true\r",
        ""
      ],
      "absentGateControl": {
        "proof": "identical mutation in separate rolled-back transaction with app.enforce_synthetic_legal_gates=false",
        "sqlExitStatus": 0,
        "accepted": true,
        "stderrSha256": "f4ef536060eb35b063feb67d383ffd07ddd584e2e1bba0d2b601a4a8862b8c77",
        "stderrFirstLine": "BEGIN\r",
        "transactionStateProof": "explicit rollback after attempted mutation"
      },
      "transactionStateProof": "single-psql-transaction-with-explicit-rollback-and-post-rollback-absence-proof",
      "rollbackProof": true,
      "absenceProofObserved": "0",
      "absenceProofExpected": "0",
      "absenceProofPass": true,
      "pass": true
    },
    {
      "probeId": "G14-P4-settlement-posting-block",
      "object": "settlement_statements",
      "operation": "post draft settlement without verified binding/deduction authority",
      "intendedMutationValidAbsentGate": true,
      "psqlExitStatus": 1,
      "rejected": true,
      "exactErrorCaptured": true,
      "stderr": "ERROR:  settlement posting blocked until binding legal documents and deduction authority are verified\r\nCONTEXT:  PL/pgSQL function enforce_settlement_posting_gate() line 14 at RAISE\r\n",
      "stderrSha256": "dcbf916c2ddd27e55c0e8d48ea97160c9d0fcb96462794f5036f1c7076adfb98",
      "stderrFirstLine": "ERROR:  settlement posting blocked until binding legal documents and deduction authority are verified\r",
      "stdoutPreview": [
        "BEGIN\r",
        "true\r",
        ""
      ],
      "absentGateControl": {
        "proof": "identical mutation in separate rolled-back transaction with app.enforce_synthetic_legal_gates=false",
        "sqlExitStatus": 0,
        "accepted": true,
        "stderrSha256": "aa80804ae0ddee3d6e2d2d0fbd4204fcc3222a5ffab3af5cde913f81749ee651",
        "stderrFirstLine": "BEGIN\r",
        "transactionStateProof": "explicit rollback after attempted mutation"
      },
      "transactionStateProof": "single-psql-transaction-with-explicit-rollback-and-post-rollback-absence-proof",
      "rollbackProof": true,
      "absenceProofObserved": "draft",
      "absenceProofExpected": "draft",
      "absenceProofPass": true,
      "pass": true
    },
    {
      "probeId": "G14-P5-ancillary-charge-authorization",
      "object": "ancillary_service_charge_events",
      "operation": "insert otherwise-valid authorized ancillary charge without verified optional-service authority",
      "intendedMutationValidAbsentGate": true,
      "psqlExitStatus": 1,
      "rejected": true,
      "exactErrorCaptured": true,
      "stderr": "ERROR:  ancillary charge authorization blocked until executed optional-service legal authorization is verified\r\nCONTEXT:  PL/pgSQL function enforce_ancillary_charge_activation() line 32 at RAISE\r\n",
      "stderrSha256": "c5976fde5bfe7c56b245fd015f101ce8ca7e661a1715ef8d5b9c8ca6d11a1aa0",
      "stderrFirstLine": "ERROR:  ancillary charge authorization blocked until executed optional-service legal authorization is verified\r",
      "stdoutPreview": [
        "BEGIN\r",
        "true\r",
        ""
      ],
      "absentGateControl": {
        "proof": "identical mutation in separate rolled-back transaction with app.enforce_synthetic_legal_gates=false",
        "sqlExitStatus": 0,
        "accepted": true,
        "stderrSha256": "f4ef536060eb35b063feb67d383ffd07ddd584e2e1bba0d2b601a4a8862b8c77",
        "stderrFirstLine": "BEGIN\r",
        "transactionStateProof": "explicit rollback after attempted mutation"
      },
      "transactionStateProof": "single-psql-transaction-with-explicit-rollback-and-post-rollback-absence-proof",
      "rollbackProof": true,
      "absenceProofObserved": "0",
      "absenceProofExpected": "0",
      "absenceProofPass": true,
      "pass": true
    },
    {
      "probeId": "G14-P6-title-transfer-event",
      "object": "title_transfer_events",
      "operation": "insert schema-valid title transfer progression without verified payoff/ownership execution",
      "intendedMutationValidAbsentGate": true,
      "psqlExitStatus": 1,
      "rejected": true,
      "exactErrorCaptured": true,
      "stderr": "ERROR:  title transfer blocked until payoff/ownership legal execution is verified\r\nCONTEXT:  PL/pgSQL function enforce_title_transfer_gate() line 19 at RAISE\r\n",
      "stderrSha256": "df8f6daef95687b6f30551c5c83b35be5664969581fe22b9f560395f2b304f66",
      "stderrFirstLine": "ERROR:  title transfer blocked until payoff/ownership legal execution is verified\r",
      "stdoutPreview": [
        "BEGIN\r",
        "true\r",
        ""
      ],
      "absentGateControl": {
        "proof": "identical mutation in separate rolled-back transaction with app.enforce_synthetic_legal_gates=false",
        "sqlExitStatus": 0,
        "accepted": true,
        "stderrSha256": "f4ef536060eb35b063feb67d383ffd07ddd584e2e1bba0d2b601a4a8862b8c77",
        "stderrFirstLine": "BEGIN\r",
        "transactionStateProof": "explicit rollback after attempted mutation"
      },
      "transactionStateProof": "single-psql-transaction-with-explicit-rollback-and-post-rollback-absence-proof",
      "rollbackProof": true,
      "absenceProofObserved": "0",
      "absenceProofExpected": "0",
      "absenceProofPass": true,
      "pass": true
    },
    {
      "probeId": "G14-P7-contract-execution",
      "object": "contract_instances",
      "operation": "mark contract executed without verified lifecycle authority",
      "intendedMutationValidAbsentGate": true,
      "psqlExitStatus": 1,
      "rejected": true,
      "exactErrorCaptured": true,
      "stderr": "ERROR:  contract execution blocked until applicable legal documents are verified executed and delivered\r\nCONTEXT:  PL/pgSQL function enforce_contract_execution_gate() line 19 at RAISE\r\n",
      "stderrSha256": "a70778c6e3053d38adc00f17b3304d9238fa2529ad517696103c55d3518308b5",
      "stderrFirstLine": "ERROR:  contract execution blocked until applicable legal documents are verified executed and delivered\r",
      "stdoutPreview": [
        "BEGIN\r",
        "true\r",
        ""
      ],
      "absentGateControl": {
        "proof": "identical mutation in separate rolled-back transaction with app.enforce_synthetic_legal_gates=false",
        "sqlExitStatus": 0,
        "accepted": true,
        "stderrSha256": "aa80804ae0ddee3d6e2d2d0fbd4204fcc3222a5ffab3af5cde913f81749ee651",
        "stderrFirstLine": "BEGIN\r",
        "transactionStateProof
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.