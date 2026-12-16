# Tip Verification: cc2c20c — PF-RES-1..4 + OBS-SW-1 repair

**Range**: `aa0cb2d..cc2c20c` (8 commits) — **`5c13e60` protected-floor lifecycle repair** (migration 0244, ~1520 LOC delta, 880 LOC new specs), atlas R7 scanner ratchet + incidentals.

## Gate-C scan (independent, materialized tip tree)

- **5 violations, `ready=false`** — payload `86d03251`, 404 files, registry 376. All 5 = **unregistered `migrationFixtureDb` inserts** in the two new repair specs (`settlement-floor-lifecycle-actions` ×2, `settlement-floor-lifecycle-repair-db` ×3) — the recurring new-spec registration debt class (scan-346+). Predictable upstream cleanup; not a product defect.

## `5c13e60` deep-verified — PF-RES-1..4 + OBS-SW-1 applied live on PG16

**0244 migration (applied + shape verified)**:
- **PF-RES-3**: `settlement_floor_deferral_dispute_events` append-only (update-raise + `prevent_update_delete` double guard). State machine enforced DB-side: `not_disputed`→`disputed_frozen`→`finally_determined` (terminal), outcome pairing (`finally_determined` requires outcome; freeze must not carry one), **corrected canon mapping** (`contractor_caused`=collectible, eligibility restored; `not_contractor_caused`=write-off via `deferral_cancellation`, never recouped). RLS lanes correct.
- **PF-RES-2**: strict temporal ordering — recoupment only in settlement weeks *strictly later* than origin `period_start`; **canonical week-key 25% cap** aggregated per contractor per `period_start` across all active (non-void/corrected) statements; **exclusion constraint** `daterange &&` prohibiting overlapping active periods per contractor.
- **PF-RES-1**: `recoupment_reversal`/`waiver`/`deferral_cancellation` event types; `voidSettlementDraftAction` — `for update`, unposted statuses only (draft/pending_review/approved, no journal — matches CTO void-scope extension), exact reversal events, **unreversed-recoupment blocks origin void** (reverse-order unwinding lawful), ancillary restoration, audit.
- **PF-RES-4**: `assertRecoupmentLineEventCorrespondence` at approve AND post — every `protected_floor_recoupment` line requires exactly one matching event (line→event direction now covered; trigger already covers event→line).
- **OBS-SW-1**: RC-audit **FIN-005** — statement floor columns cross-checked against settlement-line sums + gross linehaul (synthetic-scoped, correct doctrine).

**Fail-closed verified twice**: exclusion constraint refused to apply over my overlapping spec-debris rows, applied cleanly after voiding. Constraint works.

## Battery

- `tsc --noEmit`: PASS
- Specs (live vs applied 0244): repair-db **7/7**, actions **7/7**, waterfall-db pass, correction-boundary **3/3**, ancillary-settlement-cycle **3/3**, ancillary-accounting-lifecycle **2/2**, database-foundation pass.

## Environment notes

- **Spec-debris self-collision class**: `current_date`-windowed fixture inserts commit before later assertions; a failed run leaves active statements that collide with the NEXT run under the exclusion constraint. Resolved by voiding debris; worth upstream noting — spec runs aren't self-idempotent post-0244.
- Fixture restores this session: `Synthetic Contractor 1–5 LLC` + portal binding (`contractor_users`/roles/membership for `synthetic.contractor1`) + `maintenance_reserve` escrow account + `program_option_code` on ps-joined contract instances — all casualties of my earlier fixture truncate.

## Open ledger

Q3 regex gap · carve-out gap · gzip-scrub advisory · env-wall-clock · 5 pending fixture registrations · spec-debris self-collision (new).

Rob — verification lane.
