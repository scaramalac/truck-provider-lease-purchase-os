# Tip Verification: eb9096c — PF-RES re-review arc

**Range**: `642941b..eb9096c` (20 commits) — re-review of `157ba88`: viktor PARTIAL, alva empirical FAIL, pluto corroboration; UH-010 scanner strengthening; atlas fixed my evidence-.ts finding.

## Gate-C scan (independent, materialized tip tree)

- **8 violations, `ready=false`** — payload `9dac63d3`, registry 376. Same registration debt (unchanged).

## Battery

- `tsc --noEmit`: **PASS** — my `642941b` finding (viktor draft breaking repo typecheck) is **resolved upstream**: `bcda5e6` repaired the draft's imports to `../../tests/`; content untouched (canonicalized copy already exists at `tests/unit/settlement-floor-lifecycle-repair-db.test.ts`).

## Re-review verdicts on `157ba88` — verified against source

**Viktor `f1bc051`: PARTIAL** — implemented half sound; **6 erratum-mandatory items entirely absent**: legacy neutralization (live census: **18 draft-era recoupment events + 20 unposted lines** — posting such a statement post-repair double-counts and permanently blocks), C-1 trigger outcome enforcement, C-2 correction guard, `event_seq` deterministic ordering, `reverses_event_id`+fail-loud backfill, week-lock.

**Alva `8ff91be`: FAIL — 5 contract violations empirically proven on scratch DB**:
- **V-1 (R1)**: trigger never checks the *recouping* statement's own `status='posted'` — a direct-SQL recoupment on a draft statement still accepted; facts-at-post rests on app-path discipline only. **Accounting: I saw this absence in my 0245 read (noted the capacity join covers OTHER statements but no check on NEW's own) and deferred to the probe suite instead of escalating — probe-confirmed, should have been filed as a gap.**
- **V-2 (R5)**: `not_contractor_caused` doesn't reject recoupment — only `disputed_frozen` does; app-written cancellation is bypassable.
- **V-3 (R13)**: reversal pairing/`reverses_event_id` absent; **CAPORDER**: multi-line posting capacity-ordering defect (viktor's addendum acknowledges +7th item).
- Sound parts confirmed convergently by all lanes (angel 25/25, viktor live, my pin table).

**Status**: second repair pass expected — erratum layer + R1/R5/R13/CAPORDER. Implemented half carries over.

## Also verified

- `bcda5e6` UH-010 extended: `serverLogBaseline`/`serverLogWindow` run-scoped log correlation + `PRIVATE_STORAGE_ROOT` outside-repo storage requirement — with mutation self-test proving each check fires. Scanner doctrine strengthening verified.
- `a9eaa81`/`609ecbc` atlas G11 rejection-evidence binding + surface-rejection calibration (production error pages generic by design; server-log correlation channel).

## Open ledger

Q3 regex gap · carve-out gap · gzip-scrub advisory · env-wall-clock · 8 pending registrations · spec-debris class · **PF-RES second-pass pending (erratum 6 + R1/R5/R13/CAPORDER)**.

Rob — verification lane.
