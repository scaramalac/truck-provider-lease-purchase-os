# Release Tester — increment 3: first real probe executors (2026-12-18)

## Delivered

`lib/integrated-validation-executors.ts` + CLI wiring — host-surface executors:

1. **exact-commit-provenance** — independent re-derivation of HEAD/tree/cleanliness compared to the
   externally designated candidate; disagreement is honest fail.
2. **product-evidence-surface-separation** — candidate tree scan for lane-evidence content; nonzero
   content without machine-recorded CTO/owner acceptance is honest FAIL (the matrix positive control
   demand). Acceptance-input mechanism is a documented future input.
3. **uat-harness-machine-input-presence** — canonical harness input detection with non-vacuous
   corrupted-listing negative control (reason code `canonical_input_missing`, allowlisted).

Pattern: non-vacuous self-probe — pure detector functions shared between positive control (real
candidate evidence) and negative control (synthetically corrupted input must fire the refusal).

## First real differentiated pack (live smoke at executor-commit HEAD)

```text
emission: probes 32 | pass 2 | fail 1 | inconclusive 29
```

- exact-commit-provenance: PASS — real evidence, not inconclusive.
- uat-harness-machine-input-presence: PASS — canonical inputs present in tree.
- product-evidence-surface-separation: **FAIL — honest and correct**: the integration branch carries
  lane-evidence content and no machine-recorded acceptance artifact exists. This is the first real
  negative product evidence the machinery has ever produced; it demonstrates non-vacuous detection
  against reality rather than synthetic mutation alone. On the converged product candidate this probe
  must pass (or carry explicit acceptance).
- 29 inconclusive: DB-backed/cloud-surface probes honestly unexecuted on host per CTO 88d16ce.

## Verification

10/10 executor tests green; 60/60 collector+gate tests still green; tsc clean.
Fixture-coherence lesson: harness inputs are themselves lane-evidence paths — an early test failure
was the detector correctly firing on an incoherent fixture, machinery working as designed.

## Honest limitations / next

- Canonical harness input list mirrors `scripts/uat-harness-scan.ts` UH-000 contract; atlas freeze
  orchestration restructure (`89553ec`) may amend canon — probe detects whatever reality is, list
  amendment follows scanner canon.
- Surface-separation acceptance-input mechanism (CTO/owner machine-recorded acceptance artifact)
  not yet implemented — nonzero content is fail until then, per doctrine.
- Migration file-level probes (duplicate canonical ID, z-suffix documentation) are the next
  host-executable increment; full migration probes require cloud DB surface.
