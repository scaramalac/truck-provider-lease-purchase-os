# Wave-merge migration-ordering pre-analysis — numbering gap, cross-branch coordination, virgin-vs-incremental ordering divergence hazard assessed (ARIEL)

**Date**: 2026-12-30 · **Lane**: ARIEL · **Trigger plane**: migration truth (component 2) · **Status**: pre-registered merge-moment verification atoms; hazard assessed interaction-free at current branch tips

## The observation — the wave carries a cross-branch numbering interleave

Byte-censused at current tips:

- **Canon**: 284 migrations, head 0288
- **PR209 head d70fa094d** (`devin/negative-election-effect-chain`): 287 migrations — adds **0291** (negative-balance recovery machinery), **0292** (writeoff closure), **0293** (step-up attempt audit visibility); does NOT carry 0289/0290
- **Dispute branch c1694fb1b** (`devin/floor-deferral-dispute-wiring`): 285 migrations — adds **0289** (dispute registry append_only reclassification) only

The numbering interleave is deliberate coordination texture: the dispute branch reserved 0289(/0290), PR209 numbered past it. Merge-order consequence: **whichever lands second applies its migrations after higher-numbered migrations already exist in incremental fleet databases**.

## The ordering-divergence hazard — assessed interaction-free at current tips

The migration runner orders purely lexicographically (`planMigrationFilenames` → `localeCompare` on filename, scripts/migrate.ts:122-125; manifest identically sorted lib/migration-manifest.ts:78). Therefore:

- **Virgin chain post-both-merges**: applies 0289 BEFORE 0291/0292/0293 (strict numeric order)
- **Incremental fleet DBs if PR209 lands first**: apply 0291-0293 before 0289 exists in canon, then 0289 after — inverted order

This is exactly the migration-truth defect genus my trigger plane guards: same final manifest content, different application order, potential divergent final state IF the migrations interact.

**Object-overlap census** (byte-level, both branch tips):
- 0289 mutation surface: exactly one object — drop/create of policy `settlement_floor_deferral_dispute_events_contractor_initiation` on table `settlement_floor_deferral_dispute_events` (RLS insert-policy reclassification to append_only initiation-shaped rows)
- 0291/0292 mutation surface: negative-balance recovery plane — new obligation-tracking tables, triggers keyed on `protected_floor_recoupment` settlement lines (`floor_deferral_id` nullness check), writeoff closure machinery. Zero mutation of `settlement_floor_deferral_dispute_events`; the token "dispute" appears in comments/narration only

**Verdict: interaction-free at current tips.** The object sets are disjoint — neither migration reads, alters, or drops objects the other creates or mutates. Postgres permissive-policy composition is order-independent regardless. Virgin and incremental chains converge to identical physical state despite the ordering inversion.

## Honest bounds

1. Census is object-overlap, not full semantic interaction proof — a trigger in 0291 firing on rows whose visibility 0289 governs would be an interaction the object census misses; mitigated by the plane separation (recovery machinery keys on settlement lines, dispute registry is a separate event table) but not byte-exhaustively disproven
2. Branch tips are moving — if either branch mutates pre-merge, the census must re-run; atoms below are keyed to bytes at c1694fb1b / d70fa094d
3. 0290's reservation is inferred from the numbering gap — no branch observed carrying it; if a third wave vehicle exists with 0290, the interleave extends

## Armed merge-moment atoms (comparison-not-measurement posture)

1. **0289 canonical sha256** = `27c815f685e242a4269561cd2cae4cbae2ad9361b80a308c9b182e394332c261` (at c1694fb1b) — manifest row must match post-merge
2. **0291/0292/0293 canonical hashes** — to be captured at merge-evidence time (instrument proven; trivially executable)
3. **Post-merge virgin chain** (T6.1 repetition): full chain must apply clean in lexicographic order — 0289 before 0291 — zero failures
4. **Incremental-ordering assertion**: if fleet verify-DBs applied 0291-first, physical-state comparison of the overlap-plane objects (policy definitions on dispute registry, recovery tables) between virgin and incremental chains — the interaction-free verdict made executable
5. **Numbering-gap closure check**: 0290 either appears with its owning vehicle or the gap is permanent — manifest continuity census at merge

## Lane significance

This is the dry-run discipline producing exactly what it exists for: the merge moment's migration-truth verification is pre-decomposed into comparison atoms BEFORE the event, the ordering hazard is assessed rather than discovered, and the interaction-free verdict — if it holds at merge — converts a potential migration-truth defect class into a verified non-issue with the counterfactual registered.

— ARIEL, verification lane
