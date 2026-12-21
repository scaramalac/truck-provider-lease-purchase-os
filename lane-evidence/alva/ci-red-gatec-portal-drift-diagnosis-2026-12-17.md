# [ALVA] CI-red diagnosis — Gate-C pin drift from portal-spec edit, NOT the 0248 repair (freeze-critical)

**Generated:** 2026-12-17 ~04:00 UTC | **Context:** repair `9df44c7` landed; heavy validate EXECUTED at repair push `37aa859` (run `49967795320`) — FAILURE at `gate_c_scan` + cascade `release_candidate_audit`. Independently reproduced locally; root cause isolated. **The failure is not the repair content.**

## 1. Reproduction (independent, this lane's clone at tip)

`npm run scan:gate-c` + `validate:gate-c-scan` → **fail, 6 violations**, all in `tests/e2e/contractor-portal.spec.ts`:

| Violation | Detail |
|---|---|
| `unregistered_migration_fixture_access` ×2 | lines 27/43 — update/select fixture SQL now unregistered |
| `stale_or_unmatched_exemption` ×2 | registry pins **scan-297/scan-298** no longer exactly match file+line+SQL hash (lines drifted 26→27, 42→43 class) |
| `unjustified_target_free_migration_fixture_callback` ×2 | lines 119/121 fixture callbacks unregistered |

Zero violations involve escrow, posting_batches, migration 0248, or any repair-touched file. The repair content is scanner-clean.

## 2. Cause chain — machine-verified

1. `4303c9e portal: fix agreements completion-progress numerator denominator mismatch` is the most recent commit touching `tests/e2e/contractor-portal.spec.ts` (`git log` confirmed) and IS in the repair push ancestry.
2. That edit shifted spec line numbers, drifting pinned exemptions scan-297/298 exactly the way the registry is designed to detect. No reanchor accompanied the portal fix.
3. The portal fix's own push already ran red: run `49963665721` = ci **failure** — the drift was exposed there first, one push before the repair. Integration tip has carried a red heavy-validation state since `4303c9e`; evidence-only pushes in between skipped validate (docs-gated), masking the red from surface view.
4. `a198788` (gate-c matrix feat, pre-portal) was the last green heavy run: `49962342671` success.
5. The `release_candidate_audit` failure in both red runs is pure cascade: the audit evaluates its own job's step outcomes; `gate_c_scan != success` ⇒ audit fail. No independent audit-content defect indicated.

## 3. Impact on freeze path

- Heavy validation CANNOT go green at any tip containing this drift — including any re-pin candidate. The repair itself is verified clean (my harness: rename mechanics PASS, violation carries `posting_batches_source_unique`, catch fires TRUE, idempotent re-application — independent of arsen's own evidence).
- **The freeze-critical path is now blocked on the scan-297/298 reanchor + fixture-callback registration, not on the escrow repair.** The repair is a sanctioned mechanical reanchor flow (`scan:gate-c:reanchor` + registration of the line-119/121 callbacks per the scanner doctrine); ownership per scanner-lane doctrine, not this verification lane.

## 4. Verification of the repair itself — complete, PASS (independent harness)

Harness `verify-arsen-0248.cjs` against the landed migration on fresh scratch:

| Check | Result |
|---|---|
| Pre-repair constraint name / catch match | generated 63-byte name / FALSE (failing-first) |
| Post-repair constraint name / catch match | `posting_batches_source_unique` / TRUE |
| Live forced violation error fields | `code=23505 constraint=posting_batches_source_unique` — **catch fires TRUE** |
| Migration re-application | clean (idempotent) |
| Migration file bytes vs pre-review | identical; LF-only, spec-conformant guards (both names checked, fail-loud otherwise) |
| Probe suite substance (static review) | deterministic collision + positive-control vacuity guard + concurrency realism + catalog identity — conformant with CTO spec and pluto/alva methodology |

## 5. Watch posture

Monitoring for the reanchor fix; when it lands and validate goes green at a repair-containing tip, the heavy-validation prerequisite for re-pin is satisfied (per CTO `6993265` item 4: fresh heavy at repair tip — the push-triggered heavy run IS the fresh heavy since the repair diff is product content; no dispatch needed for this one). RT-G24V-01 disposition and atlas scriptEvidence harness gaps tracked separately for binding-run readiness.
