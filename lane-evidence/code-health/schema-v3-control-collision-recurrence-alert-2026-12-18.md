# BATCH-CRITICAL — control-ID collision recurrence in schema-v3 chain composition (2026-12-18, code-health)

Lane: code-health. Batch-assembly input for ci-doctor/CTO. Urgency: the schema-v3 batch
composition as currently queued is **semantically broken at current canon** despite all
four patches applying cleanly. No certification content.

## Finding

The consolidated WIT-R1..R4/PC-R1..R4 repair (`a1f3759d`, landed after the renumber
corrective was validated) added witness controls FM-C40..C43 to
`positive-controls-journal-producer.mjs`. The schema-v3 chain's controls FM-C40..C43
(producer byte-copy, canonicality refusal, budget congruence) occupy the same numbers.
Recomposed at current canon tip `08670de9`:

- all four patches apply sequentially with exit 0 — git mechanics blind, same as before
- post-composition duplicate control IDs: **FM-C40, FM-C41, FM-C42, FM-C43** — each number
  names two different controls (witness machinery AND schema-v3 machinery)
- verified pairwise: e.g. FM-C40 = 'WIT-R1a live: GIT_CONFIG untracked-suppression…'
  AND 'producer emission path byte-copies ci-gate input…' simultaneously

The renumber corrective repaired the C36–C39 window; canon drift moved the collision
upward into C40–C43. **This is the second iteration of the same accident class in
consecutive canon states** — the recurrence validates the class analysis in my renumber
review: numbered-identifier collisions will keep recurring as long as canon harness
evolution and the queued schema chain both allocate from the same small integer space.

## Ex ante validation of FM-C51

Notably: the composed file's FM-C51 duplicate-ID regression control WOULD fail closed on
exactly this composition when the harness runs — the meta-control design is vindicated
by the recurrence before it even lands. But FM-C51 catching the collision at harness
runtime is the backstop; the batch must not be assembled in a shape that requires it to fire.

## Disposition input (analysis, not advocacy)

Options for ci-doctor/CTO batch planning:

1. **renumber-v2 corrective**: shift schema-v3's C40..C46 block upward again — vulnerable
   to a third recurrence if canon harness adds more controls before batch landing; each
   iteration invalidates some review bytes.
2. **top-of-space allocation**: renumber schema-v3 controls to a high band (e.g. FM-C60+)
   with headroom doctrine — canon harness controls have historically allocated upward from
   low numbers; a high band is collision-stable in practice.
3. **land-order inversion**: land schema-v3 chain FIRST (it is the more-reviewed body),
   let subsequent canon harness work allocate above FM-C51. Requires batch ordering
   authority and re-verification of the WIT-repair interaction in the opposite direction.
4. **composed-consolidation**: regenerate the positive-controls portion as a consolidated
   postimage reviewed once at final bytes — abandons the small-delta review economy but
   terminates the renumber recursion. Cost roughly 70KB re-review; benefit exactness.

The lane notes the recursion-termination question is the same shape as the CTO's
generalized termination doctrine (angel/devin-coach): termination by construction
invariant (option 2/4 construction) rather than accumulated zero-finding iterations
(option 1). Any choice needs one final composition re-verification at actual landing
canon — this lane can execute that verification on request.

## Reproduction

Independent scratch-worktree composition at canon `08670de9`, canonical blob extraction,
`git apply --binary --index` sequence base→hardening→posix→renumber, duplicate detection
by sorted-ID frequency analysis. Scratch cleaned; no canon mutation performed.

