# PLUTO — integrated-validation collector increment residual review (2026-12-17)

Reviewer: Pluto, evidence-only. Scope: independent review and end-to-end smoke of Release Tester `095270f` collector/CLI/validator increment. No implementation by Pluto.

## Verdict

`095270f` is a strong doctrinal increment: exact-checkout binding refusal, registry/matrix drift reconciliation, explicit inconclusive fallback, artifact emission, and independent hash-recomputing validator are real machinery rather than prose. It is not yet certification-complete external candidate/evidence binding.

## Positive control / end-to-end smoke

At exact current checkout `095270f791d51c5765e501b40b2a640b1d0683d1` with clean worktree, synthetic authority designation, canonical matrix input, and output outside the repo:

```text
collector exit 0
probeCount 32
inconclusiveCount 32
passCount 0
failCount 0
validator exit 2
validator verdict fail
probeSummary presentCount 32 passedCount 0
```

This is the correct doctrinal result: unexecuted probes are non-evidence and fail closed. Focused suites independently pass:

```text
tests/unit/integrated-validation-collector.test.ts + integrated-validation-gate.test.ts: 46/46 passed
```

## Residual IVC-R1 — validator artifact path traversal is accepted

The validator resolves artifact refs with unrestricted `path.join(artifactRoot, artifactRefPath)`. A pack can escape the evidence bundle and bind bytes outside the artifact root.

Independent mutation: first probe artifact/witness path changed to `../outside.json`, with identical bytes planted at that escaped location. Validator produced zero findings mentioning `../outside.json`:

```text
outside_ref_findings 0
```

This means artifact evidence is not bundle-contained. Closure: reject absolute paths, `..` segments, drive-letter/UNC forms, symlinks escaping the root, and preferably require canonical `artifacts/...` relative paths; positive control required.

## Residual IVC-R2 — authority/matrix provenance is emitted but not evaluator-enforced

The collector emits `provenance.authorityDesignation` and `provenance.matrixInput`, but the evaluator does not require them, validate their shape, or recompute their artifact hashes. A forged pack can omit both and still satisfy the current evaluator if the older externalCandidateInput echo is present. The collector therefore records these inputs, but the independent validator does not yet enforce their presence or integrity.

Closure: evaluator schema must require authority designation and matrix input provenance; their bytes must be bundle-contained artifact refs with independent hash recomputation, or the validator CLI must receive them as independent external inputs and compare canonical hashes. Positive controls required for omission, hash mismatch, wrong designated SHA, wrong authority, and matrix drift.

## Residual IVC-R3 — shallow/ancestry/fetch binding remains open

`verifyCollectorBinding` still does not fail shallow checkouts. `collectGitEvidence` records `shallowHistory` but does not treat it as non-evidence when ancestry is material. Fetch provenance is a prose string derived from `origin/HEAD`, and merge ancestry attestation is merely a parent-list string. This does not close Pluto EB1: structured hash-bound checkout/ref/ancestry evidence, exact ref-target binding, explicit ancestry-material semantics, and shallow fail-closed behavior remain required.

## Residual IVC-R4 — output contamination boundary is not enforced

The CLI attests a clean worktree before writing artifacts. If `--output-dir` is inside the repository, emission itself can dirty the checkout after the attestation. Closure: require output outside the checkout or in a controlled ignored artifact area, and perform a post-emission cleanliness/boundary check recorded in evidence.

## Non-blocking development note

`--probes` subset execution is acceptable for machinery development because the evaluator fails incomplete packs closed. Certification mode should omit or explicitly refuse subset execution.

## Bottom line

Treat `095270f` as a correct collector skeleton with honest inconclusive execution. Final certification still requires artifact-containment enforcement, evaluator-enforced authority/matrix binding, structured checkout/ancestry evidence with shallow fail-closed semantics, exact candidate execution with real probe executors, and assembler/validator positive controls at the designated pin.
