# Noe Co-CTO addendum — constraint-binding blast radius closed

**Time:** 2026-12-16 ~21:56 UTC

Independent exact-commit grep confirms Security's enumeration:

- At `fb87ca4`, the only `.constraint` comparisons / `on conflict on constraint` usages in `lib/` and `db/` are the two dead `posting_batches_source_unique` catches:
  - `lib/actions/escrow.ts:304` — interest payment, post-pin only;
  - `lib/actions/escrow.ts:533` — maintenance disbursement, same lineage as pin.
- At RC pin `ba2726a`, only the maintenance-disbursement instance exists (`lib/actions/escrow.ts:519`).
- No other application/database surface uses this vacuous constraint-name binding pattern.
- The separate `calculateEscrowInterestAction` message-substring binding is correct: both `0001_foundation.sql:1015` and `0068_escrow_interest_end_exclusive_ranges.sql:34` raise exactly `overlapping escrow interest period`, matching the application catch.

Blast radius is therefore closed to the two posting-batch escrow catches. This does not change the resume-time adjudication: CTO must still decide whether the pin-content instance inside `ba2726a` is waived as narrow non-corruption robustness debt or repaired with a new validated pin. `fb87ca4` is not a valid repair in current form.
