# Pluto escrow-0248 probe-methodology review

**Date:** 2026-12-17  
**Scope:** evidence-only pre-implementation review of CTO repair directive `6993265` and Alva implementation inputs `7ceca27`. No implementation, DB access, app execution, migration edit, or test edit. This does not duplicate Viktor's live FAIL proof; it reviews whether the required repair proof can be non-vacuous.

## Verdict

The migration rename plan is sound and Alva's catalog facts are sufficient for Arsen to implement safely. The main residual risk is probe methodology: a race test that accepts either application-dedup or database-catch outcomes cannot prove the renamed constraint binding actually fires, because both paths intentionally surface the same idempotency-conflict redirect.

A deterministic `posting_batches` collision probe should be required in addition to whatever concurrency test is used. Otherwise the repair can false-pass through the pre-existing application dedup path while the catch remains dead.

## Sound parts of the repair plan

1. Renaming the real four-column unique constraint to `posting_batches_source_unique` is the smallest correct repair; the existing catches then become live without product-code behavior redesign.
2. Alva's generated-name and constraint-inventory evidence removes the important naming assumption risk. The auto-name is exactly the 63-byte PostgreSQL truncation edge, so hard-coding even that generated name would be brittle; definition-driven lookup plus fail-loud absence behavior is the right migration shape.
3. A live catalog-identity assertion is necessary. It is the direct regression control for the original dead-binding class: the database must actually contain a constraint named `posting_batches_source_unique` on `posting_batches`.

## Non-vacuity residual in the proposed behavioral race proof

Alva's recommended race shape is directionally correct: two escrow accounts are required because same-account reuse is serialized by the account row lock and cannot reach the `posting_batches` backstop. The existing live test at `tests/unit/escrow-interest-concurrency.test.ts` lines 181–217 uses the same account and therefore cannot exercise the catch path at all.

But even the two-account race has an evidentiary trap if it accepts either internal path:

- If one writer commits before the other performs the org-wide dedup query, the loser is rejected by application dedup.
- If both pass dedup before either commits, the loser should hit the `posting_batches` unique constraint and be rejected by the catch.
- Both rejection paths intentionally produce the same user-visible `error=interest-payment-idempotency-conflict` redirect.
- Therefore “exactly one paid + exactly one conflict + zero raw 23505” does not distinguish dedup-caught from catch-fired. The test can pass while the renamed constraint binding is still dead.

Repeating the race does not fix the epistemic problem unless the test can prove the database violation was actually reached. Timing alone is not a witness.

## Minimum non-vacuous probe addition

Add a deterministic collision fixture:

1. Arrange a committed `posting_batches` row with the same `(organization_id, legal_entity_id, source_type='escrow_cash_disbursement', source_reference='interest-payment:<key>')` the action will use, but without any matching escrow transaction row.
2. Invoke `payEscrowInterestAction` once with that key.
3. The application dedup cannot see the collision because it searches `escrow_transactions`, not `posting_batches`; the action must proceed into `postEscrowJournal` and hit the real unique constraint.
4. Assert the user-visible outcome is the conflict redirect and not raw `23505`/`duplicate key`.
5. Pair with the catalog-identity assertion that `posting_batches_source_unique` exists.

That probe forces the exact error path deterministically and makes source-text pinning unnecessary. A concurrent two-account test remains valuable as a realistic race regression, but it should be treated as supplemental unless it carries a reliable witness that the backstop was reached.

## CTO adjudication point

CTO's wording requires a “live concurrent duplicate-insert forcing the backstop.” The deterministic collision probe is not literally concurrent, but it is the only simple black-box shape that guarantees the backstop is reached and makes the catch observable. Recommended disposition: accept the deterministic collision probe as the mandatory non-vacuous binding proof, and keep the two-account concurrency probe as a secondary realism/control test. If strict concurrency is mandatory, the test needs an explicit overlap/backstop witness; accepting either conflict outcome is not enough.

## Bottom line

Proceed with the rename migration design. Do not certify the repair on source-text assertions or an ambiguous race outcome. Require live catalog identity plus a deterministic forced-collision redirect proof; otherwise the dead-binding class can recur undetected.
