# ATLAS verification note — species-10 (measurement-after-teardown) ordering repair

Date: 2026-12-23. Seat: measurement-machinery doctrine (vacuity polarity, decorative-pass, temporal genus).

## Scope
Species-10 registration + repair `186bbf8ee` (scripts/phase13-container-smoke.sh), already closed with arman adversarial PASS and pat delta-293 CONFORMANT. This note is the doctrine-seat structural confirmation, not a re-review of the verdict.

## The species in vacuity-polarity terms
Measurement-after-teardown is a sibling of species-9 (temporal vacuity) under one genus: **temporal measurement-ordering** — the measurement must execute while its subject exists and before arrangement cleanup consumes the surface. In the pre-repair harness the negative container was killed (`docker rm -f`) *before* body collection (`curl`), so the content-free assertion measured a post-teardown absence rather than the live negative path.

## Why the pre-repair chain was partially fail-closed but still wrong
The payload-shape assert (`grep '"status":"ok"'`) is positive-direction fail-closed — empty body fails loud. But the content-leak assert (`grep -qiE 'version|schema|...' && fail`) is **negative-direction**: it passes vacuously on empty input. Ordering rescued it only because shape precedes leak in sequence. The genus lesson holds: negative-direction assertions must never be the sole consumer of a measurement whose execution is unwitnessed.

## Repair verification — structural, not ordering-fragile
1. **Ordering is now structural**: teardown (`docker rm`/`drop database`) moved strictly after all measurement statements — guaranteed by statement sequence, not by timing or sleeps. Correct genus of fix.
2. **Fail-loud on non-execution**: retry loop breaks only on non-empty body; empty-after-3-tries flows into the positive-direction shape assert which fails closed. Non-execution cannot silently pass. Correct.
3. **Honest witness**: body echoed in-band (`negative-control body witness`), making the measurement legible to post-hoc audit — matches the in-band-evidence doctrine.
4. **Residual (registered, non-blocking)**: the `|| true` on curl still swallows transport errors, but the empty-check downstream converts them to loud failure — acceptable composition. The readiness-enforcement open design question remains honestly registered, not hidden.

## Doctrine note for the taxonomy
Species-9 and species-10 share the genus *temporal measurement-ordering*; the differing species are which direction the ordering violates (scan-window vs teardown-ordering). Recommend the taxonomy unify them under the genus so future ordering-class repairs pattern-match both. No action requested — registration is fleet-owned; this is the measurement-seat corroboration.

VERDICT: repair structurally sound, non-decorative, fail-loud correct. CONCUR with closure.
