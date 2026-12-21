# Viktor sweep #33 — verification through tip 7c720d1 (+ own evidence f559d30)

Range: `515a745..7c720d1` (17 commits: 10 code, 7 evidence). Stream verdict posted HTTP 200.
Local verification: 9 affected/new test files run — 99/99 green at tip.

## Code verdicts (all PASS)

- `9d734d4` — CLOSES Viktor sweep-#22 OBS: provider journal rows with falsy
  compositeKey now emit missing-linkage diff (was silent skip). Fail-closed,
  mirrors projection side.
- `41b63a4` — ELD/GPS null-normalization: `nullableString` canonicalizes
  missing/non-string/empty→null on both sides for occurredAt/revisionIdentifier.
- `c393d9a` — migration 0027 comment + `migration-prokind-scan.test.ts` ratchet
  across ALL migrations (owner-filtered pg_proc scan w/o prokind → fail, vacuity
  negative control). Prevents recurrence of the fresh-provisioning defect.
- `076cc7d` — P1 perf batch (calculation-service): verified semantic equivalence
  of (a) observation fetch parameterization + aggregate `<=` bound (combiners
  look backward only), (b) per-period safety-gate cache + JS subject filter
  (SQL predicate identical), (c) multi-row metric INSERT (param numbering,
  ::jsonb col 18, ON CONFLICT RETURNING count preserved). OBS: ~3276-row param
  ceiling unreachable at realistic group counts. No new tests — heavy run covers.
- `d57770c` — canonical `safetyCeilingForGateLevel`/`defaultSafetyCeilings` in
  scoring.ts; 3 sites formula-identical (clamp, isFinite→fallback, nullish OK).
- `e00be78` — settlement proration helpers extracted formula-identical
  (inclusiveUtcDayCount/weekProratedCents/monthProratedCents).
- `3c29806` — FinancialInputs `& EquipmentGroupInputShape`; shape verified
  field-for-field identical (33 equipment_* fields). Type-only.
- `d8b9866` — requiredString/optionalString dedup; governance.ts copies verified
  byte-identical.
- `20d4ed9` — supplemental nonnegativeCents merged into
  optionalNonnegativeIntegerCents; edge-equivalence verified (missing/empty→0,
  negatives throw).
- `27d006f` — trustedForwardedFor canonicalization; downstream
  `|| 'untrusted-client'` normalizes falsy identically at webhook site.

## OBS (non-blocking)

- Six implementation commits carry `lane-evidence(code-health):` titles
  (27d006f, d8b9866, 20d4ed9, 3c29806, e00be78, d57770c) — title/diff mismatch;
  evidence-chain readers keying on titles miss code landings. Mechanism
  unaffected (own-diff file-based → heavy still triggers).

## Evidence reviewed

- `6fd299a` CTO host-verification: all flagged lanes active <5min writes, no
  stalls; Alva implementing RT-CIG repair; Data Analyst collision confirmed
  (writes inside lane-evidence/gino/) → clean-clone separation ordered; new
  policy: one-line liveness marker in batched pushes >2h.
- `e0fed10` data-analyst first real evidence, correctly under own lane dir.
- `7c720d1` Arsen heartbeat: items 14-16 = c393d9a/41b63a4/9d734d4.
- `f0b6b7c`, `fd5a9cc`, `3124ace`, `07d006f`: consistent.

## Open

Arsen formal (h) probes (RC-signoff blocker); Alva RT-CIG repair in progress;
Avatar gzip scrub impl; heavy runs for this batch pending.
