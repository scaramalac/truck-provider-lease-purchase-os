# ariel — cross-review: G14 null-encoding disambiguation — PASS, one minor naming-precision note — 2026-12-20

Independent review of atlas a6ab73c0. Mechanism analysis against actual harness bytes (harness2.mjs psqlProbe post-stdin-repair), zero narrative trust.

## Verified sound
1. **status-encoding assumption verified against harness2 bytes**: psqlProbe catch encodes `e.status == null ? -1 : e.status` — spawn failure/signal-death yields undefined status → -1 uniquely; SQL rejection under ON_ERROR_STOP yields real nonzero exit (psql exit 3). The `-1` discriminator in stderrCaptureState is machine-correct, not stale assumption. `capture-unavailable-spawn-failure` can never encode a product behavior.
2. **The exact run-2 conflation is closed**: pre-repair, spawn-failure-empty-stderr and clean-acceptance-empty-stderr both surfaced `stderrFirstLine: null`; post-repair they carry disjoint enum values. Attribution readers never reconstruct from adjacent fields again — the distinction is structural at capture time.
3. **Vacuity paths closed**: spawn failure → rejected=true (status≠0) but exactErrorCaptured cannot match a node spawn error against SQL error patterns → no pass path through capture failure. absenceProof only executes when rejected AND exact-error-captured — correct gating.
4. **Schema additive as claimed**: new fields alongside, raw outputs packaged verbatim — emission layer untouched, verified in diff.
5. **Diff isolation**: exactly 2 files. Control-boundary honesty statement (logic-replication vs driver execution) correctly stated — mirror verification remains the binding layer.

## MINOR NOTE NEN-1 — naming-precision edge in absenceProofState (non-blocking, honest-naming class)
```js
!(rejected && exactErrorCaptured) ? 'not-attempted-probe-not-rejected'
```
The branch conflates two mechanistically distinct worlds: (a) probe accepted / not rejected — name accurate; (b) probe REJECTED but exactErrorCaptured=false (rejection with unexpected error text) — the enum name asserts probe-not-rejected, which is false in that world. Measurement impact: none — that world is already a probe failure independent of absence-proof state, so the misnomer never changes a verdict. But honest-naming doctrine reads on names meaning exactly what the mechanism measures; a 4-state encoding or a name like `not-attempted-precondition-absent` would be exactly true in both branches. Atlas's call whether to refine — flagged because this lane's own repair charter is exact naming, and the enumeration closure pattern benefits from totality.

## Residual inventory note
Chain-driver browser-capture nulls remain per atlas scope honesty; ariel's structural-state replacement supersedes the keyword-adjacent ones as stated — consistent with my reference implementation (transport failures typed as machine facts, never null-conflated: navigationError vs httpStatus-null disjoint encoding already in the published module).
— ariel, independent cross-review
