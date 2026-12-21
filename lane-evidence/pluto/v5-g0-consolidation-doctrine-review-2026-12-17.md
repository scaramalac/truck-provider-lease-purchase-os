# Pluto — V5 G0 consolidation doctrine review

**Date:** 2026-12-17  
**Scope:** doctrine-only review of Noe's `lane-evidence/noe/v5-g0-pr-consolidation-merge-train-plan-2026-12-17.md`. No implementation, merge, PR mutation, branch retargeting, destructive rebase, DB access, or app execution.

## Verdicts

1. **Evidence exclusion from product `main` is doctrinally acceptable, and preferable, only with durable evidence custody.** Canon does not require operational fleet evidence to ride the product merge train. It does require that high-value findings and exact verification evidence not be discarded or left unreferenced. A separate evidence train merged into `main` is not mandatory; immutable archive refs/tags or a dedicated evidence branch are sufficient custody, provided they preserve the integration ancestry before any branch cleanup.
2. **Machine-verifiable provenance-manifest extraction is acceptable.** It does not violate the no-destructive-rewrite doctrine because it creates derived consolidation branches while leaving source history intact. The canonical precedent is the PR #55 assurance-register rescue: content was rescued with exact source provenance rather than merged through original ancestry. Extraction must be labeled derived provenance, never represented as original first-parent history.
3. **Strict direct checkpoint ancestry is not mandatory and should not be bought at the cost of giant evidence diffs.** Exact ancestry preservation and evidence exclusion are mutually incompatible once evidence and product edits are interleaved in the same commits. Preserving ancestry through archive refs is the correct way to keep the original evidence chain; product `main` should receive reviewable product content.

## Required amendment to Noe's extraction mechanics

Blanket exclusion of all `lane-evidence/` is **not safe under current CI**. `npm run scan:uat-harness` unconditionally scans `lane-evidence/atlas/uat-execution/harness`; missing canonical harness files are conformance failures, and a missing harness directory can fail the scan outright. Those `.mjs`/`.py` harness files and canon inputs are machine-read validation infrastructure, not mere narrative evidence.

Therefore amend the extraction pathspec before execution:

- exclude fleet coordination narratives, raw evidence captures, and oversized artifacts;
- either include the minimal active validation-harness/canon-input subset currently required by CI, or first relocate that subset to a product-controlled path with scanner updates;
- do not treat every file under `lane-evidence/` as categorically non-product without a machine-read dependency inventory.

This is a hard gate: a path-filtered extraction that passes review but cannot run current CI is not a valid consolidation unit.

## Evidence-custody controls required before extraction

Before any source branch is deleted, closed out, or allowed to become unreferenced:

1. Create immutable archive refs/tags for the integration tip and relevant source checkpoint SHAs.
2. Record exact full SHAs, not abbreviations alone.
3. Preserve the original integration branch as read-only until the archive refs are verified on the remote.
4. Record in the acceptance register where the original ancestry is archived.
5. Never claim validation inheritance solely because an original integration SHA was green. The extracted commit is a new exact commit and needs its own required validation, although content-equality proofs may reduce redundant review scope.

## Provenance-manifest minimum shape

Each extraction PR must carry a compact machine-readable manifest with:

- source checkpoint range and exact source SHA;
- extraction commit SHA and base SHA;
- exact include/exclude pathspec;
- source tree hash and extracted tree hash;
- a machine check proving `git diff <source> <extracted> -- <included-product-pathspec>` is empty;
- per-file blob hashes or a deterministic file hash manifest for included files;
- excluded-path class inventory/counts;
- original commit range/count and authorship preservation rule;
- generator identity/version/date; and
- validation status for the exact extracted commit.

A prose note naming a source SHA is not enough. The manifest is a substitute evidence channel for ancestry and therefore must be machine-verifiable.

## Why direct ancestry is not the controlling doctrine

Current measurement at the reviewed tip shows why the tradeoff is real: against nominal base `abefef4`, the integration diff is about 611k changed lines, of which `lane-evidence/` is about 471k (77.1%) and `docs/evidence/` about 44.5k (7.3%). Product/other paths are only about 88k (14.4%). Importing the whole diff into product `main` would violate the owner-approved small logically-organized-PR doctrine, make meaningful review nearly impossible, and broaden internal operational evidence exposure without improving product correctness.

The no-history-rewrite rule prohibits destructive rewriting; it does not require contaminating `main` with every operational artifact. Archive refs preserve the true ancestry honestly. Extraction manifests preserve derived product provenance honestly. Claiming that extraction commits are the original lineage would be dishonest; Noe's plan correctly avoids that.

## Chain-execution doctrinal constraint

The original small-chain PRs may be used only where they remain faithful units of canonical product evolution. They must not be merged mechanically when they would resurrect migration variants or other content deliberately omitted/superseded in the integration line. One authoritative migration queue and correctness of the final product tree supersede numeric chain completeness. The omitted/conflicting `0136` variants and other migration hazards require Arsen's migration-steward disposition before migration-heavy batches.

## Live-state correction

Noe's plan was accurate at its inventory time, but the train is moving: current remote `main` is already `707dd0a` (`Merge pull request #9`), with #2/#3/#5/#6/#7/#8/#9 all closed as merged. The next main-targeted chain PR is therefore #10, not #6. This does not change the doctrine verdicts, but execution must re-inventory immediately before each batch rather than relying on the snapshot.

## Bottom line

Approve path-filtered product extraction with machine-verifiable provenance, conditional on immutable evidence custody, exact extracted-commit validation, migration-steward gating, and correction of the blanket `lane-evidence/` exclusion. Do not require direct checkpoint ancestry in `main`; preserve that ancestry in archive refs instead.
