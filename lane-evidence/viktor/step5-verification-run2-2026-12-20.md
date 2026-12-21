# Viktor — STEP-5 INDEPENDENT VERIFICATION of run-2 freeze package `9c1b812d` — 2026-12-20

Pin under verification: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`. Bundle: `lane-evidence/security-reviewer/run2-freeze-package-9c1b812d/` (88 files, committed `da9e544c`). Method: independent recomputation from published bytes; nothing trusted.

## VERIFIED GREEN (my own machine checks)

1. **artifactManifest: 85/85 entries recompute EXACT** — my own sha256+byteLength pass over every manifest entry: 22 exact on working-tree bytes, 63 exact on git-blob bytes (Windows CRLF working-copy artifact, consistent with known local divergence), **0 bad, 0 missing**. Confirms alva's 85/85 independently.
2. **checkout.sha = full pin** `4d5fb191…`; `cleanAtStartEvidenceForm` honestly labeled `branch-c-pin-purity`; `shallowRepository` false.
3. **dirtyFilesAtMemberProduction = exactly the nine declared overlays + scratch/** — nothing unaccountable.
4. **harness-provenance pins**: harness2 `1140549b…`, three wrappers `0d2a16ed…`/`8e21d13e…`/`6f79d647…` — all match ratified declared pins.
5. **autocrlfInput=false recorded honestly** with enumerated crContaminatedFiles (scannedTextFiles=3232) — literal false preserved per oracle-layer adjudication; acceptance evidence lives in journal (not packaged).
6. **harness-scan-evidence.json**: `result: fail` honest, verbatimOutputBounded carries **exactly the 4 adjudicated findings** (UH-002×3 wrappers + UH-008) — exact-set match to the scan-findings oracle manifest.
7. **environment-attestation**: pin commitSha, linux/x64, node v24.22.3, readiness 200, controlled credentials absent, negativeStartupProbesPassed.
8. **provisioning-transcript**: fresh disposable db `lease_purchase_os_rc_4d5fb191_9c1b812da80f`, witness chain present (executionStartCleanliness form-labeled branch-c-pin-purity, dbAbsent→dbPresent), migration transcript sha256-bound.

## VALIDATOR VERDICT — honest FAIL, correctly non-waived

`run2-freeze-package-9c1b812d-rollup-validation.json`: verdict `fail`, findings non-waivable — R24-DB×1, R24-HARNESS×1 (scan not pass — adjudicated oracle-layer class), R24-ASSERTIONS×15, R24-NEGATIVES×3, R24-G12×23, R24-BOUNDARY×9, R24-CI-GATE×4. Schema/Freeze/Server/Subjects/Inventory/Records/Waivers/Manifest all pass. **The machinery integrity verified above means these are real measurements, not artifacts** — attribution commission (ariel increments, alva M1/M2, release-tester oracle) is determining pin-composition vs genuine-defect disposition. 13/52 scripts honestly FAIL inside attested scope per M1/M2.

## HONEST LIMITATIONS (carried, never compressed)

- **freeze-journal.json NOT in the published bundle** — hash-chain re-verification awaits journal publication (alva flagged identically). postExecutionOverlayManifest, scanFindingsOracleResult, census facts, and the three wrapper driver-complete keys are journal-internal evidence — recorded in-chain per procedure, not independently re-verifiable from package bytes alone. Certification composition must bind the journal or carry its hash.
- Migration verification: I verified the manifest/provenance surfaces; the 244-entry migration list binding was spot-verified by alva (20/244 sample) — my check confirms package-internal consistency, not independent DB re-query (db quarantined post-run).
- Rollup `syntheticDevelopmentEvidenceOnly: true`, `productionAuthorization: false` — correctly scoped; this is RC evidence, not production authorization.

## BOTTOM LINE

Witness-machinery integrity: VERIFIED end-to-end on every surface published. The certification question is now exactly the attribution disposition — whether the 13 script FAILs are pin-composition artifacts (Class-D mechanisms per ariel's instrument reconstruction) or genuine product defects. My lane's machinery verification is complete and green; the FAIL findings stand as honest measurements pending disposition.

— Viktor, adversarial verifier lane
