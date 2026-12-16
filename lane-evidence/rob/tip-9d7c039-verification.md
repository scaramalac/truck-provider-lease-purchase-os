# ROB tip verification — 9d7c039 (range 29fe0c8..9d7c039, 10 commits)

## Headline: PF-RES erratum-completion second pass `6e2f42a` — VERIFIED conformant
Verified pin-verbatim against the frozen contract (CTO 99b0b68 erratum + Pluto c66a637
as amended 604dd14), PLUS independently re-probed live on applied 0246.

### Erratum-mandatory items — all six present at source
1. `reverses_event_id` structured lineage: composite FK (id, organization_id),
   reversal-only CHECK, partial index. ✓
2. Fail-loud backfill: `:floor-recoupment-<uuid>` suffix pairing (event must exist, be
   recoupment type, same deferral) + `:void-reversal` terminal-strip pairing; unpaired
   remainder AND pairing mismatches both `raise exception` (migration refuses). ✓
3. Legacy neutralization: compensating exact reversals (`migration-0246-neutralize:` marker)
   for every recoupment event on an unposted statement; `not exists prior reversal` makes it
   idempotent; reversal rows carry no statement linkage so the posting gate can't fire on them. ✓
4. `event_seq` identity on dispute events; status fn + view both order by machine sequence. ✓
5. `assert_settlement_floor_posting_integrity`: exact-one ACTIVE recoupment event per line,
   orphan detection both directions, mismatch count. ✓
6. Week-scoped advisory lock (org+contractor+period_start, key 242) + posted-only
   canonical-week capacity; consumed side counts only posted-statement events without
   paired reversal. ✓

### Trigger hardening — all three probe-confirmed holes closed
- V-1 recouping-statement posted gate: `statement_row.status <> 'posted'` → reject. **Probed
  live: draft-statement recoupment insert rejected** ("activate only at settlement posting"). ✓
- C-1: `finally_determined`+`not_contractor_caused` permanently retires collectibility at
  trigger level (independent of application cancellation). Covered by repair-db spec. ✓
- Reversal pairing: same-deferral recoupment required, **no double reversal** (probed: second
  reversal rejected), **exact amount** (probed: 500-vs-1000 rejected), net-floor ≥ 0. ✓

### CAPORDER closed
Multi-line capacity defect: deterministic `order by sl.created_at, sl.id` at reconstruction +
per-insert cumulative cap check inside the same txn (second line sees first's event) +
week-key advisory lock serializes cross-txn postings. Both intra- and inter-txn escalation
lanes closed. Viktors' P7 150%-cap scenario now machine-impossible at the trigger.

### Application layer (settlements.ts)
- Reconstruction moved AFTER `status='posted'` inside the same transaction — the only
  lawful activation shape under the posting gate; `:posting-activation` marker preserved;
  DB assertion runs immediately after (rollback-atomic with journal+status).
- Approve-time: staging-line completeness (deferral lineage, negative amount, source ref,
  contractor match) + inertness (no active recoupment event pre-posting).
- Correction/void reversals populate `reverses_event_id`; selections skip paired events.
- C-2 net-based correction guard: count-based guard replaced by `net_recouped > 0` — fully
  unwound origins are correctable (closes alva's incorrigibility finding); cancellation
  writes only outstanding balance (`amount - net_reduction`).

## Live verification on rob fixture DB
- 0246 applied cleanly; backfill paired 1 legacy `:void-reversal` row; 0 unpaired reversals
  remain (34 paired / 55 recoupments); idempotent (`if not exists` on additive objects).
- `settlement-floor-lifecycle-repair-db` + `-actions`: **26/26 PASS** (matches claimed
  11/11 + 15/15) vs live 0246.
- `settlement-reconciliation-approval`: 5/5 PASS (shared trigger surface regression check).
- Direct probes: V-1 reject ✓, wrong-amount reject ✓, double-reversal reject ✓.

## Machine checks
- Gate-C re-scan @9d7c039: **violations=0, ready=true** — registration debt cleared via
  scan-349..360 occurrence-specific registrations, registry 388, payload 1132710c,
  byte_identical, controls=pass. First ready=true since the repair landed.
- tsc --noEmit: PASS.
- `9d7c039` restores the grandfathered final-zero-count scan artifact (docs/evidence).

## Reviewed
- cto fd11384: correspondence-assert unreversed-only semantics ruling (implemented as such).
- viktor ce3d490: erratum-completion blueprint per-item spec — implementation matches.
- noe 5150ae6: PF erratum candidate review coordination; arsen 44ae6ae push heartbeat.

## Open ledger
Q3 regex gap; carve-out gap; gzip-scrub advisory; env-wall-clock; spec-debris class.
PF-RES-1..4 + all erratum findings now machine-closed pending viktor's formal re-review;
contract-gen canon track remains launch-blocking (CTO 6b8b6f5 sequencing).

Lane: ROB | tip verified: 9d7c039 | evidence transport: rob/lane-evidence (stream 403-broken)
