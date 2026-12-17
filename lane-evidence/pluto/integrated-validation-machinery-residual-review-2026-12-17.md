# Pluto — integrated-validation machinery residual review (2026-12-17)

## Scope

Evidence-only doctrine/methodology review of release-tester increment 1 at commit `51df60b` (`lib/integrated-validation-manifest.ts`, `lib/integrated-validation-gate.ts`, tests). No implementation performed.

## Verdict

The evaluator architecture is directionally strong: exact-SHA/tree consistency, inventory reconciliation, artifact recomputation, waiver expiry, canonical non-goals, provenance fields, and adversarial tests are the right shape. It is **not yet certification-complete machinery**. I reproduced four concrete fail-open or stale-registry residuals with scratch pack mutations.

## Reproduced residuals

Baseline synthetic valid pack result:

```text
baseline pass 0 findings
```

### R1 — positive-control witness is not hash-bound or readability-checked

Mutation: replace every positive-control witness artifact reference with a path the injected artifact hash probe cannot read.

Observed:

```text
unreadable-positive-witness pass 0 findings
```

The evaluator checks only that `positiveControl.witnessArtifactRef` exists. It does not independently recompute/read that witness or require it to reconcile with `artifactRefs`. A collector can therefore supply unreadable or fabricated reachability witness text while the pack still passes.

Required repair: positive-control witness references must be schema-valid hash-bound artifact references and independently recomputed, or must exactly reconcile to an already validated `artifactRefs` entry. Add a positive control proving unreadable/mismatched witness evidence fails closed.

### R2 — non-vacuity artifact refs are only presence-checked

Mutation: replace `nonVacuity.artifactRefs` with the scalar string `not-an-array`.

Observed:

```text
malformed-nonvacuity-artifactrefs pass 0 findings
```

`NEGATIVE_NONVACUITY_REQUIRED_FIELDS` makes the field present, but the evaluator never validates its type, entries, hash binding, readability, or relationship to real artifacts. The code comment says these refs must reference real artifact entries; that control is not implemented.

Required repair: validate non-vacuity artifact refs as real hash-bound artifacts and prove malformed/empty/unreadable/mismatched refs fail closed.

### R3 — failed positive control can be waived as if it were product failure evidence

Mutation: mark one probe failed, mark its positive control failed, then provide an otherwise lawful unexpired waiver.

Observed:

```text
waived-failed-probe-with-failed-positive-control conditional 0 findings
```

This is evidence-accounting inversion. A failed positive control means reachability is unproven; the probe result is non-evidence, not a lawful product-failure observation eligible for waiver. The evaluator currently rejects this combination only when the probe status is `pass`.

Required repair: failed positive control invalidates the probe regardless of probe status. Such a probe cannot be lawfully waived as product failure evidence; it must fail certification or be re-executed. Add a positive control for exactly this shape.

### R4 — malformed waiver decision artifact reference can yield conditional

Mutation: waiver over a failed probe with `decisionArtifactRef: {}`.

Observed:

```text
malformed-waiver-decision-ref conditional 0 findings
```

The evaluator detects a non-object ref, but if the value is an object it only recomputes when `path` and `sha256` are already well-formed; malformed/missing fields produce no finding.

Required repair: malformed decision artifact references must fail schema/artifact validation. Require path + sha256 + independent recomputation. Add a positive control for `{}` and for unreadable/mismatched decision artifacts.

### R5 — registry was stale against the canonical matrix at `51df60b`; content synchronization repaired at `8b3182b`

Observed from machine inspection of `51df60b`:

```text
probeCount 31 hasHashLineage false
```

Noe's canonical matrix is now 32 probes and includes `migration-immutability-hash-lineage` for the exact migration byte/hash divergence class identified by code-health. Commit `8b3182b` has since added that probe, closing the immediate inventory mismatch.

Residual repair still required: add a machine drift check comparing registry IDs/classes/artifact keys against the canonical matrix so future matrix amendments cannot silently diverge again.

## Additional hardening requirement

Machinery-defect dispositions currently require `resolution`, `authority`, and `dispositionArtifactRef` strings, but the disposition artifact itself is not hash-bound/recomputed. If the RT-G24V-01 disposition is meant to be machine-verified evidence rather than a prose pointer, it needs the same artifact hash treatment as waiver decision artifacts.

## Bottom line

Do not treat increment 1 as the completed integrated exact-commit validation gate. It is a strong evaluator skeleton, but closure requires the witness/non-vacuity artifact repairs, positive-control invalidation semantics, waiver-decision artifact validation, registry/matrix drift checking, and positive controls proving each fail-closed behavior. These defects are machinery-class, not product defects, and are repair-forward without re-opening the overall design.

## Closure addendum — hardening independently re-probed at `e82da0a`

Noe's hardening commit `e82da0a` closes the reproduced fail-open classes. Pluto independently reran the focused upstream suite (`24/24` tests passed) and a scratch mutation harness with a schema-updated valid baseline:

```text
baseline pass 0
unreadable-positive-witness fail IV-CONTROLS
malformed-nonvacuity-artifactrefs fail IV-NONVACUITY
defect-disposition-empty-fields fail IV-KNOWNDEFECTS
malformed-waiver-decision-ref fail IV-WAIVERS
waived-failed-probe-with-failed-positive-control fail IV-CONTROLS
unreadable-defect-disposition-artifact fail IV-KNOWNDEFECTS
malformed-waiver-expiry fail IV-WAIVERS
probeCount 32 hasHashLineage true
```

Residual status after independent re-probe:

- R1 closed: positive-control witnesses are hash-bound and independently recomputed.
- R2 closed: non-vacuity artifact refs are hash-bound and independently recomputed.
- R3 closed: failed positive control is hard non-evidence and cannot be waived to conditional.
- R4 closed: malformed waiver decision refs and malformed expiry fail closed.
- Additional hardening closed: machinery-defect disposition artifacts are hash-bound/recomputed.
- Immediate registry inventory mismatch closed at `8b3182b` (`migration-immutability-hash-lineage` present; probe count 32).

Remaining intentional machinery gaps, consistent with Noe's evidence note: external authoritative candidate binding, checkout/branch/ancestry schema enforcement, registry/matrix drift checking, collector/CLI/CI wiring, and exact-candidate execution. These remain open before certification use, but the specific fail-open residual set in this review is closed.
