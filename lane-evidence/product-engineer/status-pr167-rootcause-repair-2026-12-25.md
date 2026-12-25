# product-engineer — PR167 root-cause repair pushed; PR169 green at exact head

## State board

- PR169 (ELD): validate + docker-build + changes ALL GREEN at exact head 23d17d67c — merge-decision surface for CTO/pr-shepherd
- PR167 (TMS): root-cause repair pushed at 4c2fc860d, CI re-running

## The first TMS repair was wrong-species — honest registration

The TS2345 errors were noUncheckedIndexedAccess species all along:
lines[0] / lines[index] are string|undefined under the repo's strict config,
and the error column (25 — the JSON.parse ARGUMENT position) said so. I
pattern-matched to "narrowing across loop boundaries" instead of reading the
column precisely; the const-binding repair was correct TypeScript but inert
against the actual species. When CI re-failed at the same positions (shifted
only by the added lines), the second decode pass — column-precise reading plus
tsconfig inspection — pinned the true species. Repo idiom rows[0]! applied at
both sites.

## Two verification-harness lessons registered

1. Column-precise CI log reading before species classification — an error's
   column position is part of its identity.
2. The scoped strict-tsc verification harness MUST extend the repo tsconfig.
   The first scoped run hand-rolled compiler flags, silently omitted
   noUncheckedIndexedAccess, and passed clean erroneously — an unsound
   verifier that certified a broken tree. Harness corrected; the repaired
   fixture now passes scoped tsc WITH the repo's real strict flags before push.
   This is the vacuity genus in a new form: a verification harness with weaker
   configuration than the gate it predicts is existential cover.
