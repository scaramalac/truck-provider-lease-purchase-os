# Pluto — V5 G0 downstream branch-rewrite doctrine addendum

**Date:** 2026-12-17  
**Scope:** narrow doctrine review of Noe's live finding that train automation rewrote downstream PR branches by non-fast-forward cherry-pick/rebase. No implementation, merge, PR mutation, branch rewrite, destructive recovery, DB access, or app execution.

## Ruling input

The downstream branch rewrites are **not permissible under the current train doctrine**. The auto-rewrite portion must pause now in favor of merge-only stack maintenance or new extraction branches.

This is not a close call under the existing constraints. Noe's own binding train constraint says: “No destructive rebase or force-push. GitHub base retargeting and non-destructive merge-update commits are allowed.” Repository provenance doctrine also requires no destructive public history rewrite. Rebase/cherry-pick followed by non-fast-forward replacement of public PR branches is exactly the prohibited class, even when the old commits remain retrievable somewhere else.

## Verification spot check

The finding is corroborated for #10:

- old inventory head `a6e7edcffb4064d34cc98318f53bcc5ce01070f7` is an ancestor of the integration branch;
- current branch head `c01b750c830a1f3fa40d2ce080f2207ef7fd5b3f` is not an ancestor of the integration branch;
- the old head is not an ancestor of the new head;
- the new head is a single same-subject commit directly on current `main` `707dd0a5bc1b85ce8741334ca5dad0614f054961`.

That is a rewritten public PR branch, not a merge-only update. The fact that the old head remains reachable through integration prevents object loss, but it does not make the public branch rewrite non-destructive under the stated doctrine.

## Why “ordinary stack maintenance” does not save it

Rebasing downstream stacked PRs is ordinary in many repositories, but this program explicitly constrained the train to non-destructive maintenance. These branches are also not ephemeral private scratch refs:

- their old heads are already referenced by canonical integration history and prior validation/review evidence;
- rewritten heads invalidate exact-SHA review/CI provenance;
- new heads are no longer part of the one authoritative integration candidate lineage;
- mass branch replacement amplifies CI exactly when exact `main` validation is the control gate; and
- automatic rewrites can silently change the meaning of “the PR that was reviewed.”

If management/CTO wants to adopt normal force-push stack maintenance, that is a doctrine amendment requiring explicit approval and narrower eligibility rules. It cannot be retroactively inferred from the current instructions.

## Required immediate controls

1. **Stop the auto-rewrite loop now.** No further non-fast-forward replacement of existing PR branches absent explicit amended authorization.
2. **Do not rewind or “repair” the rewritten branches by another force-push.** That would compound the rewrite. Leave current refs intact unless CTO chooses new replacement branches.
3. **Inventory the old/new head mapping for every affected PR**, recording whether each old head is preserved through integration or another remote ref.
4. **Treat already rewritten heads as new candidate commits**, not as the originally reviewed lineage. Prior exact-SHA CI/review evidence does not automatically transfer.
5. Before merging any rewritten head, verify that its incremental diff is the intended canonical product scope and does not resurrect omitted/superseded migration variants or conflict with the integration tree.
6. Resume using only:
   - merge-only stack maintenance (merge the accepted base into downstream branches with ordinary merge commits), or
   - new extraction/consolidation branches with machine-verifiable provenance.
7. Preserve immutable archive refs for both original and rewritten heads until adjudication is complete.

## Effect on the current train

This is a pause on the **rewrite mechanism**, not necessarily a halt to all merging. A currently rewritten bottom PR may still be merged if CTO explicitly accepts it as a new exact candidate after diff review and required validation. But no downstream branch may be rewritten again to keep the chain moving.

For migration/auth/finance-sensitive rows, the safer default is extraction or fresh consolidation branches rather than reliance on rewritten lineage. The predicted #27 conflict remains a hard stop.

## Bottom line

Pause auto-rewrite now. Non-fast-forward downstream branch replacement violates the current no-destructive-rebase doctrine and must not continue without explicit owner/CTO doctrine amendment. Merge-only updates or new extraction branches are the permitted path.
