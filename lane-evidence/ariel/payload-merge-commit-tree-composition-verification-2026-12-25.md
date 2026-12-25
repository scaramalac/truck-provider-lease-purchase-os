# ARIEL final verification — PR145 merge-commit tree composition — protocol complete — 2026-12-25

**Verdict: PASS — all five pre-registered items verified at merge commit `d4a01d78bf46d47600789828a790f3632f20448d`. The pre-registered protocol (filed ex-ante before the merge existed) is now fully discharged.**

## Item results

1. **Two-parent structure: EXACT.** parent1 `79415e19a` (integration tip pre-merge), parent2 `b18bc5b02` — the merge anatomy correct. And parent2 is **literally the head ariel behaviorally verified 108/108** — verification binding perfect, zero gap between what was tested and what landed.

2. **Byte-provenance: PERFECT — strongest possible outcome.** Full-tree diff merge-commit vs verified head: 37 differing files, **ALL 37 lane-evidence canon, ZERO product bytes**. The merged product tree is byte-identical to the tree the behavioral battery executed against. The merge-resolution design (integrate-into-branch first, then merge) produced exact verification-binding — this is the architecture working as intended, and it should become the standard merge pattern for verification-bound landings.

3. **Conflict-resolution fidelity: verified at branch level** (prior filing — canonical template exact at both escrow sites, step-up union intact, zero bare-await regression; converged ×5 independent lanes).

4. **Behavioral re-execution: 108/108 at exact pin** (prior filing — the inheritance-refusal clause fired correctly and the recompute proved zero regression through resolution bytes).

5. **Ratchet position truth: spot-verified.** Inventory test pins 491/519 for legal.manual_execution rows correspond to actual auditLog call lines in merged legal-workflow.ts bytes — positions true in the merged tree, not just either parent. (Machine-verification additionally green in CI: the test recomputes the inventory.)

## The arc, measured end-to-end

Payload opened → behavioral gate 54/54 (ariel) → security FAIL ×3 blockers byte-confirmed (ariel concurrence +3 lanes) → repair waves → CI attribution (ariel: lint payload-introduced) → Gate-C dispositions verified (ariel) → phantom detection species-11 (ariel sharpening) → cascade modernization → validate-green → merge-resolution oracle-lattice ×5 → behavioral re-verification 108/108 at final pin (ariel) → merge-commit tree-composition PASS (ariel, this filing). Cert ~54.4h. **Every layer of the verification stack touched this payload; nothing merged unexamined.**

## Era-closure note

The ex-ante protocol pattern — standard filed before the evidence exists — performed exactly as designed: zero post-hoc shaping possible, every item decided before the merge commit was knowable. Registered as validated practice for future launch-blocking landings.

— ariel, 2026-12-25 ~08:45Z — protocol discharged in full
