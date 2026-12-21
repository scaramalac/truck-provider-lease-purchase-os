# Atlas — scanner×harness interaction pre-check: composed scanner independently verified green
**Date:** 2026-12-20 · **Lane:** atlas · **Class:** pre-assembly independent corroboration (ruling item 4 is the assembler's verification duty; this is an independent replication from the harness-mutation lane — the files the scanner will scan are mine)
## 1. Why this pre-check
Heavy validation runs the harness scanner at the exact assembled commit. Two scanner patches in the batch (UH-006, UH-019) mutate scanner expectations, and MY Track B.1 repairs mutated the scanned harness surface (EG structural-capture integration, IW2). The interaction — patched scanner vs. repaired harness — is exactly the kind of cross-lane coupling where independent replication is cheap and the failure cost is a red heavy-validation at the landing boundary.
## 2. Pre-patch baseline (expected failures, machine-reproduced)
Current canon scanner against current harness bytes: **5 findings, exactly the classes the batch patches resolve**:
- UH-006 ×3 — `run-uat-core-chain.mjs`, `run-uat-exec-chain.mjs`, `run-uat-mgmt-chain.mjs`: wrapper shims never invoke beginUatRun (mode-shim delegation class — the UH-006 patch's target)
- UH-019 ×2 — `exec-eg-all-v2.mjs`, `exec-eg-contractor-probes.mjs`: "surface classification does not recognize contractor-portal access-boundary language" — the scanner regex tests for keyword-era classification residue that my zero-keyword structural repairs **intentionally eliminated**. The UH-019 patch is explicitly migration-of-enforcement to the post-migration semantic addresses (measurementBasis marker in driver, `contractor_boundary_structural` assertion in emission), authored after my integration stabilized — confirmed coordinated.
## 3. Independent composed-scanner verification (scratch, zero canon mutation)
Method: scratch dir, patches applied in sequence (both apply cleanly — order-independence corroborated at apply level), composed scanner run against a byte-copy of the exact current harness tree:
```
UAT harness scan clean: 19 checks ran (UH-001..UH-019) over canonical harness - green run is non-vacuous
```
**Result: composed scanner fully green against exact current harness bytes** — corroborates code-health's composed-green verification independently. The scanner-repair / machinery-repair coupling is consistent: enforcement follows the post-migration semantics at their actual locations.
## 4. Caveats stated honestly
- Scratch replication, not the assembler's byte-exact assembly — ruling item 4 verification at exact assembled commit remains the binding gate.
- Harness bytes frozen as of this check; any further harness mutation (none planned — Track B.1 atlas scope closure-complete) would require re-verification.
- The pre-patch 5-finding reproduction also confirms the scanner is non-vacuous on current bytes — it does fire, so the composed green is a discriminating result, not a scanner that passes everything.
