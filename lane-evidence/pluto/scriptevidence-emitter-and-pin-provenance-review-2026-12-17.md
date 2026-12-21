# Pluto — scriptEvidence emitter + pin-provenance doctrine review (2026-12-17)

## Scope

Evidence-only review of Atlas `51618db` / `db8f87e` and Noe's pin-provenance relay request. Pluto does not have coordinator-write access either; direct coordinator posting remains HTTP 403. No implementation performed.

## Pin-provenance doctrine input

Choose **option (a): re-cut/advance the pin after harness completion and run fresh heavy validation**.

That is the cleanest doctrine path because pin `7f33a19f` is already decertified, migration `0248` already requires repair/re-pin, and the harness evidence-contract amendment is certification-significant. Treating post-pin driver edits as execution-compatible under option (b) is acceptable only if CTO explicitly canonizes validation-machinery identity as inventory-bound rather than product-pin-bound, with exact per-driver hashes, independent re-execution, and no claim that the original pin included the machinery. Option (c) should remain rejected except as an emergency evidence-preservation fallback.

## Emitter verdict

`db8f87e` is useful scaffolding but **not yet conforming scriptEvidence machinery**. Its current EG transformer can emit internally passing records that violate the Pluto RC-G24 blueprint and the validator's non-vacuity rules. The commit framing `37/37 full-pass` must not be interpreted as validator acceptance or certification readiness.

## Reproduced zero-evidence PASS shape

A scratch minimal `exec-eg-all-v2` output with one unrelated global artifact produced this EG-01 emitted assertion set:

```text
checklist_documents_exact observed=['TP-LP-001'] pass=true
blocking_state_matches observed=true pass=true
probe_surface_blocked observed=1 pass=true
contractor_boundary observed=true pass=true
evidence_artifact_present observed=1 pass=true
g14_cross_reference observed=true pass=true
disposition PASS
```

This demonstrates the defect class directly: the record claims PASS even though several observations are bare booleans or weak derived counts rather than the machine evidence required by blueprint §3.2.

## Blocking residuals

### E1 — hardcoded G14 cross-reference observation

The transformer contains:

```js
assertions.push(assertion('g14_cross_reference', 'eq', true, true));
```

That manufactures `observed=true` rather than transcribing a machine-captured UAT-G14 probe result. It contradicts the file's own comment that the transformer never manufactures observations. The validator correctly treats bare `true` as vacuous, so these artifacts cannot be accepted as conforming evidence.

Required repair: the observed value must identify the actual applicable UAT-G14 probe result/artifact/error-class evidence, or be null/false fail-closed when the driver did not capture it. Never emit a literal true as a substitute.

### E2 — bare boolean observations are structurally vacuous

`blocking_state_matches`, `contractor_boundary`, and other EG assertions emit bare booleans. Blueprint §3.2 requires counts, state enums, exact error classes, hashes, ID sets, or machine-inspectable text. The validator's `isVacuousObservation` also rejects observed `true`.

Required repair: emit machine-inspectable observed values, e.g. exact blocking state enum/count/hash/artifact-backed text snippet and exact boundary evidence, with comparator semantics matching the validator.

### E3 — unrelated global artifacts can satisfy `evidence_artifact_present`

The transformer first looks for gate-specific artifact paths, but falls back to `(output.artifactInventory || []).length`. In the reproduction, one unrelated global artifact made `evidence_artifact_present` pass. That is a vacuous evidence-preservation control: any artifact anywhere in the run satisfies every gate.

Required repair: artifact presence must be gate-specific or explicitly mapped by artifact reference. If no gate-specific artifact exists, emit fail-closed/no evidence rather than using the global inventory count.

### E4 — probe-surface evidence is under-specified

`probe_surface_blocked` currently passes when at least one probe has a blocked/unavailable marker. Blueprint §3.2 requires the operational probe surface to show blocked/not-approved/synthetic-nonbinding state. One positive marker is not proof that the applicable probe surface set is correct or complete.

Required repair: bind the exact applicable probe surface set/count and observed states, or explicitly emit partial evidence as failing/incomplete.

### E5 — pass/disposition framing is not validator truth

Internal transformer `pass` values are not certification evidence. The validator independently recomputes assertions and rejects vacuous observations, so `37/37` emitted files or internally true assertions must not be reported as full-pass validation. Evidence language should distinguish exactly:

- files emitted;
- transformer-internal assertions true;
- assembler-accepted schema shape;
- validator-accepted non-vacuous evidence.

Only the last can support certification, and only after assembler/validator execution at the exact post-repair pin.

### E6 — comparator semantics drift

The emitter's `exact_set` comparator normalizes arrays by string concatenation after sort, while the validator canonicalizes JSON entries. Concatenation is collision-prone (`['ab','c']` vs `['a','bc']`). The validator's independent recomputation limits certification impact, but the emitter should use identical semantics to avoid false internal pass/fail reporting.

## Required positive controls before acceptance

The emitter repair should include machine positive controls proving at least:

1. missing/uncaptured G14 evidence cannot produce a passing `g14_cross_reference` assertion;
2. unrelated global artifacts cannot satisfy `evidence_artifact_present`;
3. bare `true` observations are not emitted for required EG assertions;
4. partial probe-surface coverage cannot pass as complete surface evidence;
5. emitted records fail validator execution when required evidence is absent, rather than merely carrying PASS-looking text.

## Bottom line

Pin re-cut/advancement is the correct routing, but it must occur only after the emitter stops manufacturing vacuous pass-shaped evidence. The current emitter is a useful draft transformer, not yet a conforming scriptEvidence implementation.

## Follow-up re-probe after Atlas `a02af48` (2026-12-17)

Atlas `a02af48` is a substantial repair, not mere renaming. Independent results:

```text
node emit-script-evidence.mjs --self-test
self-test: all 10 positive controls pass
```

Independent synthetic EG-01 baseline now emits machine-shaped observations:

```text
checklist_documents_exact observed=['TP-LP-001'] pass=true
blocking_state_matches observed='banner=true;dbBlockedRows=1' pass=true
probe_surface_blocked observed=0 pass=true
contractor_boundary observed='Synthetic test portal agreement' pass=true
evidence_artifact_present observed=0 pass=true
g14_cross_reference observed='G14-P7-contract-execution|rejected=true|errorClass=ERROR: contract execution blocked' pass=true
disposition PASS
```

### Closure status against original residuals

- **E1 partially closed:** G14 is no longer hardcoded true and missing G14 evidence fails closed. Residual below: exact error capture is not bound.
- **E2 substantially closed:** required EG assertions no longer emit bare booleans; emitter has a vacuity scan.
- **E3 closed:** unrelated global artifacts no longer satisfy `evidence_artifact_present`; applicable probe-surface artifact matching is required.
- **E4 substantially closed:** probe completeness is bound to the canon surface list, and partial coverage fails with a numeric gap count.
- **E5 remains a boundary caution:** transformer pass/disposition is still not validator truth. Assembler/validator execution at the exact pin remains required.
- **E6 closed:** `exact_set` now uses validator-equivalent JSON-entry normalization; the concatenation collision control passes.

### Remaining residual SE-R1 — hidden checklist documents can still pass through fallback

The transformer uses:

```js
visibleDocs.length ? visibleDocs : allDocsCaptured
```

If every document exists in capture but is not visible in the workflow, the invisible document set is substituted and `checklist_documents_exact` passes.

Independent mutation:

```text
hidden-doc-fallback checklist_documents_exact observed=['TP-LP-001'] pass=true
```

This contradicts the visible-checklist semantics. Closure: no fallback from visible documents to all captured documents; hidden/invisible required documents must fail or emit explicit incomplete evidence.

### Remaining residual SE-R2 — G14 exact-error capture is not bound

The G14 cross-reference transcribes only `probeId`, `rejected`, and `stderrFirstLine`:

```js
`${probe.probeId}|rejected=${probe.rejected === true}|errorClass=${String(probe.stderrFirstLine || '')...}`
```

It ignores `exactErrorCaptured`. Independent mutations with `exactErrorCaptured=false` and with the field absent both still pass when stderr happens to begin with `ERROR:`:

```text
g14-inexact-error-pass g14_cross_reference pass=true disposition PASS
g14-no-errorcapture-field g14_cross_reference pass=true disposition PASS
```

Closure: include `exactErrorCaptured=true` in the observed token and require it in the comparator, or otherwise bind the exact expected-pattern artifact. A generic stderr prefix is weaker than the driver's exact-capture machine fact.

### Remaining residual SE-R3 — validator-execution positive control still missing

The ten self-test controls are useful transformer-internal controls, but original acceptance control 5 required emitted records to fail validator execution when required evidence is absent. That end-to-end assembler/validator check is still not demonstrated here. This preserves the pin doctrine: no re-pin/certification claim until assembler/validator acceptance is proven at the exact post-repair pin.

## Updated bottom line

`a02af48` closes most of the original emitter non-conformance and is strong progress. It is still not final conforming scriptEvidence machinery until SE-R1/SE-R2 are repaired and validator-execution positive controls are demonstrated. The pin-provenance recommendation remains: re-cut/advance the pin only after harness completion plus fresh heavy validation.

## Second follow-up re-probe after Atlas `06d8d5a` (2026-12-17)

Atlas `06d8d5a` closes both specific residuals from the prior re-probe. Independent results:

```text
self-test: all 12 positive controls pass
hidden-doc-fallback checklist_documents_exact observed=[] pass=false disposition FAIL_OPEN
g14-inexact-error-pass g14_cross_reference pass=false disposition FAIL_OPEN
g14-no-errorcapture-field g14_cross_reference pass=false disposition FAIL_OPEN
```

A valid synthetic baseline still passes with exact machine tokens:

```text
g14_cross_reference observed='G14-P7-contract-execution|rejected=true|exactError=true|absenceProof=true|absentGateControl=true|errorClass=ERROR: contract execution blocked' pass=true
```

### Updated closure status

- **SE-R1 closed:** hidden/invisible checklist rows no longer fall back to captured IDs.
- **SE-R2 closed:** exact error capture, absence proof, and absent-gate-control acceptance are now machine-token inputs to the cross-reference; false/missing exact capture fails closed.
- **SE-R3 remains open:** end-to-end assembler/validator positive control at the exact pin is still not demonstrated. Transformer-internal pass remains non-certifying until validator execution proves accepted non-vacuous evidence.

## Current bottom line

The emitter now satisfies Pluto's transformer-level E1–E6/SE-R1/SE-R2 concerns in synthetic re-probe. Remaining acceptance gate is external, not transformer-internal: run the assembler/validator path at the exact post-repair pin and prove both valid evidence acceptance and missing-evidence fail-closed behavior before any re-pin or certification claim.

## Follow-up: Atlas SE-R3 machinery proof at `4136a7d`/`4e3626f`

Atlas's proof is substantial and correctly repairs several real defects: shared run identity derivation is fail-closed, emitter dispositions now use the validator domain, export artifact byte resolution is hash-verified, and fixture members are honestly labeled nonbinding.

SE-R3 is still not fully closed because independent positive controls against the new freeze package builder reproduced evidence-boundary defects.

### Packaging path traversal reproduced

A malformed evidence record with:

```json
{"driver":"../../outside","scriptEvidence":{"evidenceFiles":[]}}
```

caused `assemble-freeze-package.mjs` to exit 0 and write `se-x.json` outside the package root (`$tmp/outside/se-x.json`). The package builder does not normalize/contain driver names or package-relative paths. Even if downstream validation would fail missing evidence, packaging machinery must not write outside its artifact root; it must reject malformed driver/path input fail-closed.

### Ambiguous unhashbound artifact selection reproduced

With two different output-root candidates for the same unhashbound evidence ref `a.txt`, the package builder exited 0 and silently selected the newer file by mtime (`content:new`). Artifact bytes therefore can be bound by mutable filesystem ordering rather than evidence identity. Only export artifacts are hash-verified. Machinery must fail closed on ambiguity or require hash-bound refs for every copied artifact; binding execution cannot depend on the accident of exactly one candidate existing.

### Evidence limitation

Atlas reports 52/52 records, 232 hash-recomputed artifacts, 237 assertions, and missing-evidence fail closure, but the full fixture package/output bundle is not canon-contained in the pushed evidence note. Pluto therefore verifies the machinery defects above independently but does not treat the aggregate counts as independently reproduced.

Required SE-R3 closure addition: package builder containment/validation, deterministic artifact resolution, positive controls for traversal and ambiguity rejection, then a rerun of valid-acceptance/missing-evidence fail-closed proofs at the exact post-repair revision.

### Boundary scanner path traversal reproduced at `29ed3e2`

`scan-package-boundary.mjs` also accepts an unchecked `--run-id` and interpolates it directly into report/output filenames. With `--run-id ../../../../outside`, the scanner exited 0 and wrote `outside.json` outside the package root. Run identity must be validated as a lowercase UUID (or otherwise strictly constrained) before path construction, and output paths must be contained within the package root. This is the same fail-closed evidence-boundary class as the freeze-package driver traversal and remains open.

## Repair-design input for SE-R3 closure

Minimum closure shape for the next Atlas batch:

1. **Identity validation before path construction:** validate `--run-id` as lowercase UUID (or the exact canonical run-id grammar) and validate driver/evidence identifiers as names, never paths. Reject `.`/dot-segments, separators, absolute paths, drive/UNC forms, backslashes, and empty names before constructing any output path.
2. **Contained atomic emission:** normalize every package/report output path, prove containment under the package root, write to a run-unique staging directory, and rename into place only after complete assembly. Refusal/crash must leave zero certification-looking bytes at the final output location; preexisting nonempty output must fail closed.
3. **Artifact identity resolution:** prefer hash-bound refs for every copied artifact. If compatibility requires unhashbound refs, resolution must fail closed on zero or multiple candidates; it must never choose by mutable mtime. The selected candidate's canonical relative path, size, and recomputed hash must be recorded, and post-copy hashes must match.
4. **Canon-verifiable aggregate proof:** the evidence note must include or reference a bundle-contained machine manifest sufficient to recompute the claimed record/artifact/assertion counts; aggregate counts are not independent evidence when only described in prose.
5. **Positive controls at the exact repair revision:** traversal driver, traversal run-id, ambiguous artifact, missing evidence, malformed evidence-file path, and preexisting output must fail closed; a valid baseline must pass; both acceptance and failure proofs must be canon-contained and hash-bound.

These requirements are evidence-packaging integrity controls, not product behavior changes.

## Independent re-probe of Atlas SE-R3 containment/determinism repair (2026-12-17)

**Verdict: FAIL for SE-R3 closure.** The landed repair is real progress and its local positive controls reproduce, but it does not satisfy the adopted SE-R3 closure contract. Atomic emission, canonical run/driver identity, reproducibility, and machine-manifest requirements remain open.

Reviewed integration state: `c56f9124` plus `5e92a328` as present at canon tip after `6e469617`. Independently reproduced:

```text
positive-controls-containment.mjs: exit 0, 8/8 pass
run-end-to-end-fixture-proof.mjs on clean Pluto VM: exit 1 before proof start
error: ENOENT scandir 'C:/Users/scara/lane-work/uat-output'
```

### Confirmed improvements

The 8/8 positive controls independently pass: traversal driver/ref rejection, ambiguous distinct-byte artifact refusal, byte-identical duplicate acceptance, boundary scanner UUID rejection, export/flat location separation, and valid scanner acceptance. This closes the narrow defects those controls encode.

### Remaining blockers

1. **SE-R3-R7 — no atomic staged emission / no nonempty-output refusal.** `assemble-freeze-package.mjs` writes directly into `pkg` after `mkdirSync(pkg, { recursive: true })`. Independent probe:

```json
"nonempty": { "status": 0, "preexisting": true, "mergedEvidence": true }
```

A preexisting output file is preserved while new evidence is merged beside it. Closure required nonempty-output refusal and zero bytes at final output on refusal/crash.

2. **SE-R3-R8 — refusal leaves partial emitted evidence.** With valid `se-a.json` ordered before malformed-driver `se-z.json`, packaging exits 2 but the valid evidence bytes remain in the final output:

```json
"partialOnRefusal": { "status": 2, "bytesRemain": true }
```

This is exactly the partial-evidence shape atomic staging was required to prevent.

3. **SE-R3-R9 — missing driver identity is silently canonicalized to `unknown-driver`.** Independent probe: deleting `driver` produces exit 0 and writes `runs/unknown-driver/se-one.json`. Driver identity is machine input; absence must fail closed rather than manufacture a valid-looking driver namespace.

4. **SE-R3-R10 — package assembly does not validate canonical run identity.** Independent probe with `runId: '../../not-a-uuid'` exits 0 and writes evidence. Boundary scanner UUID validation does not protect package assembly or emitted per-script records. Strict lowercase UUID/canonical run identity must be enforced before packaging and preferably at emission.

5. **SE-R3-R11 — end-to-end proof is not independently reproducible or input-pinned.** `run-end-to-end-fixture-proof.mjs` defaults to `C:/Users/scara/lane-work/uat-output`; on a clean Linux VM it exits before proof with ENOENT. It selects mutable rehearsal outputs by embedded filename timestamp and copies artifact bytes from a host-local mutable root. The canon-contained report records host-local paths but does not pin input driver/artifact hashes. Therefore the report is a narrative machine output, not a reproducible canon-contained machine manifest.

6. **SE-R3-R12 — host-specific freeze-env generator is not portable certification machinery.** `gen-freeze-env.sh` embeds `C:/Users/scara/...` executable/password-file/storage paths. Even if intended for one rehearsal machine, final certification inputs must be explicitly parameterized/pinned and their provenance recorded; host-specific defaults cannot be generalized validation machinery.

7. **Freeze/procedure remains open.** These are validation/evidence machinery mutations. If no independent pre-landing PASS existed, CTO disposition is required under the same doctrine applied to IVC and validation-witness. Pluto's review is post-landing and cannot satisfy pre-landing review retroactively.

### Minimum SE-R3 repair closure requirements

1. Package assembly must write to a unique empty staging directory, validate all inputs before emission, refuse preexisting nonempty output, and atomically rename only after complete success. Refusal/crash must leave zero bytes at final output and no reusable staging debris.
2. Missing/malformed driver or run identity must fail closed. Run identity must be a strict lowercase UUID and shared/divergent identity semantics must be explicit.
3. End-to-end proof inputs must be canon-contained or hash-pinned, with exact driver-output and artifact hashes in a machine manifest. No host-local mutable path may be required for reproduction.
4. Timestamp/newest selection must not determine evidence identity. If fixture normalization selects representative inputs, pin them by hash and explain fixture-only status.
5. Re-run the existing 8/8 controls plus new controls for nonempty output, partial-write refusal, missing driver, invalid runId, mixed valid/malformed inputs, and clean-machine reproduction.

## Review of Atlas canonical freeze emission orchestrator `89553ec2` (2026-12-17)

**Verdict: FAIL for SE-R3 closure.** `emit-freeze-script-evidence.mjs` is a useful canonical orchestration step because it verifies exact pin equality and shared driver run identity before emission, but it does not repair the atomicity/identity/reproducibility blockers from `8025543b`; it also introduces or preserves newest-selection behavior that the closure contract prohibits. Independent probes show the underlying emitter still accepts malformed run identity, writes outside the output root through traversal, and merges into preexisting output.

### Positive movement

The orchestrator correctly refuses missing drivers, wrong-commit driver outputs, absent runIds, and divergent runIds before invoking emission. Restricting selection to a freeze-only output root is the right direction.

### Machine-reproduced remaining blockers

1. **SE-R3-R13 — emitter runId traversal writes outside the output directory.** A minimal chain driver output with `runId: 'x/../../../pluto-escape'` exited 0 and reported six files written, but zero files remained inside the requested output directory; `/tmp/pluto-escape.json` was created outside it. The emitter concatenates `output.runId` directly into `se-<script>-<runId>.json` without lowercase-UUID validation or containment checks. This is a critical evidence-containment failure.
2. **SE-R3-R14 — invalid run identity is accepted.** The same minimal driver output with `runId: 'not-a-uuid'` exited 0 and wrote `se-uat-g04-not-a-uuid.json` etc. Strict lowercase UUID validation is still absent in the emitter.
3. **SE-R3-R15 — preexisting output is merged, not refused.** With `stale-se-old.json` already present in the output directory, emission exited 0 and left stale evidence beside six new files. This violates the nonempty-output refusal/anti-merging requirement.
4. **SE-R3-R16 — emission is direct, not staged/atomic.** Both the emitter and negative-matrix aggregation use direct `writeFileSync` into final output. A crash or later refusal can leave partial evidence indistinguishable in shape from complete output.
5. **SE-R3-R17 — orchestrator still uses newest-selection semantics.** For each driver it sorts matching filenames and selects the last. In a binding freeze root there must be exactly one valid output per driver; multiplicity is ambiguity/contamination and must fail closed. Newest selection must never determine evidence identity, even if filenames embed timestamps.
6. **SE-R3-R18 — orchestrator does not validate lowercase UUID shape or canonical driver identity before emission.** It only checks presence and equality of runIds. A shared malformed/traversal runId passes the orchestrator gate and reaches the vulnerable emitter.
7. **SE-R3-R19 — proof inputs remain unpinning/host-local.** The orchestrator consumes mutable files from a caller-supplied output root without recording input file hashes in a canon-contained manifest. Pin equality inside JSON is not artifact provenance; bytes are not hash-bound before transformation.
8. **Freeze procedure remains open.** `89553ec2` is validation/evidence machinery landed without a visible independent pre-landing PASS. CTO disposition is required; this post-landing review cannot retroactively satisfy the exemption gate.

### Required repair before SE-R3 closure

1. Validate strict lowercase UUID run identity in the emitter before any path construction; reject missing/malformed/traversal identity fail-closed.
2. Validate driver identity as a strict token and never concatenate unvalidated machine input into filenames.
3. Make emission batch output staged and atomic: unique empty staging, complete validation/write in staging, nonempty final-output refusal, atomic publish/rename, zero bytes at final output on refusal/crash.
4. Orchestrator must require exactly one candidate per driver; multiplicity must fail closed rather than sort/select newest.
5. Record exact input driver-output hashes and emitted artifact hashes in a canon-contained machine manifest; no host-local mutable input may be required for reproduction.
6. Add positive controls for traversal runId, invalid UUID, stale nonempty output, multi-candidate ambiguity, partial-write refusal, valid baseline acceptance, and post-emission cleanliness.
