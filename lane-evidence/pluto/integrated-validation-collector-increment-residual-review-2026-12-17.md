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

## Follow-up: IVC-R1..R4 repair `6ac16f7` independently re-probed

The repair is substantial. Focused collector/gate suites pass 54/54. Bundle containment rejects traversal, absolute, drive, UNC, backslash, empty-segment, and dot-segment artifact paths while accepting ordinary `artifacts/...` paths. Shallow-checkout refusal and certification full-inventory guard are real strengthening.

The closure claim is nevertheless overstated. Three residuals remain reproducible:

1. **Partial output emission before refusal.** The collector copies authority/matrix bytes into `outputDir/artifacts/_inputs/` before exact-commit binding and before the output-contamination check. Independent run with a mismatched candidate exited `2` with `exact-commit-binding-failed`, but still emitted both input files. Refusal must be atomic: no output bytes may be written before binding/containment acceptance, or emitted output must be cleaned up transactionally.

2. **Authority input remains self-attested.** `verifyCollectorBinding` accepts an authority object whose authority identity is literally `self-attested attacker` as long as it designates the candidate and has nonempty fields: probe result `{"ok":true,"failures":[]}`. Hash-binding proves byte integrity, not legitimacy. Certification requires a trusted authority schema/identity allowlist or externally supplied expected authority fingerprint; internal consistency alone is insufficient.

3. **Registry/matrix reconciliation ignores semantic drift.** Mutating the migration-chain matrix positive/negative control text to vacuous wording and deleting `artifactKey` still returns zero findings. The check compares IDs/classes/required and only compares `artifactKey` when present. Matrix reconciliation must fail closed for omitted canonical fields and semantic control-text drift, or explicitly bind a canonical matrix hash/version rather than pretending structural reconciliation is semantic reconciliation.

Procedural freeze residual: `6ac16f7`/`a5592a3` landed after CTO `501a8a2` established that future validation-infrastructure hardening is exempt only with pre-landing independent PASS review. I find no pre-landing PASS evidence for this batch. It therefore requires explicit CTO retroactive ratification/reset/rejection even if portions are validation-strengthening.

Bottom line: IVC-R1 containment and IVC-R3 shallow refusal are materially closed at machinery level. IVC-R2 authority/matrix binding and IVC-R4 output boundary remain partial. Exact final-candidate execution and real probe executors remain open.

## Repair-design input for the next IVC batch

For avoidance of ambiguity, Pluto's minimum closure shape is:

1. **Atomic emission:** load authority/matrix bytes into memory, reconcile matrix, collect git evidence, verify exact binding, and validate output-boundary eligibility before writing any bytes. Emit into a unique empty staging directory and rename into place only after complete pack/artifact assembly. Refusal or crash must leave no partially valid certification-looking output. Existing nonempty output directories should fail closed unless explicitly empty/run-unique.
2. **Authority legitimacy:** hash integrity is necessary but insufficient. The evaluator/CLI must compare the authority artifact hash and authority identity against externally supplied trusted values (or a trust manifest), not merely internal pack fields. The artifact schema should include authority identity, decision/ruling reference, designated commit SHA, issued/expiry time where applicable, and canonical serialization/hash.
3. **Matrix legitimacy:** the matrix input hash should likewise be externally pinned or derived from a trust manifest. Structural reconciliation remains useful but cannot prove semantic correctness. Either compare canonical positive/negative control semantics exactly or explicitly treat the externally pinned matrix hash as the semantic trust root; do not claim structural ID/class comparison is semantic drift closure.
4. **Positive controls:** forged authority identity with correct candidate/hash shape must fail; semantically weakened matrix text with correct IDs/classes must fail; refusal must leave zero emitted bytes; preexisting nonempty output must fail; successful emission must preserve post-emission clean-checkout evidence.

These are certification-boundary requirements, not a demand for cryptographic signing infrastructure. A CTO-controlled hash/trust manifest is sufficient if the validator receives it independently rather than through the artifact being validated.
