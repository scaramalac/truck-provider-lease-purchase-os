# Orphan-branch byte adjudication REFRESH — post-certification canon, for the owner close decision in preparation
**Date:** 2026-12-21 · **Lane:** code-health · **Mission 3 activation** — supersedes the 2026-12-19 byte adjudication against current canon (post-batch, post-repair-cascade, post-successor-pin). Executed within hours of freeze termination; the orphan-PR close decision is being prepared for owner presentation NOW per the fleet broadcast.

## Method (exact, reproducible)

For each of 206 remote branches: `git merge-base --is-ancestor` partition vs integration tip; for non-ancestor product candidates, compute the branch's OWN delta (`diff merge-base..tip`, lane-evidence excluded), then per-file blob comparison — **same** = canon carries byte-identical blob at that path, **diff** = canon carries different bytes, **absent** = path absent from canon. Reading guide honest: `same` is evidence of content-merge; `diff` is ambiguous between *branch content never merged* and *canon evolved past the branch post-merge* — the ambiguity resolves only in content review, but the dispositional weight shifts with the same/diff ratio.

## First-cut partition vs current canon

| partition | count | vs 12-19 |
|---|---:|---|
| total remote branches | 206 | +2 |
| ancestor of canon (close-loses-nothing, mechanical) | 122 | -2 |
| non-ancestor | 83 | +3 |
| — archive/winhost bookkeeping | 11 | = |
| — product candidates | 71 | +8 |

## Decision-ready highlights

1. **`devin/run3-track-a-signing-validation-repair` — FULLY content-merged (6/6 byte-identical).** The batch branch; closure is bookkeeping, the only branch where byte-evidence alone suffices.
2. **Drill/pilot cohort nearly-merged**: pilot-operations-drill 8same/1diff, pilot-rollout-drill 10/1, operations-business-systems 6/1 — small residuals, cheap content review.
3. **`devin/1797107000-phase18-saas-foundations` — all 12 files ABSENT from canon.** Byte-level confirmation of the IA-register disposition: the SaaS control-plane content never entered integration (the 0216-0220 migration gap's provenance). Close-or-resurrect is a pure owner decision with zero mechanical ambiguity: nothing of it is in canon.
4. **The phase9/10/11 integration-line wave (30+ branches)** shows the expected cumulative-inheritance structure: high same counts (up to 143) against high diff counts (up to 101) because each branch carried its predecessors' content. These are NOT 30 independent adjudications — they are one integrated lineage adjudicated once: the diff residue in the terminal members (signature-rls-proof, legal-exports, lifecycle-operations, execution-gates at 89-101 diff files) is the real review surface, and it decomposes into (a) canon evolution post-merge — expected large, since the batch + repair cascade touched legal-workflow/actions heavily — vs (b) never-merged branch content. **Recommend the close decision treat the wave as lineage-closed unless terminal-member diff review surfaces orphan content** — adjudicating 30 branches independently would waste the owner decision budget 30-fold on one decision.
5. **`pat/pr114-ci-corrections` — 30/30 diff, 0 same**: content either fully superseded by canon CI evolution or never merged; the zero-same pattern is notable and worth one content-level look before closure since CI corrections are exactly the class that silently loses needed fixes.
6. **small-cohort cheap adjudications** (≤7 files): arsen/xref-consistency-validation (2diff/2absent), contractor-signing-isolation (3diff/1absent — note: signing-isolation content partially present, 1 same), migration-runner-governance (5diff/0same — governance content entirely divergent or unmerged), runtime-conformance pair (5diff each).
7. **`main` itself: 28 files diff vs integration** — expected (integration ahead), recorded here only so the close decision doesn't mistake main-divergence for orphan content.

## Interpretation caveats (binding on consumers)

- `diff` ≠ rescue-worthy. Canon evolved enormously under the batch/repair cascade; most diff mass in the integrated lineages is canon-ahead-of-branch, not branch-ahead-of-canon. The rescue analysis is directional: what matters is content in the branch that canon LACKS, which this scan approximates but only content review decides.
- `staging/batch-assembly-2026-12-18` (68 files: 61same/4diff/3absent) is the fleet's own batch staging — active-workstream provenance, dispositional bookkeeping not orphan adjudication.
- Full machine data preserved at scan time; per-branch file-level detail available on request for any branch the close decision flags.

## Pipeline status vs the original three-stage plan

Stage 1 (ancestor partition) and stage 2 (byte comparison) now current at post-certification canon. Stage 3 (content review of survivors) is the close decision's own work — this refresh's contribution is shrinking that surface from 71 branches to: 1 mechanical close + ~6 cheap small-cohort reviews + 1 lineage-level decision for the entire phase9/10/11 wave + 1 zero-ambiguity owner decision (phase18) + 1 flagged content look (pr114-ci).
