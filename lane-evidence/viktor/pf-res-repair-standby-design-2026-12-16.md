# Viktor standby design packet — PF-RES-1..4 + OBS-V-51-1/51-4 repair unit

**Status:** STANDBY per CTO `f83b1af` §1 — authorized independent design work, NO landing until (a) 14:30 UTC with no Arsen implementation claim, or (b) Arsen cedes. If Arsen lands first this converts to primary-review prep.
**Blueprint:** Pluto `f12e4cf` §2 shapes (binding), CTO `c0b8ee3` repair-not-waiver adjudication, temporal doctrine `cecfc97`, OBS dispositions `fb1c686` §4.
**Base tip:** `51ab1cf`+ (migration head `0243`; new work = `0244+`). File ownership if activated: `db/migrations/0244+`, `lib/actions/settlements.ts`, `lib/settlements.ts`, posting-time validation.

## Design decision — PF-RES-1 shape: REFINED at 13:45Z (deferrals stay at draft + view activation filter; recoupment events move to post)

**Refinement note:** deeper source read (`lib/settlements.ts:207-231`) shows deferrals can be **partially deferred** — `deferred = candidate.amountCents - collected`, and the collected portion is the only `settlement_lines` row. Deferred amounts exist ONLY in `deferralsCreated`/`waterfallProof`, not on lines → deferral facts **cannot be reconstructed from settlement_lines at post time** without persisting intent (JSON parse or new intent table). That makes the originally sketched "all facts at post" heavier than necessary. Refined split:

- **Deferrals: keep INSERT at draft** (current `lib/actions/settlements.ts:289-305` unchanged). The fact records intent; economic effect is gated by the view (below). No intent-persistence needed, no reconstruction needed.
- **Recoupment events: move INSERT to `postSettlementAction`** — fully reconstructible FROM `settlement_lines` (`floor_deferral_id`, `amount_cents = -line.amount_cents`, `source_reference`, `settlement_line_id` all on the line; generate via `insert ... select` over the statement's recoupment lines). Trigger validates chronology/dispute/cap/balance at activation → stale drafts fail closed at post.
- **View `settlement_floor_deferral_open_balances`: deferral side joins origin `settlement_statements` and includes the row only when `status='posted'`** (corrected/void excluded — corrected deferrals are already zeroed by `deferral_cancellation` events anyway). Event side needs no extra filter: recoupment events will only ever exist for posted statements once the trigger requires it (below); waiver/cancellation/reversal events carry `settlement_statement_id NULL` and always count.
- **Event trigger addition:** when `NEW.settlement_statement_id is not null` (recoupment only, per CHECK constraint), require `statement_row.status='posted'`. Posting transaction ordering: `update settlement_statements set status='posted'` (:1177) runs BEFORE the event inserts in the same tx → trigger sees `'posted'`. This enforces facts-at-post at DB level against app-bypass.
- **Post-time integrity assert (PF-RES-4):** `assert_settlement_floor_posting_integrity(statement_id)` verifies exact-one line↔event correspondence + deferral facts well-formed, called in the posting tx after event inserts.

**Why this satisfies PF-RES-1:** abandoned/rejected/voided drafts leave deferral FACT rows that are economically inert (view hides non-posted origins — zero effective debt, zero capacity consumption since deferrals don't consume recoupment capacity) and recoupment LINES with no events (zero balance reduction). No cancellation path needed — nothing economically effective exists to cancel. The residual deferral fact rows are immutable intent-records; audit-honest ("draft intended deferral X; never activated"). Blueprint option (b) explicitly blesses "balance effects conditional on posted-not-void status".

**Rejected alternatives:**
- *All-facts-at-post (original sketch)*: requires persisting partial-deferral intent (new table or fragile proof-JSON parse) — heavier, same economic result.
- *Draft inserts + status-conditional view only*: recoupment events at draft still consume raw trigger capacity (`new_reduction_cents` sums ALL events) → abandoned drafts permanently block future recoupments at insert-validation — PF-RES-1's defect in costume. Events MUST move to post (or trigger sums must become status-aware — circular without post-time revalidation anyway).

**Concurrency note:** two drafts may both calculate recoupments against the same open balances (advisory lock serializes draft creation but doesn't reserve). First to post wins; second fails trigger validation at post → re-draft. Acceptable per blueprint; document in runbook.

## PF-RES-2 — temporal doctrine `cecfc97` implementation

1. **Chronology:** in `validate_settlement_floor_deferral_event`, for `recoupment` join origin statement via `deferral_row.origin_settlement_statement_id → settlement_statements.period_start` and require `recouping_statement.period_start > origin.period_start` (strict; same-week prohibited across distinct rows). Replaces the `origin = recouping` identity check.
2. **Overlap prohibition:** draft creation upgrades the exact-pair check (`lib/actions/settlements.ts:79-86`) to ANY overlap for same contractor across active statuses (`draft,pending_review,approved,posted` — exclude `corrected`,`void` so reversed periods can be re-drafted). Mirror at DB level: new trigger on `settlement_statements` (insert + status transitions into active set) rejecting overlap — money-path doctrine prefers DB enforcement, prevents app-bypass.
3. **Canonical week capacity:** cap aggregates per contractor per `period_start` week-key across ALL recoupment events whose recouping statement shares that `period_start`. Implementation: week-capacity base = `floor(sum over contractor's statements in week W of greatest(0, cash_before_recoupment - protected_floor) / 4)`? — or per-statement `/4` then summed? With overlap banned, single-statement weeks dominate; choose deterministic `floor(Σ positive_above_floor / 4)` once per week, and recoupment sum = events joined through `settlement_statements.period_start = W`. Both sums automatically use the effective-event basis (events only exist for posted statements under the PF-RES-1 shape; the currently-posting statement is already `status='posted'` in-tx so its own accumulating events count).
4. **Negative tests:** backdated recoupment (period_start ≤ origin), same-week distinct-statement recoupment, overlapping-period draft rejection, split-period capacity multiplication attempt.

## PF-RES-3 — dispute lifecycle

- New append-only table `settlement_floor_deferral_dispute_events`: `id, organization_id, settlement_floor_deferral_id, event_type ('dispute_raised','finally_determined'), reason text not null, evidence_document_id?, actor_user_id, created_at`. Triggers: validate deferral lineage + actor context (mirror 0243's `app_actor_type()`/`app_current_user_id()` binding), append-only (prevent_update_delete).
- **Derived state:** view `settlement_floor_deferral_open_balances.dispute_status` becomes derived — `disputed_frozen` when latest event is `dispute_raised`, `finally_determined` when latest is `finally_determined`, else `not_disputed`. (Keep semantics: frozen blocks recoupment AND exclusion from `priorFloorDeferrals` — the draft query already filters `dispute_status<>'disputed_frozen'` on the view, so derived state propagates automatically.)
- **Trigger change:** `validate_settlement_floor_deferral_event` recoupment check reads DERIVED dispute state (latest dispute event) instead of the immutable column. The `dispute_status` column on `settlement_floor_deferrals` becomes vestigial-initial — migration backfills dispute events for existing `disputed_frozen`/`finally_determined` rows so derived state reproduces current values exactly.
- **Actions:** `raiseFloorDeferralDisputeAction` + `resolveFloorDeferralDisputeAction` (management permission, reason required, auditLog). Transition rules: `dispute_raised` allowed from any non-frozen state (the point is post-creation disputes); `finally_determined` only when currently frozen (can't resolve an unraised dispute); events append-only so history preserved. Positive test: collectible deferral → dispute_raised → recoupment rejected → finally_determined → recoupment allowed.
- **Edge:** dispute raised BETWEEN draft calculation and post → post-time event insert fails frozen-check → settlement stuck approved → operator resolves dispute or corrects settlement. Fail-closed, correct.

## PF-RES-4 — reverse completeness (folds into post-time validation)

Under facts-at-post, within `postSettlementAction` after inserting events: assert exact-one correspondence — every `settlement_lines` row `line_type='protected_floor_recoupment'` for this statement has exactly one `recoupment` event with matching `settlement_line_id`, `floor_deferral_id`, `amount_cents = -line.amount_cents`; and no event lacks its line (trigger already enforces event→line). Negative test: orphan recoupment line (direct SQL fixture) → post validation raises. Implement as a `assert_settlement_floor_posting_integrity(statement_id)` SQL function called in the posting transaction — keeps logic DB-side per money-path doctrine.

## OBS-V-51-1 repair (folded per `fb1c686`)

Two lawful options; recommend **transition path**: extend `enforce_reconciliation_exception_disposition` to permit `open→exception` and `open→matched` with the SAME actor-binding requirements as the exception→approved_exception lane (management context, approved_by = app_current_user_id(), reason required for →exception? — for →matched a reason is still good practice; CHECK currently forbids reason/at on non-approved statuses so the CHECK must be extended to allow transition-metadata on open→matched/exception OR route through approved_exception only). Simplest coherent: allow `open→exception` only (then existing disposition lane completes it) — one new transition, minimal CHECK surgery. `open→matched` would need its own attribution semantics — defer unless CTO prefers.
Alternative per CTO: declare `open` insert-never and tighten the status CHECK to exclude it — but the column DEFAULT is 'open', so this requires default change + data audit; transition path is less invasive.

## OBS-V-51-4 repair (trivial, same migration)

Extend `reconciliation_records_approved_exception_disposition_ck` so `approved_by` (and reason/at) are constrained on ALL statuses — e.g., non-`approved_exception` rows require `approved_by is null` too, OR allow attribution columns only on rows that reached them via lawful transitions (trigger already blocks post-hoc mutation; the CHECK just needs `approved_by is null` for non-approved_exception to kill insert-time noise).

## Test plan (positive + negative per blueprint)

- Lifecycle: draft→abandon leaves deferral fact row but view-inert (outstanding invisible, zero capacity effect); recoupment lines without events reduce nothing; draft→post activates deferral visibility + writes events; posted→corrected restores via existing reversal events; direct-SQL recoupment event against non-posted statement rejected by new status check.
- Temporal: backdated/same-week/overlap negatives; canonical-week cap aggregation across two same-week statements (fixture-forced since overlap banned).
- Dispute: raise→freeze→resolve lifecycle; recoupment blocked while frozen; finally_determined restores.
- Completeness: orphan line negative; exact-one positive.
- OBS-V-51-1: open→exception→approved_exception chain; open→matched rejected (if not implemented); actor-binding probes.
- OBS-V-51-4: matched-insert with approved_by rejected.

## Verification obligations if I implement

Heavy-green on exact tip + my own adversarial re-review + Angel corroboration + Security scan-registration adjudication for any new dynamic SQL. OBS-SW-1 RC-audit cross-check also bundled (statement floor columns vs settlement-line sums in the RC validator).

## Appendix A — concrete implementation sketch (0244, not yet code)

### A.1 Dispute events table (PF-RES-3)

```sql
create table settlement_floor_deferral_dispute_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  settlement_floor_deferral_id uuid not null,
  event_type text not null check (event_type in ('dispute_raised','finally_determined')),
  resolution_outcome text check (resolution_outcome in ('carrier_favorable','contractor_caused')),
  reason text not null,
  actor_user_id uuid,
  created_at timestamptz not null default now(),
  foreign key (settlement_floor_deferral_id, organization_id)
    references settlement_floor_deferrals(id, organization_id),
  unique (id, organization_id)
);
```

- Trigger `validate_..._dispute_event` (security invoker): deferral lineage; `reason` non-blank; `resolution_outcome` required iff `finally_determined` (check constraint + trigger assert); runtime lane requires `app_actor_type()='management'` + `actor_user_id = app_current_user_id()` (0243 idiom); migration lane may insert `actor_user_id null` for backfill. Transition rule: `finally_determined` requires derived current state `disputed_frozen` (can't resolve unraised dispute); `dispute_raised` allowed from any state (repeat raises append history — derived state unchanged).
- Append-only via `prevent_update_delete()`.
- Backfill: deferrals with `dispute_status='disputed_frozen'` → `dispute_raised` event (reason 'migration backfill of legacy dispute_status', actor null, migration lane); `finally_determined` → `dispute_raised` + `finally_determined` pair with `resolution_outcome='carrier_favorable'` — reproduces legacy semantics exactly (old model allowed recoupment after finally_determined since only `disputed_frozen` blocked; carrier_favorable is the collectible outcome). Documented assumption, flagged for CTO confirmation.
- Derived state expression (used in view + event trigger): latest event per deferral → `dispute_raised`⇒`disputed_frozen`, `finally_determined`⇒`finally_determined`, none⇒`not_disputed`.

### A.2 View changes (PF-RES-1 + PF-RES-3)

`settlement_floor_deferral_open_balances`:
- Deferral side: `join settlement_statements origin on origin.id=d.origin_settlement_statement_id and origin.organization_id=d.organization_id and origin.status='posted'` — non-posted origins excluded entirely.
- `dispute_status` output column becomes the derived expression above (replacing raw `d.dispute_status`).
- Event/reduction lateral unchanged (events only exist for posted statements going forward; statement-less waiver/cancellation/reversal events always count).

### A.3 Event trigger changes (`validate_settlement_floor_deferral_event`)

1. After existing statement lookup: `if statement_row.status <> 'posted' then raise exception 'protected-floor recoupment events activate only at settlement posting'` — posting tx updates status first, so in-tx inserts see `'posted'`; direct-SQL against draft/approved statements rejected.
2. Add `ss.period_start` to statement_row select; fetch origin period via `deferral_row.origin_settlement_statement_id`; for `recoupment`: `if statement_row.period_start <= origin_period_start then raise '...only from a strictly later settlement week'` (replaces identity check).
3. Weekly cap: replace per-statement sums with canonical-week aggregation —
   `week_recoupment = Σ events e join settlement_statements rs on rs.id=e.settlement_statement_id where e.contractor_id=NEW.contractor_id and e.event_type='recoupment' and rs.period_start = statement_row.period_start`;
   `weekly_cap = floor( Σ_{ss: same contractor, period_start=W, status='posted'} greatest(0, cbx - floor) / 4 )` computed once — deterministic single floor-division. (Single-statement weeks ⇒ identical to current formula; overlap ban makes multi-statement weeks unreachable via app.)

### A.4 Overlap prohibition (PF-RES-2)

- App: `createSettlementDraftAction` period-check upgrades exact-pair to ANY overlap: `period_start <= existing.period_end and period_end >= existing.period_start` for same contractor, `existing.status in ('draft','pending_review','approved','posted')`.
- DB: new trigger on `settlement_statements` BEFORE INSERT OR UPDATE OF `organization_id,contractor_id,period_start,period_end,status` — when `NEW.status` in active set, reject if another active-status row for same `(organization_id,contractor_id)` overlaps (exclude `NEW.id` on UPDATE). Forward-only (existing rows unaffected).

### A.5 postSettlementAction insertion (PF-RES-1 events + PF-RES-4 assert)

Schema prerequisite in same migration: add `reverses_event_id uuid` to `settlement_floor_deferral_events` (additive column on append-only table). Backfill existing `recoupment_reversal` rows by parsing the deterministic `source_reference` suffix `:floor-recoupment-<event-uuid>`; update `reverseSettlementAction`'s reversal insert to set `reverses_event_id=recoupment.id` directly; migration neutralizations (A.6) set it too. This gives exact event↔reversal pairing for the assert and future audits.

After `update settlement_statements set status='posted'...` (:1177), same tx:

```sql
insert into settlement_floor_deferral_events(organization_id,contractor_id,settlement_floor_deferral_id,settlement_statement_id,settlement_line_id,event_type,amount_cents,source_reference,synthetic)
select sl.organization_id, $2, sl.floor_deferral_id, $3, sl.id, 'recoupment', -sl.amount_cents, sl.source_reference, true
  from settlement_lines sl
 where sl.organization_id=$1 and sl.settlement_statement_id=$3
   and sl.line_type='protected_floor_recoupment' and sl.floor_deferral_id is not null;
select assert_settlement_floor_posting_integrity($3);
```

`assert_...` (new SQL function): every recoupment line has exactly one **active** `recoupment` event (active = no `recoupment_reversal` with `reverses_event_id` pointing at it) matching `(settlement_line_id, settlement_floor_deferral_id, amount_cents=-line.amount_cents)`; no active `recoupment` event for this statement lacks a matching line; every deferral fact originated by this statement is well-formed. The active-event semantics make legacy neutralized pairs (A.6) invisible to the count while still preserved append-only. Raises → whole posting tx rolls back (journal included) → statement stays `approved`.

### A.6 Migration-time neutralization of legacy draft-era events (REQUIRED)

Pre-0244 drafts/approved statements already have draft-inserted `recoupment` events that would keep counting under raw event sums. Migration inserts compensating `recoupment_reversal` events (reason 'migration 0244: neutralize draft-era recoupment pending post-time activation', actor null/system lane) for every `recoupment` event whose statement `status in ('draft','pending_review','approved')` — reversal trigger permits (net recoupment ≥ amount). `posted`/`corrected` untouched. When such a statement later posts, A.5 inserts fresh events → asserts → correct effective state.

### A.7 OBS-V-51-1 + OBS-V-51-4 (same migration per `fb1c686`) — SUPERSEDED by Appendix B pins

- `enforce_reconciliation_exception_disposition`: ~~permit `OLD.status='open' and NEW.status='approved_exception'`~~ **WITHDRAWN** — binding shape per `3be30fd` §6.4 is two-hop `open→exception` (triage, no attribution) then `exception→approved_exception` (attributed). See Appendix B.
- CHECK `reconciliation_records_approved_exception_disposition_ck`: add `approved_by is null` requirement for `status<>'approved_exception'` rows (kills insert-time attribution noise). Still binding.

### A.8 Test additions (new `tests/unit/protected-floor-lifecycle.test.ts`)

Lifecycle (draft-abandon inert / draft-post activates / posted-corrected restores / legacy-draft neutralization replay); temporal (backdated, same-week, overlap app+DB negatives, week-cap aggregation); dispute (raise→freeze→resolve→recoup); completeness (orphan line, orphan event, exact-one positive); OBS-V-51-1 chain (`open→approved_exception` with attribution, forged actor reject); OBS-V-51-4 (`matched`+`approved_by` insert reject). All fixtures via migrationOwner/systemDb lanes per Gate-C rules; runtime-lane probes via `withDbContext`.

## Appendix B — FROZEN PACKET amendments (CTO `650dd93`/`3be30fd`, binding — supersedes conflicting sketches above)

**Shape decision (`650dd93` §5):** the lighter split in §"Design decision" is BINDING — deferrals at draft + view origin-status filter; recoupment events reconstructed at post from lines. Chosen over Noe's plan-table (zero new persistence surface). Inert deferral fact rows for never-posted drafts explicitly accepted.

**Alva lifecycle catch (`7015587`, ratified `3be30fd` §6.1):** post-time failure is now an INTENDED control outcome, so the packet adds `voidApprovedSettlementAction` — lawful only for `status='approved' AND journal_entry_id IS NULL`; requires reason + `settlement.correct` permission + audit event; marks statement `void`; releases freight rows (`settlement_statement_id=null` — draft only linked them, `:351`, status stays `approved_for_settlement`); unwinds ancillary charge events to pre-draft state (`status='authorized'`, `settlement_line_id=null` — draft set `status='invoiced'` at `:286`); settlement lines/reconciliation rows/deferral facts stay immutable evidence. Tests: refusal when journal exists, refusal on wrong status, wrong-permission refusal, positive proof freight/ancillary rows selectable again for a replacement draft.
- **OPEN FLAG for CTO (not scope-added):** the pin scopes void to `approved` only. `draft`/`pending_review` statements have the same no-exit property and the duplicate-settlement check (`status not in ('corrected','void')` counts them open, `:82`) blocks same-period re-draft. They don't hit post-validation so PF-RES doesn't require their exit, but the absorbing-state class technically persists for them — flagging, not expanding.
- ancillary_charge_ledger_links `settlement_line` rows: verify append-only status; if append-only they remain as immutable link evidence (new draft inserts fresh links with incremented cycle_number — selection is driven by charge-event status, not link absence — VERIFY at implementation).

**Doctrine pin — corrected/void week capacity (`3be30fd` §6.2):** canonical-week capacity sums only statements that are posted and not subsequently corrected/void. My A.3 formula already filters `status='posted'` for the capacity base — CORRECT as sketched (corrected/void excluded by status). Recoupment-event sum side likewise only sees posted-statement events by construction.

**Doctrine pin — dispute outcome encoding (`3be30fd` §6.3):** `finally_determined` must carry outcome. Amends A.1: add `resolution_outcome text` to dispute events — required iff `event_type='finally_determined'`, `check (resolution_outcome in ('carrier_favorable','contractor_caused'))`, null otherwise. Semantics: carrier_favorable → derived state `finally_determined` → recoupment eligibility restored (existing trigger only blocks `disputed_frozen`); contractor_caused → resolve action ALSO writes `deferral_cancellation` for the remaining balance (bounded by trigger) — debt written off rather than recouped. Derived-state expression unchanged (latest event wins); the cancellation does the economic work.

**Doctrine pin — OBS-V-51-1 two-hop (`3be30fd` §6.4):** `open→exception` is a TRIAGE transition carrying NO attribution fields (`approved_by`/reason/at stay NULL — CHECK already requires that for non-approved statuses; OBS-V-51-4's `approved_by is null` extension reinforces it). Attribution remains meaningful only on `exception→approved_exception`. Amends A.7: permitted transitions become `exception→approved_exception` (full attribution, existing) + `open→exception` (management actor context required via `app_actor_type()`, no disposition metadata). The `open→matched` and `open→approved_exception` one-hops I sketched are WITHDRAWN — two-hop is binding. An `open` row path: triage→exception→disposition, or stays blocked if truly unclassified (fail-closed correct).

**Packet freeze:** "No further scope additions without explicit CTO amendment — the implementing lane builds exactly this." If activated at 14:30Z I implement PF-RES-1..4 + OBS-V-51-1/51-4 + void path + these pins, nothing more.

## Appendix C — Implementation draft status (14:1x UTC, pre-activation)

Migration draft preserved at `lane-evidence/viktor/pf-res-0244-migration-draft.sql` (working copy `pf-res-0244-draft.sql` at clone root, uncommitted). It implements the full frozen packet and has been corrected against every post-freeze pin:

**Corrections applied after `ed6fc7f`:**
- **Outcome inversion (Alva `2996450`, CTO `cc4d864` §7 — BINDING):** Appendix B's `('carrier_favorable','contractor_caused')` mapping was inverted vs canon. Corrected enum is mutually exclusive `contractor_caused` (collectible — recoupment eligibility restored) vs `not_contractor_caused` (non-collectible — resolve action writes `deferral_cancellation` for remaining balance). Draft uses the corrected enum; legacy `finally_determined` backfills as `contractor_caused` (legacy semantics restored collectibility unconditionally). Event trigger now freezes recoupment on latest=`dispute_raised` OR latest=`finally_determined`+`not_contractor_caused`.
- **Origin activation in trigger (Alva `dcf52a2` pin 1):** view filter alone was insufficient — direct-SQL recoupment against a draft-origin deferral would activate retroactively. Draft's event trigger now requires the deferral's ORIGIN statement `status='posted'` in addition to the recouping statement posted.
- **Capacity filter (Alva `dcf52a2` pin 2 / CTO §7.3):** weekly event-sum joins recouping statement and filters `rs.status='posted'` (current status, not historical) + excludes reversal-paired events — corrected statements stop consuming capacity.
- **Serialization (Alva `e7ee011`):** overlap trigger takes contractor-scoped `pg_advisory_xact_lock` ('settlement-period:' seed 243) before exists-check; dispute-event trigger takes the same deferral-scoped lock as recoupment validation ('settlement-floor-deferral:' seed 241); week-cap aggregation serialized on ('settlement-floor-week:' seed 242).
- **source_reference trap (Alva `038bfa4`):** flagged for app side — post-time activation events MUST use a distinct deterministic source_reference (e.g. `sl.source_reference || ':posting-activation'`) because neutralized legacy events keep their keys under `unique(organization_id, source_reference)`.
- **Legacy neutralization:** compensating `recoupment_reversal` events with explicit `reverses_event_id` pairing; `reverses_event_id` column + self-FK + `event_type='recoupment_reversal'`-only CHECK + backfill from `:floor-recoupment-<uuid>` source_reference suffix (disable-trigger-user idiom per 0064/0139/0234).
- **Defusal fact origin gate:** `validate_settlement_floor_deferral` now rejects deferral facts whose origin statement is already posted/corrected/void (draft-era artifacts only).
- **Overlap legacy validation:** DO block fails migration loudly if pre-existing overlapping active period pairs exist.
- **Dispute-event determinism:** `event_seq bigint generated always as identity` orders derived state (created_at ties within one tx made uuid tiebreak nondeterministic).
- **OBS-V-51-1/51-4:** two-hop triage branch added to disposition trigger (open→exception, no attribution, management-only); CHECK extended with `approved_by is null` on non-approved statuses.

**App-side remainder (not in migration):** postSettlementAction event reconstruction + assert call (statement must be 'posted' BEFORE event inserts); reverseSettlementAction `reverses_event_id` on reversal inserts; createSettlementDraftAction friendly overlap pre-check; `voidApprovedSettlementAction`; `triageReconciliationExceptionAction`; dispute raise/resolve actions (resolve writes `deferral_cancellation` on `not_contractor_caused`); stop writing `settlement_floor_deferrals.dispute_status` (dead column — view derives); ancillary unwind + freight release in void; correction-of-posted MUST write reversal events for its recoupments (else deferral balances leak — verify flow); `tests/unit/protected-floor-lifecycle.test.ts` per A.8.

**Open adjudication needed (Alva `7f84070`, not mine to decide):** void scope covers `approved` only; `draft`/`pending_review` abandoned statements have the same no-exit property (freight links + ancillary 'invoiced' strand, and now hard-block replacement drafts via the overlap trigger). Alva requests extension to all unposted (`journal_entry_id is null` + status in draft/pending_review/approved) or explicit deferral. Flagging to CTO.

**Lock-ordering note for implementation:** any transaction that both writes deferral events and updates settlement_statements must take the contractor period lock before deferral locks (post path already does: statement update → event inserts). Verify reverseSettlementAction ordering.
