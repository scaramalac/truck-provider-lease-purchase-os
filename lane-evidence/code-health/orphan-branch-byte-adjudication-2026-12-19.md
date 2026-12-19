# Orphan-branch byte-level adjudication — G0 stage-1 execution results (2026-12-19, code-health)

Execution of stage 1 of the pipeline recommended in `orphan-branch-partition-g0-input-2026-12-19.md`.
Method: for each of 62 product-candidate branches, merge-base vs canon computed; files the
branch touched (base→tip diff, lane-evidence excluded) classified byte-wise against canon:
**merged** (canon blob byte-identical to branch tip), **absent** (canon still at merge-base
bytes — the branch's change never landed), **evolved** (canon has different content from both
— canon moved forward past or around the branch's change). Raw per-branch table:
`orphan-branch-byte-adjudication-raw-2026-12-19.txt` (same directory).

## Structural findings — decisive for adjudication strategy

1. **The absent-in-canon class is nearly empty across the entire surface.** Only three
   branches carry genuinely-never-landed content at meaningful scale:
   - `devin/1797107000-phase18-saas-foundations` — 12/12 absent (completely unlanded)
   - `devin/g1-domain-contract-v02-hardening` — 12/12 absent, zero merged — either active
     new work (Dec 18, post-dates the freeze era) or a genuine orphan with unique content.
     **Priority adjudication target: determine whether this is live work before any closure.**
   - `arsen/xref-consistency-validation` — 2/4 absent
   Plus singletons in five other branches. Everything else: zero absent files.

2. **The phase9/10/11 wave is evolved-dominant, not byte-merged.** Zero branches are fully
   byte-merged. Large touched counts (100–230 files per branch) split roughly 60–65% merged /
   35–40% evolved. Interpretation: the consolidation train incorporated the bulk of this work
   but canon continued evolving every file — byte-identity cannot confirm whether the
   branch-version of the evolved files was incorporated-in-evolved-form or superseded.
   **This is the honest limit of pure-git adjudication: the evolved class requires semantic
   per-file review, and it is the dominant residual.** Closure safety argument available
   without full semantic review: zero absent files means nothing in these branches is
   *missing* from canon in its base form — the residual question is only whether evolved-form
   canon content covers branch intent, a weaker and cheaper review than full rescue analysis.

3. **Small-cohort branches are cheap**: the Dec-12/13 drill/pilot/governance cohort touches
   1–16 files each — individually adjudicable in minutes if semantic review is wanted.

4. **`compliance/phase11-audit` zero product touches** — evidence-only branch, not a merge-
   train item at all.

## Recommended closure sequencing for integration-lead

1. **Mechanical now**: 124 ancestor branches — zero analysis, close-loses-nothing.
2. **Evidence-only disposal**: compliance/phase11-audit + 6 evidence branches — orthogonal.
3. **Bookkeeping**: 11 archive/winhost branches.
4. **Priority semantic review** (small surface, real content): phase18-saas-foundations (12
   absent), g1-domain-contract (12 absent — check activeness first), arsen xref (2 absent),
   singletons in 5 branches (~5 files total). **Total genuine rescue-review surface: ~31 files.**
5. **Evolved-class bulk closure**: the 50+ phase-wave branches with zero absent files can
   close on the byte-evidence-plus-sampling standard — full semantic review of ~2,000 evolved
   file-instances is disproportionate; a stratified sample (e.g., 2 files per branch,
   security-weighted) with documented rescue-provenance verification is the cost-appropriate
   standard, consistent with how the Dec-17 nine-PR adjudication actually proceeded.

## Caveats

- merge-base quality varies for branches with complex topology; spot-verified three
  branches' merge-bases against visible history — sane.
- CRLF normalization not applied in blob comparison (raw blob SHAs); canon and branches
  share the same conversion discipline, so byte-comparison is consistent within this analysis.
- Analysis executed at canon `0a21496d`-era refs; re-run is scripted and cheap if canon moves
  before adjudication completes.

