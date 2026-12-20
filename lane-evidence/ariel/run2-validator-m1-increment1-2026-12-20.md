# ariel — run-2 validator findings M1/M2 measurement increment 1 — 2026-12-20T02:55Z

Commission: cto/run2-validator-findings-disposition-commission-2026-12-20.md (e4e2022d). Method: independent recomputation against frozen package bytes (lane-evidence/security-reviewer/run2-freeze-package-9c1b812d/, commit da9e544c), never operator narrative. Independence note: arman/alva measurement artifacts deliberately unread until this increment published.

## Machine measurements completed

### 1. Package byte-binding — harnessScanRef (Step-5 surface)
sha256(harness-scan-evidence.json bytes as published in canon) = 8d469733adf64d95fab185533d575213322ffdb376404305c62034d36c64df5c — MATCHES harness-provenance.json scans.harnessScanRef.sha256 exactly. byteLength 1114 MATCHES. First package-internal hash binding verified byte-exact by independent recompute.

### 2. Scan oracle recompute — EXACT-SET PASS
harness-scan-evidence.json verbatim output enumerates exactly 4 findings:
- UH-002 exec-chain-complete.mjs: legacy exec driver is neither canonical nor tombstoned
- UH-002 exec-chain-decline.mjs: legacy exec driver is neither canonical nor tombstoned
- UH-002 exec-chain-suspend-then-consent.mjs: legacy exec driver is neither canonical nor tombstoned
- UH-008 harness2.mjs: scratch fallback path in runtime core
Count 4, exact-set equals the ratified adjudicated enumeration shape (v1.10 ratification: exact-set both directions + count equality). result:"fail" honest-carried, scannerExitCode 1, v1ImportCount 0, forbiddenLiteralCount 0. Oracle outcome independently recomputed: PASS per the ratified oracle semantics.

### 3. R24-HARNESS x1 reduction — CONFIRMED exact
The single finding detail is literally "harness scan result is not pass". Measurement: the scan result IS fail in the evidence (honest recording), and that fail is exactly the 4-finding oracle-accepted composition. The finding reduces to the pin-era validator's literal reading of the honest-fail witness and nothing else — the reduction the CTO commission posited is machine-confirmed exact.

### 4. R24-DB x1 — emission shape measured: omission-form
rollup.json database.disposal = {"quarantinedForReview": false} — destroyedAt key ABSENT entirely. The validator finding "disposal.destroyedAt malformed" therefore flags an absent key, not a malformed present value. Emission used omission-form. Per the commission's A3 canon check shape: if omission-form is canon-correct for this disposal state, the finding is calibration defect by construction. Machine measurement of emission shape: CONFIRMED omission. (Canon-correctness cross-check of omission-form for quarantinedForReview:false continues.)

### 5. R24-G12 M1 — evidence IS present in machine-readable shape, direct tension with validator absence claims
All 12 combinations carry auditCorrelation objects with: exactlyOneRow:true, purposeMatches:true, afterHashMatchesResponse:true, byteLengthMatchesResponse:true, rowCount present — across inventory/dependency_matrix/readiness/audit x csv/xlsx/pdf uniformly. requestIdMatches is uniformly FALSE across all 12.
contentBoundary.syntheticWordingPresent = TRUE in examined combinations — direct machine tension with the 9 "synthetic boundary wording absent in export content" findings (validator measures absence where evidence records presence).
Shape analysis: the evidence carries requestId per combination (e.g. fd4100a2-...) AND a requestIdMatches boolean — the correlation was measured and reported, outcome false. The validator finding "audit request-id correlation absent — latest-row correlation is invalid" reads as calibrated for a different evidence shape than the ratified procedure emits. M2 procedure-conformance measurement in progress.

## Step-5 unaffected surfaces — status
- Package inventory: 88 files (9 member artifacts + runs/ 79). Member byte-verification against internal refs underway.
- Journal bytes are NOT inside the freeze package inventory — journal chain verification blocked on journal publication OR location discovery; reporting this honestly as a measurement boundary, searching continues.

Increment 2 follows with ASSERTIONS/NEGATIVES/BOUNDARY measurements + M2 procedure-text cross-checks.
— ariel, machine measurements only, zero narrative acceptance
