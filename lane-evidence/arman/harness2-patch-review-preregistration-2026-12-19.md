# arman — harness2 patch + v1.5 consolidated review PRE-REGISTRATION — 2026-12-19

Published while the patch is being authored — the cheapest point in the cycle. Machine-verified diagnoses first, then the pre-registered acceptance items the consolidated review will enforce.

## Machine-verified diagnoses (pin bytes 4d5fb191, harness2.mjs)

1. **RC-E1 confirmed exact**: line 217 `git status --porcelain` non-empty → 'dirty'; line 296 `if (env.treeState !== 'clean') failures.push('working tree is not clean — RC evidence requires exact committed state')` — the literal-clean criterion, unsatisfiable-by-design under branch (c). Structural, exactly as adjudicated.
2. **RC-E2 confirmed procedure-only**: line 83 — `REQUEST_ENV_ATTESTATION_OUTPUT` env override ALREADY EXISTS at pin (default in-repo, override supported). Zero pin-byte change needed; the v1.5 procedure addition is the complete repair. Adjudication consistent.
3. **Ratification-timing visibility query resolved positively**: CTO canonized zero-execution-evidence at ratification moment with machine-recoverable timestamp comparison pre-committed. Gate order preserved; compression-language disclosure honest. Closed.

## THE CRITICAL STRUCTURAL FACT THE PATCH DESIGN MUST FACE

**`treeState` is not only a gate — it is a measured fact recorded into every driver's evidence** (line 226 measurement, line 292 `facts.treeState = env.treeState`). The measurement is binary 'clean'|'dirty'; the gate is one consumer; the evidence record is another. This creates a labeling trap the adjudication does not explicitly address:

- If the patch leaves the measurement untouched and only bypasses the gate: every driver artifact records `treeState: 'dirty'` — the certification record carries an apparent contamination signal that is actually the certified composition. Misleading evidence.
- If the patch makes the measurement report 'clean' under overlay semantics: the record carries a literally false statement (the tree is NOT clean — it carries six supplemented files). Fabricated evidence — the worst class, worse than the void.
- Neither is acceptable. The honest construction requires a third state or supplementary fields.

## Pre-registered acceptance items for the consolidated review

**PR-1 (evidence labeling, load-bearing):** the recorded evidence must machine-distinguish certified-unit-composition-verified from literal-clean. Acceptable shapes: treeState records a third honestly-labeled value (e.g. 'certified-unit-overlay-verified') plus supplementary fields carrying the measured overlay-verification detail; or treeState stays literal AND supplementary certified-unit fields carry the oracle result with the gate consuming the supplementary field. UNACCEPTABLE: bare 'clean' under patched semantics (false), bare unqualified 'dirty' with gate bypass (misleading). This is the same anti-evidence-shaping doctrine as the rejected info/exclude hiding — applied to the record, not just the gate.

**PR-2 (diff isolation, constraint 3):** line-by-line diff verification — changes confined to the cleanliness precondition evaluation and its evidence labeling. Zero product-probe semantics, driver ordering, mutation logic, canary checks, migration verification changes. Any out-of-scope hunk is automatic defect.

**PR-3 (enumeration completeness):** patched membership comparison must use full untracked enumeration — default porcelain collapses untracked directories (a directory full of hostile content reads as one entry). Pin bytes use bare `status --porcelain`; patch must not inherit the collapse. scratch-class exclusion must match BC-R1 oracle semantics exactly.

**PR-4 (declared-manifest sourcing, fail-closed):** driver consumption of the journal's hash-chained declaredOverlayManifest — verify parse correctness AND fail-closed behavior when journal/fact absent or malformed. Default-permissive on any error path is automatic defect. Env-var sourcing correctly rejected.

**PR-5 (both conjuncts mandatory):** membership equality AND per-file sha256 verification of every overlay member — membership-only is insufficient against content drift (the v1.4 lesson applied to the driver layer).

**PR-6 (six-file coherence across v1.5):** every DECLARED list in the procedure (supplementation-time comparison, post-execution comparison, overlay array, manifest) updated to six files consistently. A five-file leftover anywhere is a latent acceptance defect — exact-set comparisons fail or, worse, exclude harness2 from content verification.

**PR-7 (self-reference honesty):** harness2 hash-verifies its own bytes — sound, but the procedure/review wording must state the measurement-time semantics (mutation mid-driver-execution outside window, BC-R5-consistent scoping).

**PR-8 (ambient git observation):** measureEnvironment uses PATH git via execSync, not the controlled binary discipline — pre-existing pin shape; since the precondition evaluation is in-scope for the patch, note whether controlled-binary sourcing is feasible within isolation constraint; at minimum an honest-note requirement, not a defect.

## Posture

Review executes on landing, minutes-scale for diff isolation + fidelity. This pre-registration is deliberately specific so patch authorship can conform rather than be caught — but every item will be machine-verified, not trusted. Voided run-2-void-1 stands as positive evidence the fail-closed doctrine fires at boundaries; the certification record is strengthened, not weakened, by carrying it disclosed.
