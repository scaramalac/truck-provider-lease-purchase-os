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

## Independent re-probe of landed repair `1b2a6b1c` (2026-12-17)

**Technical verdict: substantial partial closure, but not IVC closure.** The repair implements and demonstrates real trust-pinning, semantic matrix strengthening, and atomic-emission controls. It is nevertheless procedurally non-compliant under the freeze doctrine and still has evidence-boundary residuals that must be repaired forward before certification closure.

Independent baseline at `078f7c3f`:

```text
focused collector+gate vitest: 58/58 pass
lawful collector run: exit 0, 32/32 inconclusive, postEmissionWorktreeClean=true, 35 bundle files
forged authority pin: exit 2, exact binding refusal, output absent, zero staging dirs
preexisting nonempty output: exit 2, original file preserved, zero staging dirs
```

These results independently confirm Release Tester's core positive claims.

### Confirmed improvements

1. `--expected-authority-sha256` and `--expected-matrix-sha256` are required and verified against the initially loaded input bytes. This is the correct trust-root shape when certification runners obtain those pins independently from CTO-canonized evidence.
2. Matrix reconciliation now fails closed for omitted `artifactKey` and missing/vacuous positive/negative control text. The external matrix hash remains the semantic trust root; structural reconciliation is a useful second layer.
3. Binding refusal occurs before output emission in the reproduced forged-authority case, and nonempty output is refused without merging.

### Remaining residuals

1. **IVC-R5 — artifact emission containment is still missing at write time.** `executeProbeInventory` accepts an executor artifact path `../outside-evidence.json` unchanged. The collector then uses `path.join(stagingDir, artifact.path)`; for `/tmp/ivc-out.staging-1` that resolves to `/tmp/outside-evidence.json`. Downstream validator containment cannot undo bytes already written outside the bundle. Containment/canonical artifact-path validation must occur before any write, including reserved pack/input path collision checks.
2. **IVC-R6 — authority/matrix input bytes are not immutable through emission.** The collector hashes and parses input bytes at load time, but later copies them with fresh `fs.readFileSync(authorityPath/matrixPath)` calls. A mutable input race can make bundle bytes differ from the bytes whose hashes were trust-verified. The evaluator should fail closed downstream, but certification machinery must copy the exact byte buffers already verified rather than rereading mutable paths.
3. **IVC-R7 — staging identity is predictable and not guaranteed empty/unique.** `${resolvedOutput}.staging-${process.pid}` can collide with preexisting debris or a reused PID. Closure required a run-unique empty staging directory; use `mkdtempSync` or equivalent and fail closed if creation cannot guarantee emptiness.
4. **IVC-R8 — post-rename refusal cannot satisfy zero-byte refusal.** If post-emission contamination is detected after rename, the collector exits 2 but leaves the emitted bundle in place. This path should be impossible after correct boundary checks; if it somehow occurs, evidence bytes must be quarantined/removed or explicitly treated as invalid non-certifying debris.
5. **Freeze procedure remains open.** Angel's timeline is correct: `1b2a6b1c` landed after the pre-landing PASS clarification without pre-landing independent PASS. Pluto's review is necessarily post-landing. CTO must ratify, reset, or reject the batch. Even ratification would not close IVC-R5–R8; forward repair and fresh exact validation remain required.

Minor hygiene: successful detached-head runs print `fatal: ref HEAD is not a symbolic ref` to stderr even though collection succeeds. This is not a certification bypass, but certification logs should avoid fatal-looking noise or capture it as structured evidence.

## Exact heavy validation at `078f7c3f`

Run `49991876235` completed success at exact `headSha` `078f7c3fc2fc32d2a4f9843c148fb6fb2c390db5` (`push`, integration branch). Independent jobs-API verification: validate job success, **53 successful steps, 0 failed, 1 skipped**. This is strong exact heavy evidence for product content through `1b2a6b1c` because the push range included that product commit. It is still not final-candidate certification: freeze disposition, IVC-R5–R8, scanner hardening review, SE-R3, Gate-C residuals, signature SEM residuals, settlement-patch adjudication, and final candidate/pin selection remain open.

## Independent re-probe of IVC-R5..R8 repair `71f74693` (2026-12-17)

**Verdict: substantial technical closure of the four named residuals, but not certification closure. Procedure is revert-on-detection unless the CTO explicitly adjudicates the in-flight landing, and two technical amendments remain required.**

### Independent baseline at `7ff02a2b`

```text
focused collector+gate vitest: 60/60 pass
lawful collector run: exit 0
probe inventory: 32 probes, 32 inconclusive, 0 pass, 0 fail
postEmissionWorktreeClean: true
bundle files: 35
staging dirs after success: 0
copied authority sha256: ddb33f633095521e639cc96e14b53dffd8b4d838ae20cabefb520dba58f0fad7 (exact input bytes)
copied matrix sha256: 973430f7c69ab5de63e1cc8198f349d58cb8155052977ae4bb12e295cc23aeef (exact input bytes)
forged authority pin: exit 2, exact binding refusal, output absent, zero staging dirs
preexisting nonempty output: exit 2, original file preserved, zero staging dirs
```

The exact R5/R6/R7/R8 repair intent is visible: executor artifact paths are checked before bundle write, reserved input paths are protected, already trust-verified authority/matrix byte buffers are copied rather than reread, staging uses `mkdtemp`, and post-rename contamination is quarantined/marked invalid.

### Procedural blocker

`ab59b554` landed the CTO forward rule at epoch `1797492500`: validation-infrastructure or product landings without required independent pre-landing review are reverted on detection regardless of content quality, with no second conditional ratifications. `71f74693` landed at epoch `1797492674`, after that rule, without visible pre-landing independent PASS. Viktor/Alva corroborations are post-landing reviews. Unless the CTO explicitly treats this as an in-flight overlap exception, `71f74693` is revert-on-detection under the CTO's own rule. This review does not implement or authorize reset/revert.

### Remaining technical amendments

1. **IVC-R9 — duplicate artifact identity is not rejected before write.** Independent in-process probe: two probe executors both emitted `artifacts/shared/colliding.json` with different bytes (`first` and `second`); both probe results remained `pass` and `artifactFiles` retained both payloads. The write loop would silently overwrite one artifact with the other. Downstream hash recomputation may often fail closed if the overwritten artifact is referenced, but bundle assembly must not silently destroy artifact identity. Require artifact-path uniqueness across the entire batch before any write; duplicates fail the affected probes/closed emission.
2. **IVC-R10 — staging cleanup is not exception-safe across all pre-commit failure paths.** Artifact write/pack write paths clean staging, but `assemblePack` and the pre-commit `git status` call sit outside a comprehensive `try/finally`; an exception there can leave `.ivc-staging-*` debris. This does not create false positive evidence, but it violates the post-refusal/crash cleanliness evidence contract. Wrap all post-staging pre-commit operations in cleanup-safe control flow.
3. **IVC-R11 — quarantine identity remains PID-predictable.** Post-rename contamination is unlikely and now honestly invalid/non-certifying, but the quarantine path is `${output}.invalid-noncertifying-debris-${process.pid}`. Use `mkdtemp`/unique quarantine or content-hash/run identity so debris cannot collide or be pre-created.

### Bottom line

Do not treat Viktor/Alva's post-landing PASS as procedure-compliant closure. The repair is directionally strong and independently reproduced, but certification requires CTO disposition of the post-forward-rule landing plus repairs for duplicate artifact identity and cleanup-safe staging.

## Independent review of staged IVC-R9..R11 repair artifact `8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828` (2026-12-17)

**Verdict: PASS-with-amendments for the scoped R9–R11 machinery repair — eligible for second independent pre-landing review as batch material. This is not final collector/certification closure.** The patch closes the three named residuals under independent replay and live end-to-end smoke. Final certification still depends on real probe coverage, validator/evaluator disposition, scanner collector-byte legitimacy, and exact-pack execution at the eventual batch commit.

### Baseline reproduction

```text
patch sha256: 8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828
git apply --check: exit 0 on current integration content
focused collector/gate/executor vitest: 73/73 pass
tsc --noEmit: exit 0
```

### IVC-R9 independent collision probe

Independent in-process reproduction of the original two-executor attack shape:

```text
exact-commit-provenance: inconclusive, duplicate artifact identity present in detail
product-evidence-surface-separation: inconclusive, duplicate artifact identity present in detail
artifacts/shared/colliding.json present in bundle artifact list: false
first payload present: false
second payload present: false
```

This satisfies rejection before bundle write for the reviewed shape.

### IVC-R10 live exception-path smoke

A controlled `git` shim made the pre-commit `git status --porcelain` call fail after staging was populated:

```text
collector exit: 1
stderr: emission failed: Command failed: git status --porcelain
output exists: no
.ivc-staging-* dirs in output parent: 0
```

This independently proves the comprehensive try/finally cleanup path, not just unit-test intent.

### IVC-R11 live quarantine-identity smoke

A controlled `git` shim made the post-rename status check report contamination:

```text
collector exit: 2
output moved aside as invalid non-certifying debris
observed quarantine suffix: 0acd1dd0-45ee-448d-9586-983a30d78dfc
output exists after quarantine: no
staging dirs: 0
```

The observed suffix is UUID-shaped rather than PID-derived. The debris is correctly explicit non-certifying debris, not evidence.

### Lawful end-to-end smoke

At a locally committed patched tree:

```text
collector exit: 0
postEmissionWorktreeClean: true
probeCount: 32
inconclusiveCount: 29
passCount: 2
failCount: 1
bundle files: 36
staging dirs after success: 0
```

The honest inconclusive/fail inventory remains non-certifying; this smoke validates machinery behavior only.

### Nonblocking amendment for final hardening

Cleanup remains best-effort and suppresses `rmSync` failure. That is acceptable for this scoped repair because the emission already fails closed and no false positive evidence is produced, but final certification machinery should surface cleanup failure explicitly as non-certifying debris/operator evidence rather than silently relying on operator inspection.

### Batch integration requirements

1. Obtain the required second independent pre-landing PASS on the same patch bytes.
2. Include exact patch sha256 `8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828` in the batch manifest.
3. Do not refresh scanner collector allowances until the patched final collector bytes are exactly known and independently reviewed in the assembled batch tree.
4. Run exact pack collection/validation at the final batch commit; lawful emission with inconclusive probes remains non-certifying.
