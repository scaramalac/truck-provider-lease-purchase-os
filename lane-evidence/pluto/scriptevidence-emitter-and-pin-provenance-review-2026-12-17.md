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
