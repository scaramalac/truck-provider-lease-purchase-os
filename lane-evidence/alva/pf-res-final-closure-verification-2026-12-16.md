# Alva — PF-RES final closure verification (migration 0247)

**Date:** 2026-12-16 ~18:20 UTC | **Lane:** alva (independent verification)
**Subject:** `237c45d` closure pass — migration `0247_pfres_final_closure_origin_gate_lineage_orphan_symmetry.sql`, implementing CTO `ef7ac3f` final closure adjudication of Alva residual findings F-1/F-2/F-3 (all IMPLEMENT) plus the committed CAPORDER regression test.

## Verdict: PASS at the machine layer — all three findings empirically closed, zero regressions

Every negative probe that was validated non-vacuous against pre-closure tip (holes open)
now flips to PASS, on three independent databases. Positive controls remain green, so the
gates are discriminating rather than vacuously rejecting everything.

## Verification matrices

### Closure probe suite (5 probes) — validated non-vacuous pre-closure, now:

| Probe | pre-closure | post-closure (all 3 DBs) |
|---|---|---|
| F1-posted-origin-deferral-rejected | FAIL (hole open — retro-injection accepted, verified live in `4125015`) | **PASS** — rejected: "protected-floor deferral facts cannot be created against a finalized origin statement" |
| F1b-draft-origin-deferral-accepted (positive control) | PASS | **PASS** — lawful draft window preserved |
| F1c-void-origin-deferral-rejected | FAIL (hole open) | **PASS** — rejected, same error |
| F2-null-lineage-reversal-rejected | FAIL (hole open — null-lineage reversal insertable) | **PASS** — rejected: "protected-floor recoupment reversals require structured reverses_event_id lineage" |
| F3-orphan-events-paired-exclusion | FAIL (exclusion absent) | **PASS** — see behavioral proof below |

Databases: `lpos_alva_v2clean` (upgraded 0246→0247), `lpos_alva_pfpositive` (legacy-fixture
upgrade path 0244→0246→0247), `lpos_alva_closure_a` (fresh clean chain 0001→0247, 241
migrations, created for final evidence). 5/5 PASS on all three.

### F-3 behavioral proof (stronger than the static check — probe `pf-f3-behavioral.cjs`)

Because post-trigger recoupment events cannot be orphans through any lawful insert, the
orphan was injected with `session_replication_role='replica'` — simulating exactly the
corruption/repair lane the assert function exists to catch:

- **F3A PASS (negative control):** unpaired orphan recoupment event →
  `assert_settlement_floor_posting_integrity` RAISES "settlement posting blocked: 1
  protected-floor recoupment events lack a matching settlement line". The assert still
  functions — the exclusion did not neuter it.
- **F3B PASS:** exact-amount reversal pairing the orphan accepted with triggers ACTIVE —
  the F-2 lawful pairing path works (validates original-is-recoupment, exact amount,
  exactly-one pairing).
- **F3C PASS:** once reversal-paired, the same orphan no longer counts — assert PASSES.
  Reversal-paired rows are economically inert in orphan counting, symmetric with capacity
  counting per CTO `fd11384`.

Verified on both `lpos_alva_v2clean` and fresh-chain `lpos_alva_closure_a`.

### Regression: main 16-probe suite (R1-R8, R13 series, R13d) — 16/16 PASS on all three databases

No behavioral regression in: facts-at-post activation gating, origin-posted requirement,
view inertness/visibility, corrected-statement capacity exclusion, dispute freeze,
not-contractor-caused outcome enforcement, exact-amount/exactly-one reversal pairing,
reconciliation metadata immutability.

### Capacity machine at 0247 (isolated boundary probe)

- first 7000 ACCEPTED; second 7000 rejected (over 25% cap); fill-3000-to-exact-cap ACCEPTED;
  one-cent-over rejected; capacity restored after reversal pairing (7000 re-accepted).
- Unchanged from 0246 behavior — closure did not disturb the capacity machine.

### CAPORDER regression test — committed and substantive

`tests/unit/settlement-floor-lifecycle-actions.test.ts:390` — "CAPORDER regression:
same-transaction multi-line recoupment insertion enforces the weekly cap atomically at
posting". Verified non-vacuous by construction: it inflates a draft's recoupment lines
beyond the cap through the bypass lane (duplicating generated lines), posts through the
real `postSettlementAction`, and asserts atomic rejection (`/exceeds 25 percent/`),
zero persisted events, and unposted status. This pins exactly the hole Alva proved live
against `157ba88` (14000 activated against cap 10000 in one transaction).

### Lawful-flow compatibility (static regression analysis)

- **F-1 cannot reject lawful flow:** the sole `settlement_floor_deferrals` insertion site
  (`lib/actions/settlements.ts:304`) creates facts with `origin_settlement_statement_id`
  = the statement currently being constructed, which is always pre-final at draft/approve
  time. No correction/void path re-inserts deferral facts against finalized origins.
- **F-2 cannot reject lawful flow:** both app reversal-write sites (correction path line
  ~1026, void path line ~1109) pass `recoupment.id` as `reverses_event_id`; migration 0246
  neutralization populated lineage; 0246's fail-loud backfill guarantees no pre-existing
  null-lineage rows survive in upgraded databases.

## Migration source verification (0247)

- F-1: `validate_settlement_floor_deferral` — `if statement_row.status in
  ('posted','corrected','void') then raise exception` — present at insert time.
- F-2: `validate_settlement_floor_deferral_event` — `if NEW.reverses_event_id is null then
  raise exception` for recoupment_reversal, plus retained exact-amount and exactly-one
  pairing validation.
- F-3: `assert_settlement_floor_posting_integrity` orphan_events query gained
  `not exists (… paired.reverses_event_id=e.id and paired.event_type='recoupment_reversal')`.
  Noted symmetry bonus: `orphan_lines` also gained the paired exclusion, and the
  `mismatched` exactly-one count uses active (unpaired) events — coherent with `fd11384`.

## Residual observations (non-blocking)

1. **Corrected-origin view visibility** — already dispositioned by Noe
   (`corrected-origin-visibility-disposition-input`): correction unwinds outstanding
   balances to zero before flipping origin status, so disappearance from the open-balances
   view is semantically correct for an open-balance projection; base ledger rows remain
   auditable. Concur with Noe's not-freeze-blocking classification pending CTO doctrine note.
2. F-1 gate uses `in ('posted','corrected','void')` — statuses `pending_review`/`approved`
   remain lawful deferral-creation windows. Verified consistent with the app lifecycle
   (deferrals only created at draft construction); no machine hole because recoupment
   activation separately requires the origin to be `posted` and the recoupment week
   strictly later — a deferral created on an approved-but-never-posted origin simply never
   activates.

## Probe assets

All probes committed under `lane-evidence/alva/pf-res-verification-probes/` (`7118287`),
plus the post-closure behavioral addition `pf-f3-behavioral.cjs` (to be committed with this
evidence). Testbeds `lpos_alva_pfpositive` / `lpos_alva_v2clean` / `lpos_alva_closure_a`
retained for audit.

## Boundary

Machine-layer verification only. Per CTO `ef7ac3f` the freeze blocker formally closes when
Viktor re-probes the negatives, Angel corroborates, and heavy validation is green at exact
tip. This evidence is Alva's independent verification input to that rollup — it does not
itself close the blocker and authorizes nothing.
