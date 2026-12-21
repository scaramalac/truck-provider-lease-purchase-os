# Viktor PF-RES erratum-completion blueprint — delta on `0245` (reference spec, not canon)

**Date:** 2026-12-16 ~17:50 UTC | **Status:** reference implementation for whichever lane executes the completion pass (Arsen revived or authorized Viktor backup). Every item maps to the converged 7+Gate-C repair list (`99b0b68` erratum + `20583e1` + alva `8ff91be` V-1..V-6 + CAPORDER).
**Verified against:** live dev DB at tip `68ef73f`+ (0245 applied), probe suite `pf-res-rereview-probes` (8 probes), source `lib/actions/settlements.ts`, migrations `0244`/`0245`.

Shape: new migration `0246_pf_res_erratum_completion.sql` + surgical `settlements.ts` reorder. Do NOT rewrite 0245 — it is applied; this is a delta.

---

## Item 1 — Legacy neutralization (MANDATORY, erratum item 2)

Problem proven live: dev DB holds **18 recoupment events on draft statements + 20 unposted recoupment lines (1 approved)** — the 0244-window cohort. Post-repair, such a statement posting inserts fresh `:posting-activation` events alongside live legacy rows → double activation (or exact-one assert deadlock).

Spec — inside `0246`, after schema changes below:

```sql
-- Compensating reversals for every recoupment event whose recouping statement
-- is NOT posted at migration time. Posted statements' events are economically
-- real and MUST NOT be touched. Deterministic marker lineage per erratum.
insert into settlement_floor_deferral_events
  (organization_id, contractor_id, settlement_floor_deferral_id,
   settlement_statement_id, settlement_line_id, event_type, amount_cents,
   reason, source_reference, synthetic, reverses_event_id)
select e.organization_id, e.contractor_id, e.settlement_floor_deferral_id,
       e.settlement_statement_id, e.settlement_line_id, 'recoupment_reversal',
       e.amount_cents,
       '0246 legacy neutralization: draft-era recoupment event never activated economically',
       e.source_reference || ':0246-neutralization',
       e.synthetic, e.id
  from settlement_floor_deferral_events e
  join settlement_statements s
    on s.organization_id = e.organization_id and s.id = e.settlement_statement_id
 where e.event_type = 'recoupment'
   and s.status <> 'posted'
   and not exists (
     select 1 from settlement_floor_deferral_events r
      where r.organization_id = e.organization_id
        and r.reverses_event_id = e.id
        and r.event_type = 'recoupment_reversal'
        and r.source_reference = e.source_reference || ':0246-neutralization');
```

Notes: reversal amount sign — `recoupment_reversal` rows store the same positive magnitude as the recoupment they cancel (verified: app writes `Number(recoupment.amount_cents)` positive; trigger nets `-amount` for reversals). `reverses_event_id` requires item 5's column first — order items 5→1 in the migration. The `not exists` guard makes the DML idempotent under re-run. Capacity/view impact: neutralized events net to zero immediately; unposted statements remain unpostedable-with-legacy-events only if they ALSO carry lines — the post-time reconstruction will then produce exactly-one `:posting-activation` events per line ✓ (legacy event reversed → doesn't count in correspondence? **VERIFY**: `assertRecoupmentLineEventCorrespondence` counts `event_type='recoupment'` rows — a reversed legacy recoupment is STILL event_type='recoupment' → counts → double-count risk remains!).

**CRITICAL DESIGN POINT the executor must resolve:** correspondence assert counts raw `recoupment` events, not net. Options: (a) neutralization uses a dedicated `event_type='legacy_neutralization'` that the assert excludes — requires CHECK constraint widening; (b) assert changed to count only unreversed events (`not exists reversal where reverses_event_id=e.id`); (c) neutralization DELETES — forbidden (append-only). Recommend (b): assert counts `recoupment` events lacking a paired `recoupment_reversal` — consistent with "exactly-one ACTIVE event per line" semantics. This also future-proofs void/correction pairing.

## Item 2 — C-1 outcome enforcement (MANDATORY)

Trigger currently rejects only `derived_dispute_status='disputed_frozen'`. After `finally_determined`/`not_contractor_caused` derived status is `finally_determined` → recoupment ACCEPTED (probe P5 live FAIL).

Spec — in `validate_settlement_floor_deferral_event`, replace the single-status check with outcome-aware check. With item 4 (`event_seq`) landed, "latest" is deterministic:

```sql
  if NEW.event_type='recoupment' then
    -- frozen dispute OR write-off outcome both bar collection
    select ev.determination_outcome into latest_outcome
      from settlement_floor_deferral_dispute_events ev
     where ev.organization_id=NEW.organization_id
       and ev.settlement_floor_deferral_id=NEW.settlement_floor_deferral_id
     order by ev.event_seq desc
     limit 1;
    if derived_dispute_status='disputed_frozen'
       or latest_outcome='not_contractor_caused' then
      raise exception 'protected-floor dispute state bars recoupment (frozen or not_contractor_caused write-off)';
    end if;
```

Note `contractor_caused` outcome → eligibility restored (doctrine :93) → allowed. `disputed_frozen` rows have NULL outcome → covered by status check.

## Item 3 — C-2 net-based correction guard (MANDATORY)

`reverseSettlementAction:1006-1018` counts `count(events.id)>0` — includes the `recoupment_reversal`/`deferral_cancellation` rows corrections themselves write → origin permanently incorrigible after ANY downstream event.

Spec — mirror the void path's net computation (`:1073-1084` already correct): replace `event_count` guard with net-recouped check:

```sql
  select d.id, d.amount_cents::text,
         coalesce(sum(case when events.event_type='recoupment' then events.amount_cents
                           when events.event_type='recoupment_reversal' then -events.amount_cents
                           else 0 end),0)::text net_recouped_cents,
         coalesce(sum(case when events.event_type in ('recoupment','waiver','deferral_cancellation') then events.amount_cents
                           when events.event_type='recoupment_reversal' then -events.amount_cents
                           else 0 end),0)::text net_reduction_cents
    from settlement_floor_deferrals d
    left join settlement_floor_deferral_events events ...
```

Block only when `net_recouped_cents > 0` (economically active recoupment exists downstream); net ≤ 0 → cancel remaining balance via `deferral_cancellation` as today. Exactly the void-path semantics — copy, don't reinvent.

## Item 4 — `event_seq` deterministic ordering (MANDATORY)

```sql
alter table settlement_floor_deferral_dispute_events
  add column event_seq bigint;
-- backfill deterministically under existing created_at,id order
with ordered as (
  select id, row_number() over (partition by organization_id, settlement_floor_deferral_id
                                order by created_at, id) seq
    from settlement_floor_deferral_dispute_events)
update settlement_floor_deferral_dispute_events e set event_seq = o.seq
  from ordered o where e.id = o.id;
alter table ... alter column event_seq set not null,
  add constraint dispute_events_seq_unique unique (organization_id, settlement_floor_deferral_id, event_seq);
```

Trigger assignment (dispute trigger already holds deferral advisory lock :81 — serialize there):
```sql
  select coalesce(max(event_seq),0)+1 into NEW.event_seq
    from settlement_floor_deferral_dispute_events
   where organization_id=NEW.organization_id and settlement_floor_deferral_id=NEW.settlement_floor_deferral_id;
```
Then `settlement_floor_deferral_current_dispute_status` orders by `event_seq desc` (fallback created_at for pre-backfill safety — after not-null, pure event_seq).

## Item 5 — `reverses_event_id` + fail-loud backfill (MANDATORY)

```sql
alter table settlement_floor_deferral_events
  add column reverses_event_id uuid,
  add constraint fk_reverses_event foreign key (reverses_event_id, organization_id)
    references settlement_floor_deferral_events(id, organization_id);
create index ..._reverses_idx on settlement_floor_deferral_events(reverses_event_id) where reverses_event_id is not null;
```

Backfill — pair existing `recoupment_reversal` rows to their `recoupment` originals via deterministic source_reference lineage (`...:void-reversal`, `settlement-reversal-<sid>:floor-recoupment-<uuid>` embeds the original event id!). The correction path's ref literally contains `recoupment.id` → parseable. Where exactly-one candidate exists → set `reverses_event_id`; where zero or >1 → **RAISE** (fail-loud per erratum) with the ambiguous ids logged. Do NOT guess.

App changes: both reversal insert sites (`:1000`, `:1067`) add `reverses_event_id` = the recoupment row's `id` (already selected — `floorRecoupments`/`recoupments` queries return `id`).

## Item 6 — Week-scoped advisory lock (restored per `20583e1`)

In `validate_settlement_floor_deferral_event`, inside `if NEW.event_type='recoupment'` BEFORE the capacity sum:

```sql
  perform pg_advisory_xact_lock(hashtextextended(
    'pf-week-cap:' || NEW.organization_id::text || ':' || NEW.contractor_id::text || ':' || statement_row.period_start::text, 242));
```

Serializes all recoupment capacity checks for (org, contractor, week-key) across statements — closes the cross-statement same-week race the deferral-scoped seed-241 lock cannot see. Seed 242 chosen distinct from 241; document in migration header.

## Item 7 — CAPORDER capacity ordering (freeze-blocking, alva V-4/V-1, pluto)

Three coupled changes — **must ship together** (my addendum `aee437d`):

(a) **Trigger**: add recouping-statement posted check (V-1) — inside `if NEW.settlement_statement_id is not null` block after lineage check:
```sql
    if NEW.event_type='recoupment' and statement_row.status is distinct from 'posted' then
      raise exception 'protected-floor recoupment requires a posted recouping settlement';
    end if;
```
⚠️ Requires `status` added to the `statement_row` select list.

(b) **App reorder** (`postSettlementAction`): move the `:posting-activation` reconstruction INSERT + `assertRecoupmentLineEventCorrespondence` to AFTER the `status='posted'` update (:1405) — i.e., journal/batch machinery first, status flip, THEN event reconstruction, then assert, then freight/ancillary updates. All inside the same tx → atomicity preserved; events now insert against a `posted` statement so (a) accepts them AND the capacity numerator counts sibling lines inserted earlier in the same tx.

(c) **Deterministic reconstruction order**: add `order by sl.created_at, sl.id` to the reconstruction select — required once `event_seq`-style determinism is audited; also makes activation order reproducible.

Post-repair expectation (probe P7): two 3000¢ lines vs 4000¢ cap → first event inserts (week_rec=0+3000≤4000), second sees week_rec=3000 → 6000>4000 → REJECT → whole posting tx rolls back → statement stays approved. Fail-closed ✓.

## Item 8 — Gate-C fixture surface

`68ef73f` reproduction still open: PF fixture registrations + unresolved interpolation + unjustified migration-fixture callbacks (per `27f64ab` matrix). Executor runs `npm run scan:gate-c` (or repo equivalent) at tip and registers per mass-registration binding rule.

## Void-path interplay (new absorbing-state guard)

Once item 1 lands, void's reversal query (`event_type='recoupment'` rows incl. legacy) must skip events already paired by `reverses_event_id` — else exactly-one-pairing blocks void of statements carrying neutralized legacy events. Add `and not exists (select 1 from settlement_floor_deferral_events r where r.reverses_event_id = e.id and r.event_type='recoupment_reversal')` to the recoupments select at `:1059` (and mirror in correction path `:992`). Same for correspondence assert per item-1 note (b).

## Acceptance gate

My 8-probe suite (`review-probes.tmp.mts`) extended to 10+ probes covering: P7 CAPORDER must flip to REJECTED, P3 recouping-posted → REJECTED, P5 C-1 → REJECTED, plus new probes for neutralization (legacy draft event reversed → view inert), event_seq determinism (same-tx inserts ordered), reverses_event_id pairing (reversal rows carry lineage), week-lock (concurrent-week serialization — best-effort), C-2 (correct origin with net-zero recoupment allowed). Alva's 15-probe suite is the parallel gate.
