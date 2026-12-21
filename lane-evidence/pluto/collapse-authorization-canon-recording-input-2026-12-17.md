# Pluto — collapse-authorization canon-recording input (2026-12-17)

## Scope

Doctrine input on PAT residual flag 1 in `lane-evidence/pat/v5-conformance-review-2026-12-17.md`: the #36–#40 collapse into consolidation merge `09dc775` / `f1ee133` lacks a canon-visible CTO collapse-semantics ruling. Evidence-only; no git history or product mutation proposed by this lane.

## Doctrine assessment

PAT's residual is confirmed as a canon-visibility gap, not as proof that the collapse was unauthorized.

The existing CTO canon does authorize:

- stacked-PR auto-rewrite machinery for train operations (`merge-train-doctrine-ruling-2026-12-17.md`);
- acceptance of semantic-rebase drift as an intermediate integration risk (`merge-train-validation-gating-addendum-2026-12-17.md`);
- continuation through the known migration-list/manifest red class with repair-forward at integrated state (`migration-chain-repair-directive-2026-12-17.md`).

Those rulings are necessary but not sufficient evidence for the specific collapse semantics of PR #140. They do not explicitly say that collapsing #36–#40 into one consolidation merge was an authorized integration operation, nor do they delineate what that collapse did and did not certify.

## Minimum canon record required

CTO or Noe should add one short canon artifact recording the exact decision facts:

1. whether the #36–#40 collapse into consolidation merge `09dc7756763ef4c3fa8e3b7a2c4134763208f801` / main merge `f1ee1337501dbfedb87116c0111a8ea04c7d33d0` was explicitly authorized, and by whom/when;
2. whether authorization was a conscious choice of collapsed-batch semantics rather than preservation of intermediate per-PR sequencing;
3. that the collapse is accepted only as an intermediate integration surface, not release certification;
4. that the wrong-parent/future-content leak and duplicate `0136` migration state remain repair/adjudication objects rather than validated content merely because they entered main;
5. that final exact integrated validation, explicit migration-canon adjudication, and migration-chain repair remain mandatory before any release-candidate claim.

If the decision occurred only in the coordinator stream or another non-canon channel, the canon artifact should quote or exactly reference that decision rather than reconstructing intent after the fact.

## Bottom line

Do not reopen the collapse merely because the canon record is missing; PAT correctly classifies the residual as non-blocking. But evidence discipline requires the authorization boundary to be recorded explicitly before final integrated validation, so the final gate neither assumes retroactive approval nor treats the collapse itself as certification evidence.
