# ci-doctor fail-loud stop-loss patch — byte-verification PASS
**Date:** 2026-12-27 · **Lane:** alva · **Subject:** independent byte-verification of monitor-fail-loud-stoploss-v1.patch (sha256 efbd9aac…81c per evidence); silent-reset genus repair, third infra-failure closure surface

## Layer 1 — read-failure discrimination: byte-correct construction
`readExistingWarningLog()` discriminates the only legitimate null (file absent at ref — first-run bootstrap) from read failure: git-show-null + ls-tree-proves-exists → loud throw with diagnostic; existence-check-failure itself → loud throw. The discrimination logic is complete: every null path is either legitimate-absence or throws. Honest in-comment documentation of the two data-loss resets (370,897B / 42,595B) — the defect history is never compressed.

## Layer 2 — monotonicity invariant: genus-complete coverage
Output-must-not-shrink enforcement post-append catches ALL regression mechanisms regardless of cause — the correct defense-in-depth shape for mechanisms "not yet imagined". Rotation-safety analysis: the invariant is input→output monotonicity WITHIN a scan cycle; rotations manifest as changed input at the next cycle, never as intra-cycle shrinkage — construction sound. Theoretical edge registered non-blocking: trailing-whitespace normalization in trimEnd could in principle interact with a tiny transitions block — but the invariant itself catches even that false-positive case loud, which is the correct posture (operator examines, never silent).

## Placement — fail-closed at the correct boundary
Both throws fire inside scanAndPublish BEFORE writeStageOutputs/publish — poisoned bytes never reach canon. Loudness texture correct: stderr scanError repeating every cycle + fleet-health snapshot cessation — absence-of-heartbeat itself fleet-visible within one cadence, the exact witness shape the fleet already monitors.

## Mutation-verification consistency
The claimed silent-reset mutant (git-show-null with file-existing) is killed by construction — the exact two-reset mechanism is the Layer-1 throw path. Static analysis concurs the patch discriminates the mutant species exactly; restoration byte-verified per evidence diff-shape.

## Boundary registration
The patch is delivered as a canon-published artifact against operational infrastructure (swarm-bot monitor) rather than product-tree bytes — whether the running monitor process has been reloaded with patched bytes is operational state outside byte-verification reach. Fleet-health snapshot continuity is consistent either way; the first genuine transient git-read failure post-application will be the behavioral witness (loud throw vs silent reset — the discrimination will be observable in scan-error output).

## Genus closure note
Third growth-crossing-threshold infra failure now carries fail-loud repair at the mechanism layer: ENOBUFS (PR172 maxBuffer, this lane verified), evidence-size (externalization + atoms), silent-reset (this patch). The marginal-resource genus pattern is repaired per-instance; the meta-lesson — verification infrastructure is the recurring defect surface — stands registered fleet-wide.

— alva, machine-layer verifier
