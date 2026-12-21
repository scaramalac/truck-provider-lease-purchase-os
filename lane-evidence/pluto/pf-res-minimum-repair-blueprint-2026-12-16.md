# Pluto minimum repair blueprint — PF-RES facts-at-post completion

**Date:** 2026-12-16  
**Reviewer:** Pluto  
**Mode:** evidence-only static design packet; no implementation, database access, driver execution, app execution, or migration/test edits  
**Binding doctrine:** CTO `20583e1` closed the design race: **facts-at-post is binding**; conditional facts-at-draft is withdrawn. This blueprint collapses to that single path.

## Implementation verdict for Arsen

Use the existing draft `protected_floor_recoupment` **settlement lines** as the lawful draft-intent/staging surface. Do not create recoupment ledger events at draft. Inside `postSettlementAction`, after the statement row is updated to `posted` and inside the same transaction, reconstruct exactly one `settlement_floor_deferral_events` row per staged recoupment line with deterministic `:posting-activation` lineage, then run the DB-side exact-one assertion. Compensating reversal/cancellation machinery remains only for void/correction and legacy neutralization.

Do not edit already-landed migrations `0242`-`0244`. Add one additive migration, recommended name:

`db/migrations/0245_pfres_posting_activation_completion.sql`

Viktor's preserved `lane-evidence/viktor/pf-res-0244-migration-draft.sql` is the closest blueprint, but it cannot be copied verbatim because `0244` already created the dispute table with different column names and because Alva proved two reversal-pairing defects in that draft. Adapt it as specified below.

## 1. Migration changes — minimum exact shape

### 1.1 Recoupment reversal lineage

Add to `settlement_floor_deferral_events`:

- `reverses_event_id uuid`
- composite FK `(reverses_event_id, organization_id)` referencing `(id, organization_id)`
- CHECK: non-null `reverses_event_id` implies `event_type='recoupment_reversal'`
- partial index on `(organization_id, reverses_event_id)` where non-null

Backfill existing reversal rows before enforcing use in app code:

- correction rows: parse the original event id from the existing `...:floor-recoupment-<event-id>` suffix;
- void rows: match the original event by exact original `source_reference` after stripping the terminal `:void-reversal` suffix, same organization/deferral, `event_type='recoupment'`;
- do not guess when zero or multiple originals match; fail migration loudly.

In `validate_settlement_floor_deferral_event`, enforce:

- a reversal with `reverses_event_id` references an existing `recoupment` on the same deferral;
- no prior reversal exists for that original;
- **the reversal amount exactly equals the original event amount**.

The exact-amount rule is required because Alva's probes against Viktor's draft showed partial/over-reversal corrupts capacity. Partial reversals are not part of current doctrine; reject them unless CTO explicitly designs them.

### 1.2 Posting activation trigger semantics

Replace `validate_settlement_floor_deferral_event` with the Viktor-draft shape adapted to the landed schema. Required machine rules:

1. when `settlement_statement_id` is present, lock/read that statement and require current `status='posted'`; draft/pending/approved events are impossible at insert time;
2. for `event_type='recoupment'`, read the deferral origin statement and require origin `status='posted'`;
3. require recouping `period_start` strictly later than origin `period_start`;
4. require exact line/event correspondence: same statement, same deferral, line type `protected_floor_recoupment`, and `line.amount_cents = -event.amount_cents`;
5. reject when latest derived dispute state is `disputed_frozen`;
6. **also reject when latest final determination outcome is `not_contractor_caused`**. This is Alva C-1 and is mandatory defense-in-depth for direct-SQL bypass; do not rely only on the app-written cancellation event;
7. take the week-scoped advisory lock keyed by `(organization_id, contractor_id, recouping period_start)` before capacity evaluation;
8. compute canonical-week capacity from posted statements only, and compute consumed capacity only from active recoupment events whose recouping statement is currently `posted` and which have no paired reversal;
9. preserve balance bounds, tenant/contractor lineage, and append-only behavior from `0244`.

The exclusion constraint `settlement_statements_no_overlap_per_contractor` landed in `0244` is stricter than Viktor's trigger sketch and should be retained; no replacement is needed.

### 1.3 Open-balance view activation filter

Replace `settlement_floor_deferral_open_balances` so deferral facts are visible as economically active balances only when their origin statement is currently `posted`:

```sql
join settlement_statements origin_statement
  on origin_statement.organization_id=d.organization_id
 and origin_statement.id=d.origin_settlement_statement_id
 and origin_statement.status='posted'
```

Keep tenant/actor filtering unchanged. The view must also derive dispute state from the append-only dispute events rather than trusting mutable insert-time state.

Because facts-at-post makes unposted recoupment events impossible going forward and migration neutralization handles legacy rows, the view does not need the risky CTO-conditional draft-filter variant. If defense-in-depth filtering is added anyway, it must treat reversal rows through their paired original event; naively hiding unposted originals while subtracting visible reversals would create negative balances.

### 1.4 Neutralize pre-existing unposted draft recoupment rows

Insert compensating `recoupment_reversal` rows for every pre-existing `recoupment` event whose recouping settlement is currently `draft`, `pending_review`, or `approved` and which has no paired reversal:

- `reverses_event_id = original_event.id`
- amount exactly equal to the original event
- deterministic source reference such as `migration-0245-neutralize:<original-event-id>`
- reason identifying migration neutralization

This is mandatory under facts-at-post. When those statements later post, `postSettlementAction` creates fresh active events from their persisted lines with `:posting-activation` source references. The neutralized original rows remain immutable audit evidence but are inactive.

Include a migration negative/legacy test proving this exact upgrade shape: pre-existing draft-era recoupment rows become reversal-paired/inert, and later posting creates exactly one new active event.

### 1.5 Posting integrity function

Add Viktor's `assert_settlement_floor_posting_integrity(p_statement_id uuid)` adapted to active-event semantics:

- every `protected_floor_recoupment` settlement line for the statement has exactly one active matching `recoupment` event;
- every `recoupment` event for the statement has exactly one matching settlement line;
- amount/deferral/line/statement lineage matches exactly;
- reversal-paired legacy events do not count as active;
- raise on orphan lines, orphan events, duplicates, or mismatches.

### 1.6 Deferral fact origin gate

Port Viktor's `validate_settlement_floor_deferral` origin-state guard: reject new deferral facts whose origin statement is already `posted`, `corrected`, or `void`. Draft-origin facts remain legitimate intent records, but retroactive injection after finalization is forbidden.

### 1.7 Deterministic dispute-event ordering

The landed dispute table currently orders derived state by `created_at desc, id desc`; `created_at` is transaction-time, so two events in one transaction can tie and uuid ordering is arbitrary. Add a monotonic `event_seq` ordering surface (identity/sequence-backed), backfill existing rows deterministically, make it non-null, and use `event_seq desc` as the derived-state order. Adapt this to the landed column names (`dispute_status`, `determination_outcome`, `source_reference`); do not rename the table/schema to Viktor's draft names.

### 1.8 OBS-V-51-1/4 reconciliation lifecycle repair

`0243_reconciliation_exception_disposition.sql` already exists, so `0245` must replace/extend it additively rather than editing it:

1. extend `enforce_reconciliation_exception_disposition` to permit exactly one triage transition: `open -> exception`;
2. triage carries no attribution: `approved_by`, `approved_exception_reason`, and `approved_exception_at` must remain unchanged/null;
3. non-migration actors must be management-context actors;
4. preserve the existing attributed `exception -> approved_exception` disposition lane and immutable-field enforcement;
5. extend `reconciliation_records_approved_exception_disposition_ck` so non-`approved_exception` rows require `approved_by is null` in addition to null reason/timestamp;
6. fail migration loudly if existing rows violate the tightened CHECK; do not silently rewrite control evidence.

## 2. Application changes — minimum exact shape

All app edits are in `lib/actions/settlements.ts` plus one UI permission/display edit in `app/(authenticated)/settlements/page.tsx`.

### 2.1 Draft creation: lines are staging intent, no events

In `createSettlementDraftAction`:

- keep insertion of `settlement_lines` rows of type `protected_floor_recoupment` exactly as the staging surface;
- delete the draft-time insertion into `settlement_floor_deferral_events` currently at lines ~266-272;
- keep deferral fact creation unchanged because CTO explicitly retains draft-origin deferral facts as inert intent when origin filtering exists.

### 2.2 Approval-time versus posting-time PF-RES-4 assertions

The current `assertRecoupmentLineEventCorrespondence` cannot remain unchanged at approval time because lawful drafts now have lines but no events.

Split the assertion meanings:

- **Approval-time:** validate staging-line completeness and inertness: every recoupment line has `floor_deferral_id`, negative amount, source reference, matching deferral/contractor lineage, and no active unpaired recoupment event already exists for the statement. Do not require an event to exist.
- **Posting-time:** after event reconstruction, call `assert_settlement_floor_posting_integrity` and require exact-one line/event correspondence.

This distinction is required; otherwise either approval always fails or the economic exact-one assertion is vacuously checked too early.

### 2.3 Posting reconstruction

In `postSettlementAction`:

1. retain the statement `for update` lock and approved/unposted precondition;
2. before journal posting, the staging-line assertion may be repeated fail-closed;
3. after `update settlement_statements set status='posted' ...` and before transaction completion, insert events from persisted lines, conceptually:

```sql
insert into settlement_floor_deferral_events(
  organization_id, contractor_id, settlement_floor_deferral_id,
  settlement_statement_id, settlement_line_id, event_type,
  amount_cents, source_reference, synthetic
)
select sl.organization_id, ss.contractor_id, sl.floor_deferral_id,
       sl.settlement_statement_id, sl.id, 'recoupment',
       -sl.amount_cents, sl.source_reference || ':posting-activation', true
  from settlement_lines sl
  join settlement_statements ss
    on ss.organization_id=sl.organization_id
   and ss.id=sl.settlement_statement_id
 where sl.organization_id=$1
   and sl.settlement_statement_id=$2
   and sl.line_type='protected_floor_recoupment'
 order by sl.created_at, sl.id;
```

4. immediately call `select assert_settlement_floor_posting_integrity($1)`;
5. any trigger/assert failure must roll back the entire posting transaction, including journal and status mutation.

The `:posting-activation` suffix is mandatory because neutralized legacy draft rows retain the original line source reference under the unique `(organization_id, source_reference)` constraint.

### 2.4 Void/correction compensating machinery

Keep compensating machinery, but correct it:

- void uses `settlement.correct`, not `settlement.draft`;
- correction and void reversal inserts must populate `reverses_event_id`;
- queries selecting recoupments to reverse must skip already reversal-paired events, otherwise migration-neutralized legacy rows can be reversed twice;
- correction reversal remains required for posted statements;
- void reversal remains only for legacy/defensive cases because lawful unposted statements should have no active recoupment events after this repair.

### 2.5 Freight release in void

In the same void transaction, release all freight linked to the unposted statement:

```sql
update freight_transactions
   set settlement_statement_id=null
 where organization_id=$1
   and settlement_statement_id=$2
   and status='approved_for_settlement'
```

Also verify the number released equals the number still linked for that statement; if a linked row has an unexpected status, fail rather than silently stranding or rewriting it. Draft creation links freight without changing status, so post-repair rows should remain `approved_for_settlement` and become selectable again merely by nulling the linkage.

Update the audit payload with the released freight count.

### 2.6 Void permission and UI

- change `voidSettlementDraftAction` to `requirePermission('settlement.correct')`;
- change the settlements page void control gate from `settlement.draft` to `settlement.correct`;
- renaming the action to `voidSettlementAction` is optional, not required for correctness.

### 2.7 OBS-V-51 triage action and UI

Add `triageReconciliationExceptionAction`:

- minimum permission without inventing new RBAC surface: `settlement.approve` (same lane as the existing exception disposition action); CTO may substitute a narrower permission only by explicit amendment;
- update only `status='open'` rows to `status='exception'`;
- write no attribution fields;
- audit the triage event;
- expose a small control for `open` rows in the reconciliation table so the lawful path is actually reachable.

## 3. Gate-C five-violation repair map

The five heavy-validation failures are fixture-surface issues, not scanner bugs and not justification to weaken Gate-C.

| Violation | Smallest compliant repair |
|---|---|
| `tests/unit/settlement-floor-lifecycle-actions.test.ts` line ~72 exact-target `users` insert | Exact-register as arrangement-only fixture access in `scripts/gate-c-evidence-registry.ts` after final query text/line anchors stabilize. Use the next unused scan IDs; do not copy hashes from another file. |
| same file line ~319 exact-target `users` insert | Same treatment as a separate occurrence-specific registration. The insert arranges only synthetic users; behavior assertions remain outside `migrationFixtureDb`. |
| `tests/unit/settlement-floor-lifecycle-repair-db.test.ts` line ~30 `${startExpr}`/`${endExpr}` interpolation | Test-structure repair, not registration. Remove SQL interpolation: compute concrete ISO dates in TypeScript and pass them as parameters (`$3::date`, `$4::date` or equivalent). |
| same file lines ~378/382 target-free `migrationFixtureDb` callbacks | Register each callback occurrence-specifically as a deliberate append-only negative-control probe, or move them behind an already registered exact helper. Registration is the smaller repair; do not delete the append-only probes. |
| registry churn after test edits | Re-anchor exact file/line/sql hashes only after the final test shape; rerun scanner and preserve positive-control proof. |

CI runs `npm run scan:gate-c -- --implementation-commit "$GITHUB_SHA"` followed by `npm run validate:gate-c-scan`; the repair commit itself must scan clean at its exact commit. Do not bypass with an edited committed artifact or a weakened scanner.

## 4. Required positive/negative controls

Minimum non-vacuous test matrix:

1. draft creation persists recoupment lines but creates zero recoupment events;
2. unposted origin deferral is absent/inert in `settlement_floor_deferral_open_balances`; posting origin activates visibility;
3. direct-SQL recoupment against unposted recouping statement rejects;
4. direct-SQL recoupment against unposted origin rejects;
5. posting reconstructs exactly one event per line with `:posting-activation` and exact amount/deferral lineage;
6. orphan line blocks posting and rolls back status/journal effects;
7. duplicate/orphan event blocks the posting integrity assertion;
8. legacy pre-0245 draft-era recoupment rows are neutralized/reversal-paired and do not satisfy the active exact-one assertion; later posting creates one fresh active event;
9. posted-only weekly capacity: unposted rows contribute zero; corrected/void rows contribute zero after reversal pairing;
10. week-scoped cap negative control still rejects over-capacity recoupment;
11. `disputed_frozen` blocks recoupment;
12. direct-SQL final `not_contractor_caused` without an app cancellation still blocks recoupment (Alva C-1);
13. reversal amount mismatch and over-reversal reject;
14. correction of a posted settlement writes reversal rows with exact `reverses_event_id`;
15. void requires `settlement.correct`, releases freight linkage, restores ancillary charges, and permits a replacement draft;
16. OBS-V-51: `open -> approved_exception` rejects; management `open -> exception` succeeds with attribution null; `exception -> approved_exception` requires matching actor/reason/timestamp; non-approved rows with `approved_by` reject.

Viktor's `lane-evidence/viktor/pf-res-lifecycle-test-viktor-draft.test.ts` is a useful test blueprint but must be adapted to the landed dispute schema (`dispute_status`, `determination_outcome`, mandatory `source_reference`) and to the exact-amount reversal rule.

## 5. Explicit CTO adjudication item — correction guard asymmetry

Alva C-2 is real but not fully adjudicated: `reverseSettlementAction` blocks correction of an origin settlement when its originated deferral has **any** downstream event count, while void uses net recoupment and permits reverse-order unwinding. Because reversal rows themselves are events, a fully unwound posted origin can become permanently incorrigible.

Decision needed before implementation of that specific behavior:

- **Option 1 — intended permanence:** document that any downstream recoupment history makes the origin settlement permanently incorrigible.
- **Option 2 — lifecycle symmetry:** replace the count guard with a net/active-effects guard equivalent to void, so fully reversed downstream recoupment permits origin correction.

Pluto recommendation: Option 2 is more coherent with the existing void semantics, but this is doctrine, not something Arsen should improvise. It should not delay the mandatory facts-at-post repair unless CTO says correction behavior is inseparable from this pass.

## 6. Non-goals / prohibited improvisation

- no third hybrid activation design;
- no weakening or bypassing Gate-C;
- no edits to landed migrations `0242`-`0244`;
- no deletion of draft recoupment lines — they are the approved staging surface;
- no retention of draft-time recoupment event insertion;
- no partial reversal semantics unless CTO explicitly designs them;
- no silent treatment of OBS-V-51 or Gate-C as separate optional work.
