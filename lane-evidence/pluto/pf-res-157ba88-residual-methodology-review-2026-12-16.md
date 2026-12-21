# Pluto residual-methodology review — PF-RES repair `157ba88`

**Date:** 2026-12-16  
**Scope:** evidence-only static residual review after Noe `68ef73f` and Angel `fa8c5bb`. This is not implementation, not DB/app/driver execution, and not a duplicate full acceptance review.

## Verdict

`157ba88` is confirmed as a substantial but incomplete implementation of the frozen contract. Noe and Angel have already enumerated the principal missing erratum items; this review does not restate that list except where needed. One additional independently freeze-blocking residual exists at the integration boundary: **same-statement multi-line recoupment capacity is vacuous under the current posting order**. This is not new scope; it is a direct consequence of the already-binding posted-activation and weekly-capacity semantics.

## Additional residual: same-transaction weekly-cap bypass

In `postSettlementAction`, `157ba88` inserts all `protected_floor_recoupment` events before `settlement_statements.status` is updated to `posted`:

1. the recoupment `insert ... select` runs while the recouping statement is still `approved`;
2. the trigger's canonical-week capacity query counts only existing recoupment events whose recouping statement is already `status='posted'`;
3. therefore recoupment rows inserted earlier in the same posting transaction are invisible to later rows in that same transaction;
4. after all rows are inserted, the statement is finally marked `posted`, but no capacity revalidation occurs.

Concrete arithmetic example: if the weekly cap is 4,000 cents and one posting transaction reconstructs two recoupment lines of 4,000 cents each, each row can see zero same-statement posted capacity and pass individually, producing 8,000 cents of activated recoupment against a 4,000-cent cap. The exact-one line/event assertion does not catch this because it checks correspondence, not aggregate weekly capacity.

This is a real money-path invariant violation, not merely an ordering-style mismatch. It also explains why the current repair-db capacity probes can pass while the app activation path remains defective: those probes insert recoupments against statements already shaped as `posted`, while the application path inserts before posting.

## Minimum correction already inside frozen scope

The existing frozen ordering correction is sufficient to close this residual if implemented exactly:

- update the statement to `posted` before reconstructing recoupment events, inside the same posting transaction;
- add the missing trigger requirement that the recouping statement itself is `posted`;
- then same-transaction rows inserted earlier become visible to the canonical-week capacity query for later rows.

A non-vacuity test must exercise the application/posting shape rather than only pre-posted direct fixtures:

- negative control: two recoupment lines whose sum exceeds the same canonical-week cap fail posting and activate nothing;
- positive control: multiple lines whose sum is within the cap post successfully and exactly-one correspondence still passes;
- direct-SQL control: a recoupment event on an unposted recouping statement is rejected even when the line shape is otherwise exact.

## Secondary conformance mismatch

The frozen blueprint's posting reconstruction SQL included deterministic `order by sl.created_at, sl.id`; `157ba88` omits the `ORDER BY`. PostgreSQL documents that row-level `BEFORE` triggers see rows previously processed by the same outer command, but that multi-row visit order is not generally predictable. The missing `ORDER BY` is therefore a real reproducibility/determinism mismatch even though the aggregate over-capacity outcome should eventually fail closed once posted-status ordering is corrected. It should be repaired in the same pass rather than waived silently.

## Relationship to existing reviews

Noe's ordering concern is therefore sharper than “the trigger gate will fail once added”: even before that gate is added, the current order makes same-statement capacity aggregation non-probative. Angel's six missing erratum items remain correct and mandatory. The Gate-C findings reproduced by Noe are also consistent with the current test source shape: exact-target `users` fixture inserts remain in the actions suite, interpolation remains in the repair-db statement helper, and target-free migration-fixture update/delete callbacks remain present. Those are test-governance blockers for exact-tip validation, not evidence that the production-money-path findings are false.

## Freeze disposition

Hold PF-RES acceptance. The second implementation pass should treat the same-transaction capacity bypass as part of the existing frozen contract, not a scope expansion or post-freeze hardening item.
