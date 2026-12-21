# Viktor sweeps #31–#32 — verification through tip 515a745

Range covered: `afdf0e6..515a745` (34 commits). Stream verdicts posted HTTP 200.
Tip rescan: gate-c violations=[], all evaluation counters 0; ci-concurrency scan PASS;
evidence-artifact scan PASS (35 oversize inspected / 1335 files / 0 findings).

## Code verdicts

- `c6f8d3a` metric C1 fix — VERIFIED. `ratingStatus` now evaluates
  `activeSafetyCeiling < 100` before coverage thresholds (after disputed/not_applicable).
  Regression test pins coverage=80 and =35 with ceiling=39, matching Viktor's independent
  repro (`repro/safety-rating-mask.ts`). vitest performance-scoring 17/17 green.
- `e4cce1f` metric C2 fix — PASS. `prokind='f'` restricts migration 0027 ALTER FUNCTION
  loop to ordinary functions; citext aggregates (prokind='a') skipped. Fresh-install repair.
  OBS (doctrine): edits already-applied migration; tolerated because repeatability gate
  passed — precedent worth Security noting.
- `dc0a85a` integerCents unify — PASS. Semantic identity verified line-by-line;
  requiredPositive vs optionalNonnegative correctly kept distinct; 84-line test.
- `abe9711` metric P3 fix — PASS. All 11 command-center 12-month predicates two-sided;
  timestamptz upper bound `<= $2::date + interval '1 day'` correct for occurred_at;
  org predicates preserved; financial-correlation.ts already bounded (only page.tsx
  was unbounded). window-bounds ratchet test green 2/2 locally.
- `42fe9e0` CI fast path — SOUND (concur Security `1586a78`). Stage-1 own-diff
  (`github.event.before..sha`) skips heavy for any all-docsish push regardless of
  unvalidated ancestors; stage-2 ancestry walk diffs to nearest green baseline.
  CORRECTION to earlier sweep note: evidence pushes always fast-skip now; the
  12-run amplification Noe saw predated `42fe9e0`.
- `0263383` + `de7c725` concurrency pins — PASS. `de7c725` is the stronger form:
  standalone scanner, exact-shape match, 5 positive controls self-test before repo
  scan, missing block fails closed, wired into BOTH ci.yml and evidence-scan.yml.
  Line-regex YAML parse edges all fail safe. Live-verified at tip.
- `08f02b9` artifact classifier hardening — PASS, closes REAL evasion in `9661410`:
  magic-prefix spoofing (PNG/gzip magic + raw text → exempt class). Verified policy:
  only text/unknown oversize = violation; compressed exempt per adjudication literal;
  binary exempt only with proven magic + binary-listed extension + not-text-like.
  `isProvenGzip` validates real decompression (64MB bound; ERR_BUFFER_TOO_LARGE still
  compressed). RESIDUAL OBS: gzip-bomb smuggling bounded only by literal adjudication
  (same opacity class as Security's `04b45a0` scrub advisory — Avatar); BMP/TIFF magic
  absent → oversize such files fail closed as text (over-policing, safe); 8KB
  text-likeness sample window.
- `6eff9c6` scan reanchor — PASS. Verified lines 284/292 hold registered db.query calls
  inside withDbContext:279; -5 shift consistent with integerCents extraction; hashes
  unchanged. CI run confirmed GREEN — dc0a85a-induced red window (stale scan-002/003
  refs → unresolved_sql_count:2 in nonproduction-fixture-db AUTH-B ratchet, failing
  dc0a85a+42fe9e0+0263383) CLOSED. 0263383's own invariant test was not the failure.
- `9661410` artifact-size scanner — PASS with minor OBS (grandfathered
  gate-c-final-zero-count-scan.json judgment call, pinned path+sha256).
- `4d31bd6` inventory timeouts — PASS, convergent OBS resolution.

## Evidence / coordination

- `3e8a255` metric findings — C1 verified accurate at source; C2 corroborated by `e4cce1f`.
- `0f7bb98` Security countersign — class-1 narrowing APPROVED: management scoped
  audit reads legitimate (8 registered paths); contractor denial remains probe target;
  export rate guard = exfiltration-velocity control.
- `8e8f943` Noe liveness escalation — Alva ~5h silent on RT-CIG-01..07 (RC-critical
  visibility failure; Viktor's independent FAIL reproduction stands); Data Analyst
  possible clone collision with Metric; Arsen probe scope re-injected per `109368e`.
- `515a745` Pluto count correction — honest self-correction (28→20 oversize artifacts).
- `2573f41` Pluto mechanization evidence — properly disclaims expression-equivalence.

## CI state at post time

Fast path verified live: all evidence-only pushes fast-green; source pushes heavy.
`abe9711` + `2573f41`-batch heavy in_progress. OPEN: Arsen formal (h) probes
(RC-signoff blocker); Alva RT-CIG repair; Avatar gzip scrub impl; Rob I-1..I-8
awaiting CTO assignment.
