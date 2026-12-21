# Pluto — cascade-parent inventory PR #29–#40

**Date:** 2026-12-17 02:00 UTC  
**Scope:** read-only machine inventory for recovery adjudication. No implementation, merge, branch mutation, migration edit, DB access, or app execution.

## Verdict

The downstream cascade graph is not safe to use for further merges without reconstruction or explicit CTO batch semantics. The critical defect is not only that #34 merged the wrong head: several surrounding branches are stale or no longer form a clean ordered predecessor chain.

## Machine inventory at observation time

Columns: PR / current head / first parent / second parent or sole parent / interpretation.

| PR | Current head | Parent shape | Interpretation |
|---|---|---|---|
| #29 | `b2e24dab44a1c867f196433d863542084485cb8f` | original #29 `9072ffb2` + post-#28 main `b8c1d1d6` | correct ordered predecessor shape |
| #30 | `550daae13a2e0764a2f4aeec3529ffa5e05feb25` | original #30 `74366efe` + current #29 `b2e24dab` | correct ordered predecessor shape |
| #31 | `c0530ce55f9cd8ffc3c050bdd5fecca8e4cfeb64` | original #31 `d4fededf` + current #30 `550daae1` | correct ordered predecessor shape |
| #32 | `3430cbf6c4a50f7c8b06d461efbe1c858ad1ef5a` | sole parent post-#31 main `bfb8429b` | replacement/reapplication commit, not a merge-resolution shape; original #32 `40dc436e` is **not** an ancestor |
| #33 | `3515a44a6d339e1c6d2239eb0a70e941d2309491` | original #33 `7d503c92` + superseded #32 resolution `21ae5114` | stale: does not descend from current #32 `3430cbf6` |
| #34 | `2aa351105a8075f8a5955351c804fa411289e30b` | original #34 `d1397110` + current #39 `8cb3edf9` | wrong downstream parent; source of future-cascade leak |
| #35 | `217a8b8c9342c51869807495962f54b28557192e` | original #35 `baabd8e5` + current #33 `3515a44a` | skips #34; stale relative to any correct post-#34 chain |
| #36 | `24749691c0ba02f43c7fd6d67ed745473f263a39` | original #36 `37a2487f` + current #35 `217a8b8c` | pairwise correct but inherits invalid/stale upstream |
| #37 | `c9ffea69e01673244ee448768a5b8f1ec8cb4dde` | original #37 `28494f38` + current #36 `24749691` | pairwise correct but inherits invalid/stale upstream |
| #38 | `e9b38e94a25529db250fd4def380bddb43dc3382` | original #38 `23864833` + current #37 `c9ffea69` | pairwise correct but inherits invalid/stale upstream |
| #39 | `8cb3edf92812443ac2f1d435583dfeb6517b2fff` | original #39 `7016ebf3` + current #38 `e9b38e94` | pairwise correct but is also the wrong parent merged into #34 |
| #40 | `e8a1d0b97420a084243ac3aa488572b3fedae256` | original #40 `abefef4f` + current #39 `8cb3edf9` | pairwise correct but inherits invalid/stale upstream |

## Exact ancestry fact for #32

```text
git merge-base --is-ancestor 40dc436e9144d2002a97ff0c3f659ba4dd4bebbc 3430cbf6c4a50f7c8b06d461efbe1c858ad1ef5a
=> false
```

Thus current #32 is not a merge-only continuation of the original branch head. Under the CTO's narrowed train doctrine, train-branch rewriting/reapplication may be permissible as an explicit risk acceptance, but it still means downstream parent inventory cannot assume original-head ancestry or review continuity.

## Operational consequence

Even before adjudicating migration semantics, the current graph has these structural defects:

1. #32 and #33 are inconsistent with each other because #33 depends on superseded #32 resolution `21ae5114`.
2. #34 depends on future #39 rather than #33.
3. #35 skips #34 entirely.
4. #36–#40 are pairwise ordered but inherit the invalid/stale upstream graph.
5. Current `main` already includes the wrong #34 merge and therefore contains future content outside the intended train position.

Any recovery or continuation must first choose explicit semantics: repair/rebuild the cascade as ordered positions, or deliberately collapse #34–#40 into one batch whose only certification gate is exact final integrated validation. Silent continuation with the current parent graph would make intermediate train evidence misleading.

## Bottom line

Do not merge any of #35–#40 from the current cascade graph. The inventory supports Noe's halt/scope-confirmation requirement and gives the exact parent anomalies the CTO must adjudicate.
