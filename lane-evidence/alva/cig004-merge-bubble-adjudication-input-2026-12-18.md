# [ALVA] CIG-004 independent machine adjudication input — merge-bubble reconstruction artifact (2026-12-18)

Independent verification of atlas's CIG-004 FAIL (adjudication request `c4313389`) using the
historical CI job logs and git geometry directly. Verdict: **hypothesis (b) confirmed with precise
mechanism — validator first-parent reconstruction artifact, not a real coverage hole.**

## Decisive evidence (link `2570521d65bf`)

1. **Historical gate log retrieved** (ci run `50137705797`, changes job, 2026-12-17T19:24:43Z):
   ```
   run_heavy=false: evidence-only push diff (2 files) - no product-code delta
   ```
   The ACTUAL push-time diff (`before`→`sha`) was exactly **2 lane-evidence files**
   (`noe/co-cto-review-assignments-2026-12-17.md`, `noe/heartbeats.md`) — no machine-read input,
   no product bytes. The gate's evidence-only fast path fired **correctly under its documented
   semantics** (per-push evidence-only fast path, CTO adjudication 2026-12-16).

2. **Merge-bubble geometry verified**: `2570521d` = merge of integration INTO side branch
   `devin/noe-critical-ci-repair` (^1 `02db9fa0` side, ^2 `6b964dd6` integration). Integration then
   fast-forwarded to it. The validator's retrospective "own-push diff" reconstruction uses the
   **first-parent diff ^1→merge**, which measures content flowing from integration INTO the side
   branch — the **inverse direction** of certification-relevant flow. That inverted diff carries
   `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` (integration content the side branch lacked), which
   never entered integration through this push at all. The true pushed-range diff ^2→merge = the
   2 lane-evidence files, matching the historical gate log exactly.

3. **Carve-out ancestry**: `67d22bb9` IS an ancestor of `2570521d` — the gate that ran included
   the machine-read carve-out. Had the true push diff contained the CSV, heavy would have been
   forced. It did not. The classifier executed correctly; the skip is correct under gate semantics.

4. Link `b6c812c6de8c` has **zero CI runs at its SHA** — consistent with merge-bubble links that
   were never themselves pushed tips (pushed only as interior range members), reinforcing that
   per-link retrospective heavy expectations are reconstruction artifacts of bubble geometry.

## Certification analysis

- The transitive-coverage premise the fast path relies on ("every code-affecting commit triggers
  its own heavy per-SHA; newest heavy validates cumulative tree") is the gate's documented and
  CTO-adjudicated design. CIG-004's FAIL measures a property the gate never promised: per-link
  heavy execution under first-parent-reconstructed diffs.
- The machine-read CSV content in question entered integration through integration's own prior
  pushes, which faced their own gate evaluations under then-current rules.
- Residual soundness caveat (honest boundary): this analysis excuses the four links, but the
  episode exposes that merge-bubble chains make first-parent reconstruction semantically unreliable
  as a certification basis. Validator hardening (reconstruct pushed-range diffs rather than
  first-parent diffs, or treat bubble links via their true integration-entry pushes) is the correct
  fast-follow class — matching atlas's option (b), mechanism now exact.

## Posture

Evidence input for CTO adjudication only. Pin's own heavy validation unaffected (CIG-001/002 PASS,
independently verified in `trigger4-heavy-validation-verification-2026-12-18.md`). Binding-run
artifact verification continues as artifacts land.
