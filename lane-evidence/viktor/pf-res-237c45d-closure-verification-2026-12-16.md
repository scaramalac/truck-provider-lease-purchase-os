# Viktor adversarial verification — PF-RES final closure `237c45d` (migration 0247)

**Verdict: PASS** — all three Alva residual findings empirically closed on the live dev DB;
zero regression on the 8-probe rereview suite; CAPORDER regression test verified
non-vacuous at source. Two non-blocking OBS items below.

## Method

- Rebased to tip `67415a4`; reviewed `237c45d` diff (migration + 3 test files + registry).
- Applied `0247_pfres_final_closure_origin_gate_lineage_orphan_symmetry.sql` to the local
  dev DB via `MIGRATION_DATABASE_URL` (owner role; `db:migrate` refuses on pre-existing
  ledger hash drift for 0221/0224 — unrelated to this change).
- Ran staged closure probes (`pf-res-closure-probes/closure-probes.tmp.mts`) — the same
  suite that recorded the pre-fix baseline on `0f511a0`.
- Re-ran rereview suite (`pf-res-rereview-probes/review-probes.tmp.mts`, refactored to
  F-1-compatible draft→post fixtures at `c52718c`).
- Local vitest: repair-db + waterfall-db **17/17**, lifecycle-actions **16/16** (incl. the
  new CAPORDER regression test).
- `scan:gate-c` regeneration at tip: 0 violations (artifact restored byte-for-byte —
  grandfathered file not committed).

## Probe results — pre-fix → post-fix flip

| Probe | `0f511a0` (pre-0247) | `237c45d`+0247 (live) |
|---|---|---|
| F1 deferral on posted origin | FAIL — INSERTED | **PASS — REJECTED** "cannot be created against a finalized origin statement" |
| F1 deferral on corrected origin | FAIL — INSERTED | **PASS — REJECTED** |
| F1 deferral on void origin | FAIL — INSERTED | **PASS — REJECTED** |
| F1 deferral on draft origin (control) | PASS — INSERTED | **PASS — INSERTED** |
| F2 null-lineage recoupment_reversal | FAIL — INSERTED | **PASS — REJECTED** "require structured reverses_event_id lineage" |
| F2 paired reversal (control) | PASS — INSERTED | **PASS — INSERTED** |
| F2 wrong-amount reversal (control) | PASS — REJECTED | **PASS — REJECTED** |
| F3 paired orphan excluded from assert | FAIL — assert raised | **PASS — assert PASSED** (line moved off-statement; only discriminating shape) |
| F3 unpaired orphan still flagged | PASS — assert raised | **PASS — assert raised** (non-vacuity control intact) |
| F3 source paired-exclusion | FAIL — absent | **PASS — present** (orphan_events block, migration :331-336) |
| P1–P8 rereview suite | 8/8 | **8/8 — zero regression** |

## Source review of `237c45d`

- **F-1** (`0247:76-78`): rejects deferral facts on `posted/corrected/void` origins —
  exactly the CTO-named finalized states; placed after lineage, before origin-line check.
- **F-2** (`0247:135-137`): null `reverses_event_id` raises before the pairing checks;
  residual `is not null` wrapper is dead-but-harmless. All app reversal writers
  (`settlements.ts:1026,1109`) already pass lineage — no app-path breakage.
- **F-3** (`0247:331-336`): `orphan_events` gains `not exists` paired-exclusion with
  `event_type='recoupment_reversal'` predicate — semantically identical to the
  orphan_lines/mismatched exclusions (the check constraint already guarantees only
  reversals carry `reverses_event_id`).
- **CAPORDER regression test** (actions suite): real `postSettlementAction` path — inflates
  a real approved draft's recoupment lines beyond the stored weekly cap via direct line
  inserts, asserts `/exceeds 25 percent|recoupment cap|capacity/`, then verifies atomicity
  (0 events persisted, status ≠ posted). Non-vacuous: the throw must come from the trigger
  cap inside the posting transaction; journal+status mutations roll back with it.
- **Fixture repairs**: repair-db + waterfall-db + actions suites all converted to
  draft→deferral→post ordering; the stale null-lineage reversal fixture now passes
  `reverses_event_id`; disputed-deferral probe given its own week-0 draft origin.
  Verified each edit preserves the test's original assertion target.
- **Gate-C**: scan-362..364 fixture-callback registrations for the new negative-control
  callbacks (occurrence-specific, security spot-adjudication flagged); scan-361 dropped
  as obsolete after upstream test move; artifact repins chained correctly through
  `934b0c2`→`ba2726a`. Local rescan clean.

## OBS-1 (non-blocking): deferral facts still accepted on `pending_review`/`approved` origins

Arsen implemented the CTO-literal finalized-state list (`posted/corrected/void`).
Direct-SQL probes confirm `pending_review` and `approved` origins still accept new
deferral facts. No application path inserts deferrals outside draft generation, so this
is a bypass-lane-only surface — but a fact injected between approval and posting would
activate at post without re-review. Recommend post-freeze hardening consideration: tighten
the gate to `status <> 'draft'` (draft-only fact window). Not a closure blocker — the
ordered scope is met and the economically closed states are covered.

## OBS-2 (non-blocking): committed F-3 test is non-discriminating for the orphan_events direction

Arsen's F-3 test mutates the recoupment LINE amount, which leaves `orphan_lines` firing
before `orphan_events` is ever evaluated — the test passes identically on pre-0247 code.
Coverage is nonetheless real: my F3a probe (paired event + line moved off-statement)
isolates `orphan_events` and proves the exclusion live, and Alva's `session_replication_role`
probe independently covers the same semantics. Suggest (optional) amending the committed
test to a discriminating shape in a follow-up; not a blocker since empirical coverage exists.

## Post-verification developments (18:05Z)

- **Heavy green**: run `49861986625` at content-tip `ba2726a` — completed/success
  (changes + validate). `ba2726a` is the last non-evidence commit; all later landings
  are lane-evidence/heartbeats.
- **Pluto `33e6c75` residuals reviewed**: Residual-1 converges with OBS-2 (committed
  F-3 test non-discriminating; empirical coverage carried by my F3a probe + Alva's
  `session_replication_role` probe). Residual-2 verified accurate and WIDER than
  stated: `scan-362` is a denial-probe under `fixture-callback` disposition, and the
  same pending class spans `scan-355/356/358/360` (0246) — every entry honestly marked
  "pending security-reviewer spot-adjudication". The `c-intentional-denial-probe` /
  `registered-runtime-denial-probe` taxonomy precedent exists (scan-083). This is a
  class-level Security/CTO adjudication item; the zero-count artifact proves registry
  coverage, not semantic adjudication.
- **Noe `ceeac11`**: corrected-origin open-balances visibility edge classified
  not-freeze-blocking pending CTO/Security acceptance (view is open-balance
  projection; append-only ledger retains audit lineage).

PF-RES freeze blocker is substantively closed: implementation + all lane
verifications + heavy green achieved. Formal closure awaits CTO verdict and the
Gate-C negative-control disposition class adjudication.
