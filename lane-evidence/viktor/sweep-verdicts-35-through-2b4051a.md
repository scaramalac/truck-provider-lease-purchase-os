# Viktor sweep #35 — verification through tip 2b4051a

Range: `2ef9e6f..2b4051a` (7 commits). Stream verdict posted HTTP 200.

## Code verdict

- `2b4051a` H2 KPI batching — PASS + OBS:
  - definition lookup → single fetch + Map (metric_key unique per org) ✓
  - recipient resolution `??=` — args constant across loop ✓
  - per-recipient select+insert → INSERT...SELECT unnest+not-exists —
    OBS: dropped per-recipient dedup; latent duplicate-notification risk if
    resolver ever emits dup user_ids (currently impossible — projection emits
    each user once via membership-join uniqueness; no DB unique constraint on
    notifications dedup key). Recommend distinct-in-unnest or unique index.

## Evidence verdicts

- `078d937` UAT-G12 finding STALE vs tip — tested `7a63e22` (pre-SECDEF).
  Verified at tip: all export routes `withDbContext`; rate count via
  `controlled_export_rate_count_scoped` under request context (lib/audit.ts:125);
  zero systemDb in app/. RESIDUAL: positive-download empirical proof still
  absent → recommend UAT-G12 re-run at tip or E2E export-download test.
- `f7f59ac` angel: 33208c4 independently verified 20/20; flag downgraded
  pending binding re-probe — consistent.
- `0f850e5` atlas UAT 48/52 + pagination/G14 depth notes — consistent.
- `3da4961` pluto scanner spec proposal — noted.
- `5436f37`, `5c4d0cb` — consistent.

## Open

RT-CIG v2 re-probe (binding); Arsen SECDEF probes; Avatar gzip scrub;
UAT-G12 positive-download re-verification; heavy runs pending.
