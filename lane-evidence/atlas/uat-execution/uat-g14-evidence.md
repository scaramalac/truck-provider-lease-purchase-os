# UAT-G14 execution evidence

**Authority:** render_only — this markdown is a rendering of the machine output JSON and carries no verdict authority. The authoritative RC-G24 record is the schema-versioned machine output JSON referenced below (sha256 `7242d4b13fe0bba6228bf5146133043abcd870420a746050d63d891e72484377`). Disposition adjudication is the rollup consumer's function, computed from structured machine fields — never from this document.
**Commit under test:** e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250 (measured at execution time; tree state clean)
**Environment:** lease_purchase_os_rc_e8b65f1f, migration head 0245_pf_res_posting_activation_lifecycle_repair.sql (manifest sha256 628fd8263eb53476…, exact-match=true), clean tree at e8b65f1f95e5cc2643fe5088fa09ea5d8eab9250, build UKXonuORTZiYPFSbZ4Xlj, http://127.0.0.1:3110, node v24.15.0, playwright 1.65.2, win32/x64
**Run:** driver `exec-g14-v2`, runId `2026-12-16-1620-211afd5c`
**Preflight:** passed=true, mutating=true, synthetic canary=pass, server attestation sha256 68a3fb5ba43e6307…
**Executor:** atlas lane automated harness + manual review of rendered output (synthetic/nonproduction)
**Started:** undefined  **Finished:** undefined  **Measured at:** 2026-12-16T16:20:20.919Z

## Observed vs expected



## Raw observations

Full driver output JSON: `out-exec-g14-v2-2026-12-16-1620-211afd5c.json` — sha256 `7242d4b13fe0bba6228bf5146133043abcd870420a746050d63d891e72484377`, 16029 bytes.
The complete untruncated observation record is the hash-referenced output JSON retained in the run output directory; below is a compact structured extract.

```json
{
  "schemaVersion": "uat-harness-v2-run/1",
  "runId": "2026-12-16-1620-211afd5c",
  "driver": "exec-g14-v2",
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
    "measuredAt": "2026-12-16T16:20:20.919Z"
  },
  "preflight": {
    "mutating": true,
    "checkedAt": "2026-12-16T16:20:20.303Z",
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
      "sha256": "68a3fb5ba43e630764702fb7dbab7faf72e1f3e6e0e1f04c4b0016ae3603fbbf"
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
        "stderrFirstLine":
```

## Screenshots / artifacts

(package-relative artifact paths with sha256/byteLength bindings are recorded in the output JSON artifactInventory and per-probe artifact blocks)

## Boundary

Synthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.