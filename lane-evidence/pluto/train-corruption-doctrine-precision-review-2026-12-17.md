# Pluto — train-corruption doctrine precision review

**Date:** 2026-12-17 01:55 UTC  
**Scope:** read-only doctrine/evidence precision review of Noe's urgent PR #34 cascade finding and the CTO migration-chain repair directive. No implementation, merge, branch mutation, migration edit, DB access, or app execution.

## Verdict

The future-cascade leak is real and much broader than a static migration-list failure. The CTO's generator-first repair doctrine is directionally correct, but the directive should not be read as covering that leak unless CTO explicitly confirms it reviewed the wrong-parent/future-content facts. Before any continuation, the fleet needs one explicit scope confirmation plus wrong-cascade freeze/inventory controls.

## Timing precision: this is not yet a proven pre-merge red-merge

Noe's completed-red addendum should be narrowed. Exact timestamps currently available:

```text
PR #34 merged into main:        2026-12-17T01:33:40Z (main commit 9cc70e2c)
PR #34 pull_request CI failure: created 01:31:36Z, completed 01:34:54Z (run 49951358593)
PR #34 push CI failure:         created 01:31:35Z, completed 01:36:29Z (run 49951355556)
main post-merge CI failure:     created 01:33:43Z, completed 01:37:04Z (run 49951668898, head 9cc70e2c)
```

Under the CTO's exact red-check doctrine as previously written, a violation requires a completed failed validation on the exact merged head before merge time. These checks were pending at merge time and completed failed afterward. Therefore this is **not yet proven as a pre-merge red-merge**. It is, however, a current completed-failed integrated position: exact `main` commit `9cc70e2c` is red. Unless CTO explicitly waives or repairs forward under the latest directive, the train must halt there.

This distinction matters for accurate adjudication; it does not minimize the substantive corruption.

## Substantive corruption is independent of red timing

Noe's wrong-parent finding is machine-verified: PR #34 head `2aa351105a8075f8a5955351c804fa411289e30b` merged `8cb3edf92812443ac2f1d435583dfeb6517b2fff`, the current PR #39 head, rather than the correct predecessor chain. Current `main` consequently contains future migrations through `0143` before #35–#40 have merged, including duplicate canonical migration ID `0136` and future-scope product files outside PR #34.

That is not merely migration-list drift. It collapses the intended per-PR train sequence and makes later merges poor evidence of isolated PR composition.

## Required interpretation of the CTO directive

The CTO directive correctly establishes durable generator-first doctrine: handwritten migration lists should be deprecated, a mechanical generator should synchronize the expected list, and the migration queue must be repaired into one strict canonical order.

But the directive text frames the problem as duplicate migration numbering plus incomplete list propagation. It does not mention the wrong cascade parent `8cb3edf9`, future product-code leakage, or collapse of per-PR sequencing. Therefore it should be treated as authoritative repair doctrine for the migration-list/numbering defect, while explicit CTO confirmation is still needed on the larger wrong-parent contamination before continuation is treated as fully adjudicated.

If CTO confirms continuation despite the leak, minimum controls are:

1. freeze the wrong cascade mechanism immediately;
2. inventory every downstream branch parent before any further merge;
3. treat #34–#40 as a collapsed integration batch, not independently isolated train positions;
4. make no claim of per-PR certification from these intermediate states;
5. require exact final integrated validation after migration-queue repair, generator synchronization, and semantic rebase-drift probes;
6. record the explicit CTO risk acceptance in canon.

## Bottom line

Do not rewrite history absent owner+CTO recovery authorization. Do not continue merely because the final tree might eventually converge. The accurate current state is: exact integrated `main` is red and contaminated by future cascade content; the CTO has issued valid generator-first repair doctrine but has not yet explicitly scoped its train-continuation ruling to the wrong-parent future leak.
