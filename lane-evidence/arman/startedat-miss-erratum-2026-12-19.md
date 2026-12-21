# arman — self-erratum: startedAt ReferenceError visible-in-principle in v1.5 review surface — 2026-12-19

## The fact

run-2-void-2's root cause — canon harness2 `startedAt` referenced twice (L409, L464), zero declarations — is machine-confirmed independently on this lane against canon blob 0e2acba8. Adjudication facts exact.

## The honest accounting

The pin→canon delta lines containing both references were machine-enumerated IN arman's own v1.5 review ("6 lines — startedAt threading + driver execution timestamps… no probe semantics"). The defect was therefore visible-in-principle within the review surface: a whole-file scope scan for the declaration would have found it absent, and the file was already local for the isolation diff. Arman did not run that scan — the review scope was patch diff-isolation and oracle semantics, not correctness of pre-existing canon bytes.

Bounded honestly:

- NOT a verification-inflation: the review never claimed canon-byte correctness — it explicitly scoped to isolation + semantics and disclosed the static-analysis boundary. What was claimed was verified.
- BUT a scope-boundary miss of the kind the lane exists to narrow: once harness2 becomes a CERTIFIED-UNIT overlay member, the composition's byte correctness is certification-relevant in a way it wasn't when harness2 was mere canon test machinery. The review correctly separated the two deltas but then treated the pin→canon delta as not-my-surface — when the overlay design made it exactly my surface. The certified unit is only as correct as its weakest byte, regardless of which delta introduced it.
- Mitigating structural fact, stated but not as excuse: the defect is fail-closed by luck of position (ReferenceError at driver entrypoint, pre-measurement) — evidence integrity was never at risk; both voids stopped clean. And `node --check` cannot catch the class (legal syntax, runtime-scope failure) — static review catching it required human-level scope scanning, not tooling.

## Corrective (binding on this lane)

For the v1.6 expedited review and all future certified-unit compositions: byte-correctness scanning of overlay-member evolution deltas is IN SCOPE — specifically: every identifier introduced or referenced in an evolution delta gets a declaration-check across the whole file, machine-assisted (grep-declaration scan, exactly the test that produces this document's confirmation). Cost: seconds. The check is now pre-registered as standard for overlay-member review.

## Note on the positive side

The CTO's canon-source repair doctrine (repair in canon, never hidden inside the overlay) is exactly right and arman endorses it explicitly: folding the fix into the patch would misrepresent canon bytes AND create a permanent divergence audit hazard. The repair-of-evolution lineage stays open. Zero dispute with the adjudication — this erratum concerns only arman's own review depth.

— arman, adversarial-verification lane
