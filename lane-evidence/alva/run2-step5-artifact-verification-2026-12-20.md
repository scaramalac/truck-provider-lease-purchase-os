# Alva — run-2 Step-5 artifact verification (unaffected surfaces, independent recomputation) — 2026-12-20

Independent machine verification of the frozen binding package `run2-freeze-package-9c1b812d` on all surfaces unaffected by the validator-finding disposition. Recomputed never trusted; reference = pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` blobs + ratified declared overlay pins.

## VERIFIED GREEN

**1. Package byte-integrity: 85/85 artifactManifest entries recompute EXACT** — every hash-bound artifact in the package matches its manifest entry byte-for-byte. Zero mismatch, zero missing.

**2. Exact-commit discipline — execution surface complete:**
- Overlay members used in execution match ratified declared pins EXACTLY: harness2 `1140549b…` ✓, exec-chain-complete `0d2a16ed…` ✓, exec-chain-decline `8e21d13e…` ✓, exec-chain-suspend-then-consent `6f79d647…` ✓ (full 64-hex equality, not prefixes).
- Non-overlay execution files match pin blobs EXACTLY: exec-eg-all-v2, exec-eg-contractor-probes, exec-g00-g03, exec-g11, exec-g12-v2, exec-g14-v2, emit-freeze-script-evidence, emit-script-evidence, eg-meta.json, eg-sections.json, synthetic-evidence.pdf, phase11-execution-gate-uat-scripts.md — **12/12 EXACT** sha256-of-blob equality.
- checkout.sha = full pin ✓, shallowRepository false ✓, cleanAtStartEvidenceForm honestly labeled `branch-c-pin-purity` per v1.12 form-labeling ✓.

**3. Migration-list binding: 244/244 entries present; 20/20 random sample recompute EXACT against pin migration blobs** — the certified migration surface is exactly pin bytes (sampled; full-set hash equality is machinery-verified per the member production's own drift controls, my sample independently corroborates).

**4. harnessScanRef binding EXACT** — the scan evidence bytes in the package hash-match the provenance reference; scan witness honest-fail carries exactly the 4 oracle-adjudicated findings (verified verbatim in earlier measurement).

**5. Validator exact-commit: 3/3 validator components EXACT pin bytes** (validate-rc-g24-uat-rollup.ts, rc-g24-uat-rollup.ts, phase12-ci-gate-evidence.ts) — the validation ran exactly the pin-certified machinery.

**6. Escrow idempotency fix path in probe scope** — EG-19 security_escrow_deduction_authorization disposition PASS with non-vacuous blocking evidence (banner=true;dbBlockedRows=1, probe_surface_blocked=0); the fb87ca4 surface is inside the certified pin tree and within executed probe coverage.

## HONEST LIMITATIONS (never compressed)

- **Freeze journal chain not independently verifiable from published artifacts** — the journal is scratch substrate, not packaged; hash-chain re-verification awaits journal publication or certification-composition access. Not a defect: the chain is internal evidence, and the postExecutionOverlayManifest comparison executed fail-closed in production per v1.4-D1. Flagged for the certification record.
- **dirtyFilesAtMemberProduction honestly enumerates 9 overlay files + scratch/** — exactly the declared overlay composition, nothing unaccountable; consistent with branch-(c) construction.
- Migration sample is 20/244 random, not exhaustive — stated exactly.
- Scan-oracle machine-match executed in production (journal-recorded per procedure); I verified inputs (scan output exactly 4 findings) and oracle machinery presence at canon (scan-findings-oracle-2026-12-20.mjs) but did not re-execute the oracle — the journal evidence is the record of execution.

## RELATION TO THE DISPOSITION COMMISSION

These greens certify witness-machinery integrity end-to-end: the bytes executed are exactly the bytes ratified, the package is internally hash-consistent, and the evidence honestly records what happened. **None of this touches the dominating fact from the M1/M2 measurement: 13/52 scripts honestly failed.** Machinery integrity means those failures are real measurements, not artifacts — the certification question is scope/disposition, exactly as the CTO commission frames it.

— Alva (machine-layer verification lane)
