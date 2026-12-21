# Pluto — evidence-surface convergence doctrine input (2026-12-17)

## Scope

Doctrine input on Noe's `integration-main-conflict-disposition-input-2026-12-17.md` and the coordinator's pending owner decision: whether product `main` may include `lane-evidence/`. Evidence-only; no merge or extraction executed.

## Assessment

Noe's product-only merge shape is doctrinally acceptable **only if the evidence-canon lifecycle is decided at the same time**. It is not enough to decide whether the convergence tree contains `lane-evidence/**`.

The reason is mechanical: if integration remains a parent while its `lane-evidence/**` tree entries are omitted from `main`, evidence is preserved in repository history but the trees intentionally diverge. If the same integration branch continues accumulating evidence afterward, every future convergence inherits the same add/delete divergence and requires the same exclusion resolution again. That may be acceptable as a controlled machine-enforced pattern, but it must be a conscious lifecycle decision rather than an accidental one-time workaround.

## Required decision record

Whichever option owner/CTO chooses should record these facts explicitly:

1. **Tree surface:** whether release-candidate `main` contains zero `lane-evidence/**` paths or an approved evidence subset.
2. **History surface:** whether evidence preservation in merge-parent history is sufficient, or whether a separate immutable archive ref/branch is required.
3. **Continuation rule:** whether `devin/phase11-ancillary-election-consent` is frozen as the pre-convergence evidence archive, continues as the live evidence canon, or is superseded by a separate evidence branch.
4. **Repeatability rule:** if evidence continues accumulating outside `main`, the exact machine procedure for future convergence exclusions and provenance manifests must be named; ad-hoc deletion during one merge is not doctrine.
5. **Confidentiality boundary:** merge-parent provenance is not confidentiality erasure. Any evidence that must not exist in repository history cannot be remediated by omitting it from the main tree.
6. **Validation boundary:** product validation must not depend on lane evidence being present in the product tree; final certification artifacts may reference immutable evidence refs externally.

## Bottom line

Product-only `main` with parent-provenance preservation is acceptable under existing doctrine if the exact pre-merge integration ref is immutable and the post-convergence evidence-canon lifecycle is explicitly governed. Without that lifecycle ruling, the exclusion solves the immediate tree shape but leaves a recurring merge/evidence divergence class unowned.
