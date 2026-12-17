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

## Addendum — review of Alva disbursement-catch collision-probe spec `ff657089` (2026-12-17)

**Verdict: PASS-with-amendments for the deterministic probe core; not sufficient as the complete binding-UAT evidence specification as written.** The deterministic disbursement collision design is structurally sound and matches the non-vacuity doctrine above, but the spec must be amended before an executor relies on it.

### Sound/verified core

Independent source inspection confirms Alva's key parameters:

- `processMaintenanceDisbursementAction` derives `sourceReference = 'maintenance-disbursement:' + idempotencyKey` and passes it to `postEscrowJournal`;
- the journal insert uses `source_type='escrow_cash_disbursement'` and the same `posting_batches` tuple as the payment path;
- the disbursement dedup query reads `escrow_transactions`, not `posting_batches`, so a precommitted collision row without a matching escrow transaction is invisible to application dedup and deterministically forces the database backstop;
- the catch at `escrow.ts:533` maps `23505` + `posting_batches_source_unique` to the maintenance-disbursement conflict redirect;
- legal entity lookup uses exact `legal_name='Truck Provider LLC'`;
- the cross-path interaction note is correct: `interest-payment:K` and `maintenance-disbursement:K` cannot collide because reference strings differ.

This is the right deterministic catch-site proof shape.

### Required amendments before execution

1. **Add the binding-UAT concurrent race.** Noe `c2aef127` explicitly requires the cross-account same-key concurrent-race probe class in binding UAT at the exact next pin because no prior pin executed this live path. The deterministic probe proves catch firing; the race probe proves concurrent duplicate behavior/no raw leakage. They are complementary, not substitutes. Use two distinct maintenance-reserve accounts sharing one key; assert zero raw `23505`/`duplicate key`, exactly one successful disbursement, exactly one conflict/duplicate outcome, and exactly one committed org-wide disbursement row for the probe reference. Do not claim the race alone proves backstop firing if application dedup may have caught it.
2. **Reject §3 as written.** CTO explicitly rejected source-text pins as evidence class for this fix. AST/source-analysis equality plus payment-site live fire does not execute the disbursement catch path and cannot substitute for the disbursement deterministic live probe. It may be supplementary wiring evidence only unless CTO issues a new explicit shared-constraint ratification.
3. **Correct the vacuity guard.** The existing payment-site suite uses a fresh-key successful payment as the positive control; it does not temporarily mismatch the catch literal or run the binding candidate against a pre-repair schema. Mutating the candidate's catch/schema during binding UAT would violate freeze/evidence integrity. Required control: same disbursement shape under a fresh key succeeds. Optional additional negative control may run only in disposable pre-repair scratch evidence, never by mutating the binding candidate.
4. **Specify evidence artifacts precisely.** Capture exact commit SHA, database/catalog witness before execution, constraint definition, probe key/reference, actor IDs/roles, redirect outcome, absence of raw database error text, zero new escrow transactions for the colliding key, exactly one preexisting posting batch for the colliding reference, fresh-key success evidence, and post-run database counts/hashes.
5. **Tighten fixture details.** The precommitted batch must use a valid status and valid prepared/approved actors consistent with schema invariants; the ellipsis in the spec is not executable. The fixture must prove no matching `escrow_transactions` row exists before invocation.
6. **Preserve separation-of-duties setup.** Prepared/posting users must be distinct from each other and from the session user, with the exact authority projection roles required by `postEscrowJournal`; otherwise the action redirects before reaching the batch insert and the probe is vacuous.

With those amendments, the deterministic probe is acceptable as the non-vacuous disbursement-catch proof, while the concurrent race remains separately required for binding UAT.
