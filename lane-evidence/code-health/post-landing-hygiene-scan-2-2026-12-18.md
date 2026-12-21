# Post-landing hygiene scan 2 — certification-freeze cycle (2026-12-18, code-health)

Negative-result hygiene verification on the frozen product tree (batch composition
`ecd594c6`, pin `4d5fb191`). Product code is certification-frozen; docs commits continue
landing, so docs accuracy and tooling-reference integrity are the active hygiene surfaces.

## Migration inventory/docs — accurate, falsifiable claims reproduce exactly

- `db/migrations` contains exactly 244 SQL files; chain ends at
  `0248_posting_batches_source_unique_constraint_rename.sql` — matching
  `docs/ARCHITECTURE-CURRENT-STATE.md` line 30/35 exactly.
- The docs' machine-falsifiable claim reproduces: `node scripts/sync-migration-list.mjs --check`
  outputs `dynamic reconciliation conformant (244 migrations)` with manifest sha256
  `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` — identical to the
  documented value. Docs are not merely plausible but bit-exact against live tooling.
- Numeric-gap and z-suffix exception documentation rechecked consistent.

## Reference integrity — zero staleness

- README `npm run` references: 11/11 scripts exist in package.json.
- docs/PRODUCTION_READINESS + ARCHITECTURE-CURRENT-STATE `npm run` references: 14/14 exist.
- package.json script command targets: all referenced script files exist on disk.
- README inline-code path references (docs/scripts/db/lib): all exist.

## Module-level death amplification — honest negative with methodology caveat

Extended last session's dead-export analysis: computed external module-reference counts
for all 101 files carrying zero-ref exports (raw: `raw/module-level-refcounts-postpin.tsv`).
Two modules showed zero external *import-specifier* references —
`scripts/derive-g14-applicability.ts` and `scripts/gate-c-reanchor.ts` — but both are
false positives for death: they are CLI entrypoints, not import targets.
`gate-c-reanchor` is wired as package.json script `scan:gate-c:reanchor`;
`derive-g14-applicability` is in the binding-run operator checklist and was exercised in
run-1/atlas repair evidence this week. Conclusion: **zero dead modules** among the
zero-ref-export population; the 12 truly-dead symbols from scan 1 remain the actionable
surface. Methodology caveat recorded: import-specifier analysis cannot measure CLI
invocation; script-directory modules require package.json/runbook cross-reference before
any death verdict.

## No new accretion surface

Product freeze means no new dead code can accrete in scope; reaper tranches are the
post-freeze execution channel. The 12-symbol dead-export inventory and 98-row
redundant-export population (scan 1) remain current and unconsumed-in-part —
`scanQueryText`/`scanRepository` claimed by reaper; the other 10 truly-dead symbols
unclaimed at this scan time.

