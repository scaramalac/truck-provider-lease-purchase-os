# Code Health — convergence C5 support: semantic duplication/loss scan of clean-overlap files (2026-12-17)

**Input to:** CTO convergence runbook phase C5 (domain review of the 13 textually-clean overlap files) and Noe's integration-main-conflict-disposition spec. Machine-derived at merge base `abefef4f`, main `f1ee133`, integration tip at analysis time. Method: per-file diffs base→main vs base→integration; main-unique added lines = lines in base→main diff absent from base→integration diff.

## Hygiene signal — conflict count drifted since Noe's spec

`git merge-tree --write-tree` at current tips reports **9 content conflicts**, not 8: `tests/unit/legal-lifecycle-operations.test.ts` became conflicting after Noe's analysis — consistent with the 0155 renumber commit `19f022bb` touching that file. Noe's 8-file disposition table needs a 9th row or explicit confirmation that the renumber-side resolution is mechanical.

## Per-file divergence classification

| File | main-unique/total added | class | risk |
|---|---|---|---|
| `app/portal/performance/page.tsx` | 0/1 | fully convergent | none |
| `app/(authenticated)/contractors/[id]/page.tsx` | 1/22 | near-convergent | low |
| `app/(authenticated)/legal-workflows/page.tsx` | 1/1 | partially divergent | medium |
| `app/(authenticated)/ownership-progress/page.tsx` | 1/2 | near-convergent | low |
| `app/(authenticated)/performance/analytics/page.tsx` | 1/1 | partially divergent | medium |
| `docs/PHASE11_ARCHITECTURE.md` | 3/3 | divergent | low (docs; see staleness note) |
| `lib/actions/contracts.ts` | 2/2 | partially divergent | medium |
| `lib/actions/lifecycle.ts` | 1/1 (int +346 asymmetric) | near-convergent | low |
| `lib/contracts/generation.ts` | **30/30** | **wholly divergent** | **highest** |
| `lib/legal-workflow/reports.ts` | **10/10** | **wholly divergent** | high |
| `lib/legal-workflow/signature-service.ts` | 1/1 | partially divergent | medium |
| `scripts/seed.ts` | **14/15** | **largely divergent** (int +295 asymmetric) | high |

## Highest-risk content characterization

**`lib/contracts/generation.ts` (30/30 main-unique):** main's unique content is idempotency/assembly-evidence machinery — locked-input verification (`contract_transaction_inputs` payload hash), package assembly lookup joining `contract_package_assemblies` to `document_objects` for sha256 verification, generated-evidence counting per slug. Marker census: integration carries 2 mentions of the assembly markers vs main's 4 — integration has partial/evolved coverage, not total absence. **Adjudication question for C5: does integration's evolved idempotency machinery semantically subsume main's payload-hash locking and per-slug evidence counting, or would convergence silently drop verification strength?**

**`lib/legal-workflow/reports.ts` (10/10 main-unique):** main's unique content is the `scoped_events` materialized CTE — org-scoped, bounded (limit 5000) legal-event read hardening. Noe's spot-check already observed scoped-CTE markers in merge output, consistent with textual union surviving; risk is semantic interaction with integration's report restructuring, not loss.

**`scripts/seed.ts` (14/15 main-unique):** main's unique content is ancillary price-version seeding — update-or-insert of `ancillary_service_price_versions` version 1 with terms-summary/version-hash machinery. Marker census: integration 1 mention vs main 2 — partial coverage; whether integration's seed evolution subsumes the update-or-insert path needs the C5 behavioral validation (seed execution is already mandatory per Noe's spec).

## Duplication-risk note

No file shows both sides adding the same-named new helper with divergent bodies (the classic silent-duplication pattern) except `contractors/[id]/page.tsx`, where identical hunk positions with near-identical content indicate convergent application of the same change, not divergent duplication. Residual duplication risk is therefore low across the clean-overlap set; the dominant risk class is **asymmetric semantic subsumption** (integration evolved past main vs. main hardening absent in integration), concentrated in the three files above.

## Method limitations (disclosed)

Line-set comparison is lexical, not AST-aware; identical logic re-expressed with different formatting reads as divergent. The subsumption questions above are exactly the domain adjudications C5 exists for — this scan prioritizes and characterizes, it does not adjudicate.
