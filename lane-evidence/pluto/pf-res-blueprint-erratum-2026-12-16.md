# Pluto erratum — PF-RES blueprint vs CTO `707599d`

**Date:** 2026-12-16  
**Mode:** evidence-only static analysis; no implementation, database access, driver execution, app execution, or migration/test edits  
**Supersedes/clarifies:** selected parts of `lane-evidence/pluto/pf-res-minimum-repair-blueprint-2026-12-16.md` (`c66a637`)

## Verdict

CTO `707599d` closes Alva C-1/C-2/C-3, but its statement that “No neutralization migration needed” is **not internally sufficient** for the legacy duplicate-activation scenario. A pre-existing unposted statement with draft-created recoupment events will either double-count or fail posting when posting-time activation inserts fresh events. One explicit dedupe/neutralization rule is freeze-mandatory. Pluto recommends the original correction: migration neutralization with exact reversal pairing.

## 1. CTO dispositions now closed

- **C-1:** mandatory. The recoupment trigger must reject latest final determination outcome `not_contractor_caused`, not only `disputed_frozen`.
- **C-2:** closed. Net-based correction guarding is binding: only positive net recoupment blocks correction after reverse-order unwinding; reversal rows alone must not cause permanent incorrigibility.
- **C-3:** mandatory as a legacy-shaped negative test. A draft-era legacy event on a never-posted statement must contribute zero to open balances and weekly capacity after repair.

## 2. Duplicate-effect analysis — the conflict is real

Scenario:

1. Before the repair, `5c13e60`-shape code creates settlement line `L` and recoupment event `E0` while statement `S` is still draft/pending/approved.
2. The new activation gate prevents **new** events on unposted statements, but it does not alter existing `E0`.
3. If the economic view/capacity logic correctly treats unposted rows as inert, `E0` contributes zero while `S` is unposted.
4. When `S` later becomes `posted`, `E0` now satisfies any posted-recoupment activation filter. At the same posting transaction, facts-at-post reconstruction inserts fresh event `E1` for the same line.
5. Result without a dedupe rule:
   - if posting integrity is correctly enforced, the exact-one assertion sees two active matching events and fails, making the legacy statement unpostable;
   - if that assertion is absent or weakened, both `E0` and `E1` can enter balance arithmetic, causing double economic effect.

Therefore “activation gate makes legacy rows inert” is true only while the statement remains unposted. It is not a complete lifecycle rule for statements that later post.

## 3. Minimum correction recommendation

Recommended minimum safe correction: **neutralize pre-existing unposted draft recoupment events in `0245` using exact reversal pairing**.

Shape:

- for each `E0` whose recouping statement is `draft`/`pending_review`/`approved`, insert one `recoupment_reversal` with `reverses_event_id=E0.id` and exactly the same amount;
- source reference deterministic, e.g. `migration-0245-neutralize:<E0.id>`;
- posting then inserts exactly one fresh `E1` with `source_reference || ':posting-activation'`;
- exact-one posting integrity counts only active, unpaired events.

This preserves immutable audit history, avoids double effect, and makes the lifecycle deterministic.

### Is reversal pairing required?

Yes, if neutralization is chosen. Source-reference suffixes alone do not give the machine a reliable active/inactive relationship. Exact pairing is required to:

- exclude neutralized `E0` from active exact-one correspondence;
- prevent duplicate reversal of the same original event;
- reject partial/over-reversal corruption;
- distinguish legacy inert rows from the fresh `:posting-activation` row.

Reversal amount must exactly equal the referenced original event amount. Partial reversal semantics are outside current doctrine and should remain rejected.

### Alternative if CTO prohibits neutralization

The only coherent alternative is posting-time dedupe/reuse: `postSettlementAction` must detect exactly one pre-existing matching event per line, not insert a fresh one, and run activation-time validation equivalent to the insert trigger because the old row was never validated at posting. That is more application complexity, weaker lineage, and easier to implement incorrectly. It is not the minimum safe path.

## 4. Scope separation for CTO ratification

### Freeze-mandatory in the facts-at-post repair

- remove draft-time recoupment event insertion;
- retain draft recoupment lines as staging intent;
- posting-time reconstruction exactly one event per line;
- approval-time line-intent/inertness validation separate from posting-time exact-one validation;
- posted-origin open-balance filtering;
- posted-only canonical-week capacity and week-scoped lock;
- explicit legacy duplicate resolution — recommended neutralization with exact reversal pairing;
- C-1 `not_contractor_caused` trigger rejection;
- C-2 net-based correction guard;
- freight release in void;
- `settlement.correct` void authority;
- OBS-V-51 `open -> exception` two-hop lifecycle and attribution CHECK tightening;
- Gate-C fixture/test repair.

### Requires explicit CTO scope decision

- **Deterministic dispute-event ordering (`event_seq`)**: technically a real machine-ordering hole because same-transaction inserts share `created_at`; small and recommended, but not directly part of the duplicate-activation defect. If CTO wants the absolute minimum freeze diff, this can be explicit hardening; if the frozen Viktor packet remains the exact standard, include it as freeze scope.
- **Structured reversal pairing beyond neutralization**: if CTO rejects neutralization and also accepts weaker correction lineage, pairing becomes hardening. Under the recommended neutralization path it is mandatory, not optional.

### Optional/post-freeze hardening unless CTO says otherwise

- adding `actor_user_id` to dispute events when audit already carries actor identity;
- backfilling legacy dispute statuses into event rows where column fallback is already coherent;
- replacing the landed overlap exclusion constraint with Viktor's trigger/lock sketch (the exclusion constraint is stricter);
- renaming `voidSettlementDraftAction` to `voidSettlementAction`;
- broader contractor-read redesign of base ledger tables, which is unnecessary under facts-at-post because recoupment events do not exist pre-post.

## 5. Erratum to Pluto blueprint `c66a637`

- Section 5 is superseded: C-2 is no longer open; net-based correction is binding.
- Section 1.4 remains Pluto's recommendation despite CTO's “No neutralization migration needed” sentence because the duplicate-activation scenario above requires some dedupe mechanism. This is now an explicit CTO confirmation point, not a silent implementation choice.
- Deterministic event ordering is reclassified as “requires explicit CTO scope decision,” not assumed mandatory.
