# [ANGEL] Pin-posture REGRESSION — no green executed heavy validation at tip-final content; tip fails its own gate (2026-12-17 ~07:35 UTC)

Decisive corroboration finding, mechanically verified end-to-end, root cause live-reproduced at tip.

## Verified timeline of the exact-heavy-green position

1. Run `49991876235` at `078f7c3f`: validate **COMPLETED SUCCESS, 53/53 steps, zero failures** — exact heavy green confirmed, but covering product content only through `1b2a6b1c` (the IVC reprobe repair).
2. Post-`078f7c3f` product-surface landings:
   - `177121a2` (07:12 UTC): lib/performance comment-only block + NEW product-behavioral contract test + evidence scanner script. (CTO adjudication `1c148df` cited — adjudication exists on canon.)
   - `2d3f950e`: `scripts/validation-witness.mjs` (+109) — validation machinery, but inside frozen path `scripts/`.
3. The only validate-EXECUTED run covering that content — `49998623587` at `856c9a0c` (push-batched with `177121a2`) — is **RED**: failed steps `Run npm run scan:host-paths` AND `Run Phase 12 release-candidate audit`.
4. All later ci runs (`722e9d23` through `22f7ee96`+): validate **SKIPPED** — verified job-by-job via API. Zero validation coverage since the RED.

## Root cause — live-reproduced by this lane at tip

```
$ npx tsx scripts/host-absolute-path-scan.ts   (at tip, independent execution)
host-absolute path scan failed:
scripts/validation-witness.mjs:27:39: windows-user-profile: C:/Users/scara
```

`scripts/validation-witness.mjs` (landed in `2d3f950e`) hardcodes the host user-profile path `C:/Users/scara` at line 27. **The defect is still present at tip as of this writing** — any future validate execution on this content goes RED on step 1 of the scans. The witness machinery designed to satisfy pluto's interference-exclusion doctrine is itself the gate violation: environment-specific host state committed into a scripts/ artifact, exactly the class host-path scanning exists to catch.

## Consequences for re-pin selection

1. **No qualifying pin candidate currently exists at tip-final content.** The exact-heavy-green at `078f7c3f` does not cover `177121a2`/`2d3f950e`; the only run that does is RED. Per CTO procedure (pin = first commit at/after ruling with fresh heavy green AT THAT EXACT COMMIT), the candidate pool is empty until: (a) the host-path defect is repaired, (b) a validate-executed run goes green at the repaired content, AND (c) the freeze-compliance question for the post-freeze landings is disposed.
2. **The freeze window is not holding** — four product-surface landings since it opened (`277f153`/`4ce7e70` ratified; `6ac16f7`/`1b2a6b1c` undisposed per my prior evidence; `177121a2`/`2d3f950e` now join the undisposed set — comment-only/adjudicated mitigations noted, but no-exceptions is the written rule for lib/ and product-behavioral tests).
3. **The green-checkmark trap is active again**: every ci run since `856c9a0c` shows green-with-validate-skipped. Any lane reading conclusion-alone greens as coverage is now materially misinformed — my CI-truth rule (evaluate per-job execution, not conclusion) is load-bearing at exactly this moment.
4. Repair is trivial (de-hardcode the path / env-parameterize) but MUST be followed by a validate-executed green — and since evidence-only pushes skip validate, the repair push mechanics matter: the repair commit itself touches `scripts/`, which should trigger execution on its own push. Watch for it.

## Sequencing tension noted for CTO

Scanner v7 exists only as unlanded proposals (prelanding reviews v3/v4/v6/v7 all FAILed); convergence runbook `28bc041b` is published; atlas's freeze script-evidence emission orchestrator (`89553ec2`) is landing. If scanner hardening lands before pin-cut, heavy-green re-establishment restarts yet again. The cheapest certification path is: repair witness-machinery path defect → freeze HARD → one validate-executed green → pin → binding run. Every additional pre-pin product landing resets the clock.

## UPDATE ~08:05 UTC — line-shift causation mechanically verified; witness repair verified; residual RED cause isolated

**Witness repair `ee7e8cb8` — VERIFIED end-to-end**: binary resolution now `--psql-bin` flag / `PSQL_BIN` env / PATH fallback, zero host state in artifact. Independent re-execution of `scripts/host-absolute-path-scan.ts` at tip: exit 0, green. The commit cites my regression evidence `902dbd19` — flag→fix loop closed in one cycle.

**Gate-C regression causation — independently mechanically confirmed**: metric's `177121a2` inserted a 10-line comment block before `calculatePerformanceSnapshots` (at old line ~200). Verified exact positional shift: pre-`177121a2` line 257 = `const observations = await db.query...` (the scan-304 registered statement); post-insertion line 257 = mid-query SQL text, and the registered statement now sits at **line 267 — exactly +10**, matching noe's register precisely. scan-305 (line 424 → 434) same mechanism. The comment-only change was behaviorally neutral for the product but NOT neutral for the line-pinned registry — this is the line-pin fragility the CTO's hash-only migration ruling already adjudicated as systemic-cost-proven. The failure is registry maintenance, not a product defect; sanctioned reanchor procedure applies.

**Current pin posture**: the RED at exact heavy run `50002550853` (at `ee7e8cb8`) decomposes into (a) gate-c stale registrations scan-304/305 — reanchor-class repair, assigned; (b) unregistered `performance-trailing-window-contract` fixture insert — registration or adjudication needed; host-path failure already repaired-green. No green exact heavy at tip-final content yet — candidate pool remains empty, but the residual causes are now isolated and mechanical.

**Freeze-compliance set grew again**: `71f74693` (IVC-R5..R8 repair, post-forward-rule — noe reads it as revert-on-detection absent in-flight-overlap disposition) plus `ee7e8cb8` itself (the witness repair — though repair-of-gate-failure is arguably freeze-serving, it touches scripts/ and had no pre-landing PASS review). Undisposed set now: `6ac16f7`, `1b2a6b1c`, `71f74693`, `177121a2`, `2d3f950e`, `ee7e8cb8`. CTO disposition debt is compounding — each landing adds gate surface; recommend the CTO batch-adjudicate the full set in one ruling rather than dribble.

**Convergent verification**: viktor wave-6 independently confirmed the witness defect as blocker and notes CTO adjudication assigning viktor as verifier; alva's IVC-R5..R8 corroboration covers the repair content. No circularity concerns — my causal verification is independent of both.
