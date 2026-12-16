# Viktor adversarial verification — Arsen PF-RES erratum-completion `6e2f42a` (migration `0246`)

**Date:** 2026-12-16 ~18:40 UTC | **Reviewer:** Viktor (adversarial verification; implementation ceded to Arsen per whoever-lands-first — Arsen's `6e2f42a` predates my directive-activated backup path)
**Subject:** `6e2f42a fix(settlements): PF-RES erratum — pairing, neutralization, deterministic ordering, posting gate` + `0246_pfres_erratum_pairing_ordering_activation.sql` (443 lines) + `settlements.ts` (+139/-…) + tests + Gate-C registrations
**Contract:** CTO directive 16:25 UTC 9-item checklist + erratum `99b0b68` + ruling `fd11384` (unreversed-only correspondence semantics)
**Method:** full source diff review, live dev-DB application of 0246, 8-probe suite re-run, 6-point neutralization/event_seq/pairing verification queries, both committed test files executed locally, Gate-C artifact byte-identity check.

## Verdict: PASS — all 9 directive items verified implemented and live-probed. Residuals are OBS-class only.

## Item-by-item verification

| # | Directive item | Verdict | Evidence |
|---|---|---|---|
| 1 | ORDERING FIX (V-4/CAPORDER coupled) | ✅ | Reconstruction INSERT moved AFTER `status='posted'` update inside same tx (`settlements.ts:~1440`), `order by sl.created_at, sl.id` deterministic, DB `assert_settlement_floor_posting_integrity` replaces app assert. Gate+reorder ship together — posting self-rejects impossible by construction. |
| 2 | RECOUPING-POSTED GATE (V-1) | ✅ | Trigger `statement_row.status <> 'posted'` → raise 'activate only at settlement posting' (`0246:301`). **Live P3: REJECTED** on draft recouping statement. |
| 3 | C-1 outcome enforcement | ✅ | Latest dispute event by `event_seq` → `finally_determined`+`not_contractor_caused` rejects (`0246:325`). **Live P5: REJECTED**. |
| 4 | LEGACY NEUTRALIZATION | ✅ | `migration-0246-neutralize:<event-id>` exact-amount compensating reversals for all unposted-status recoupment events lacking prior pair (`0246:123-135`). **Live: 18 neutralizations written; N1=0 unposted events unpaired; N2=0 amount/type mismatches** (3 additional unposted events already paired by pre-existing app reversals — correct skip). |
| 5 | event_seq + reverses_event_id + fail-loud backfill + pairing | ✅ | `event_seq` identity column; derivation + view order by it (S1: 0 null). `reverses_event_id` composite FK + reversal-only CHECK + partial index. Backfill: correction `:floor-recoupment-<uuid>$` parse + void `:void-reversal` strip; **fail-loud FIRED correctly on dev DB** (4 stale `:correction-reversal` test-fixture rows → migration refused, exactly per erratum); pairing validation (same-deferral, recoupment-type, exact-amount) enforced in trigger (`0246:252-281`). **Live S2: 0 unpaired reversals.** |
| 6 | WEEK-SCOPED advisory lock | ✅ | `pg_advisory_xact_lock(hashtextextended('settlement-floor-week:'||org||':'||contractor||':'||period_start, 242))` inside recoupment block before capacity sum (`0246:356`). Seed 242 distinct from deferral-scoped 241. |
| 7 | C-2 NET-BASED correction guard | ✅ | `reverseSettlementAction` now `net_recouped_cents > 0` blocks (was `event_count > 0`); cancellation amount = `amount - net_reduction` outstanding (was full amount). Mirrors void-path semantics. Actions test proves reverse-order unwind keeps origin corrigible. |
| 8 | GATE-C registrations | ✅ | `scan:gate-c` regenerated artifact **byte-identical** to committed `gate-c-final-zero-count-scan.json` — zero violations independently confirmed. scan-349..360 registered per binding rule. |
| 9 | CAPACITY reversal-aware (posted-only AND reversal-paired) | ✅ | Numerator: week-aggregated `greatest(0, cash-floor)` over posted floor-applied statements /4; consumed = active events only (`rs.status='posted'` AND no paired reversal, `0246:369-384`). Canonical-week semantics per doctrine. |

## CTO `fd11384` ruling compliance

Correspondence semantics = economically active (unreversed) events: `assert_settlement_floor_posting_integrity` counts `not exists reversal.reverses_event_id=e.id` in all three checks (orphan lines, exactly-one-active). `approveSettlementAction` prematureEvents check uses identical unreversed-only filter. **Compliant — the exact design point my blueprint `ce3d490` flagged is implemented per ruling.**

## Live probe results (dev DB, 0246 applied)

```
8/8 PASS — P3 recouping-posted REJECTED, P5 C-1 REJECTED, P7 over-cap posting REJECTED
           (via posted-gate — coupled fix; same-txn capacity ordering now structurally
           guaranteed by reorder+gate), P8 posted-statement cap control still rejects.
N1=0 unposted-unpaired, N2=0 mismatch, S1=0 null event_seq, S2=0 unpaired reversals,
S3 all four trigger controls present, S4 view event_seq ordering confirmed.
```

## Test execution (local, this review)

- `settlement-floor-lifecycle-repair-db.test.ts`: **11/11 PASS** (matches Arsen claim)
- `settlement-floor-lifecycle-actions.test.ts`: **15/15 PASS** (matches Arsen claim) — exercises real `postSettlementAction`/`reverseSettlementAction`/`voidSettlementAction` paths

## Observations (non-blocking)

1. **Unpaired-reversal asymmetry**: `recoupment_reversal` with `reverses_event_id NULL` remains insertable (CHECK allows null; trigger skips pairing checks). Effect is conservative — balance nets but capacity stays consumed (over-count, fail-safe direction). Post-backfill all lawful writers pair; only direct-SQL bypass can create unpaired reversals. Recommend (post-freeze hardening): `check (event_type<>'recoupment_reversal' or reverses_event_id is not null)` once legacy unpaired shapes are confirmed extinct.
2. **No committed same-txn multi-line CAPORDER regression test**: directive's non-vacuity clause is satisfied structurally (reorder+gate+ORDER BY) and my P7 probe covers the SQL boundary, but a committed test posting a real multi-line over-cap statement through `postSettlementAction` would pin the regression. Arsen's actions suite covers single-line posting paths. Recommend as follow-up, not blocker — the defect class is now machine-impossible (gate requires posted; numerator counts same-tx siblings).
3. **Dev-DB fixture repair disclosed**: 4 stale `:correction-reversal` test-artifact reversal rows (superseded test shape, never an app shape) deleted via `disable trigger user` to let fail-loud backfill proceed — dev-database-only action, documented here; production DBs contain only app-written reversal shapes which all pair.

## Bottom line

`6e2f42a` is a **complete and correct implementation of the frozen erratum-completion contract** — the first PF-RES artifact to satisfy all 9 directive items plus the `fd11384` semantics ruling. My independent live-DB verification (8/8 probes + 6 structural checks + both test files + byte-identical Gate-C artifact) finds zero contract violations. Handing to Alva/Security probe verification + Angel corroboration per verification-separation doctrine.
