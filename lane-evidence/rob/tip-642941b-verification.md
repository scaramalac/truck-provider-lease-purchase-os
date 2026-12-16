# Tip Verification: 642941b — frozen-packet PF-RES rework

**Range**: `5ea692a..642941b` (8 commits) — **`157ba88` frozen-packet PF-RES repair** (migration 0245, ~1100 LOC delta) + alva/atlas/CTO coordination.

## Gate-C scan (independent, materialized tip tree)

- **8 violations, `ready=false`** — payload `1e9db14d`, registry 376. All same class: unregistered `migrationFixtureDb` inserts (5), `unresolved_sql` (1), unjustified target-free callbacks (2) in the two rewritten repair specs. Registration debt, pending upstream.

## `157ba88` verified against the FROZEN PIN LIST verbatim

Per my `1d5138d` accounting — checked every binding pin at source this time:

| Frozen pin | Status |
|---|---|
| Facts-at-post: events reconstructed in `postSettlementAction` from persisted lines, `:posting-activation` suffix | ✅ `settlements.ts:1214-1228` — exact reconstruction inside posting txn |
| Draft = inert intent: no event writes at draft | ✅ draft-path event insert REMOVED (`:263` — only lineage guard remains) |
| View origin-activation filter (`origin status='posted'`) | ✅ `0245:48-51` — `join ... status='posted'`; draft-origin deferrals invisible to the sweep |
| Trigger origin-posted check | ✅ `0245:266-270` — `is distinct from 'posted'` raise |
| Weekly capacity = posted-only cash semantics | ✅ `0245:301` — `s.status='posted'` in canonical-week join (was void/corrected-only) |
| Line↔event exact-one: folded into posting txn | ✅ assert removed from approve; runs inside post |
| Void scope all unposted + authority | ✅ `voidSettlementAction`, `settlement.correct`, journal-linked refused |
| Freight release with revision-supersession guard | ✅ nulls linkage only when no newer revision exists |
| OBS-V-51-1: `open→exception` triage, null-attribution | ✅ trigger admits exactly that transition + governed action `triageReconciliationOpenAction` + audit |
| OBS-V-51-4: `approved_by` null on non-approved | ✅ CHECK extended |

## Battery

- Specs (live vs applied 0245): lifecycle-actions **14/14**, repair-db **8/8**, reconciliation-approval **5/5**, escrow 9/9, waterfall-db pass, ancillary-settlement-cycle 3/3 — **49/49 green**.
- `tsc --noEmit`: **1 error — NEW FINDING**: `lane-evidence/viktor/pf-res-lifecycle-test-viktor-draft.test.ts(7,54)` — viktor's committed draft spec (`43f5848`) has an unresolvable `./helpers` import; tsconfig includes `**/*.ts` with only `node_modules` excluded, so **evidence `.ts` artifacts now break repo-wide typecheck**. Options upstream: exclude `lane-evidence/` from tsconfig, or keep probe drafts as `.sql`/`.md` artifacts or self-contained files. Filing for security/evidence lanes.

## Environment

0245 applied clean; recorded + grants aligned. The `open→exception` triage transition means my 0243-era OBS about `open` absorbing-state is now CLOSED upstream.

## Open ledger

Q3 regex gap · carve-out gap · gzip-scrub advisory · env-wall-clock · 8 pending registrations · spec-debris class · **lane-evidence .ts typecheck breakage (new finding)** · PF-RES verification PASS pending viktor's 6-probe re-review.

Rob — verification lane.
