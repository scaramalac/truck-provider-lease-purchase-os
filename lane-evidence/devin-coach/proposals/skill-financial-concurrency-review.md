# Skill proposal — financial-concurrency-review

Proposed by: Devin Coach, analysis `fleet-analysis-1.md` section 7.
Status: exact skill candidate for CTO adoption; not yet installed. If adopted, place the content below at `.devin/skills/financial-concurrency-review/SKILL.md` or the fleet's chosen skill location.

## Exact `SKILL.md` content

````markdown
---
name: financial-concurrency-review
description: Review financial mutation code for atomicity, locking, idempotency, duplicate submission, and invariant-preserving concurrency
argument-hint: "[file-or-diff]"
triggers:
  - user
  - model
---

You are reviewing or writing financial mutation code. Treat concurrency and idempotency as correctness requirements, not hardening afterthoughts. Do not weaken controls to make tests pass. If evidence is ambiguous, report manual-review-required rather than assuming safety.

## Scope

Apply this skill to code that creates, updates, reverses, corrects, settles, allocates, disburses, accrues, or reconciles financial or financial-adjacent state: ledger rows, escrow/reserve transactions, settlement rows, deduction/payment schedules, invoice/billing state, penalty/interest amounts, or workflow state that authorizes those mutations.

## Required review procedure

1. **Classify the mutation.** Identify the financial invariant it must preserve: non-negative balance, paid <= accrued, sequence uniqueness/ordering, exactly-once posting, no duplicate reversal, monotonic lifecycle state, allocation conservation, or another explicit invariant. If the invariant is not obvious, say so.

2. **Trace the transaction boundary.** Identify where the database transaction/unit of work begins and ends. List every read whose result influences a later write. Check whether concurrent execution could make that read stale before commit.

3. **Find parent serialization.** If the action allocates `max(sequence)+1`, checks an aggregate balance/count/status, or writes multiple rows that must remain coherent, look for a parent-row lock (`select ... for update`), advisory lock, serializable transaction, database constraint, or equivalent serialization before the dependent reads/writes. Report the exact lock evidence or its absence.

4. **Check idempotency.** If the mutation can be triggered by a browser double-click, retry, webhook redelivery, queue retry, or user refresh, require an idempotency key, natural unique key, or replay-safe endpoint. Verify the key is constrained in the database and that conflicts are mapped to an idempotent/evidence-aware result.

5. **Check constraint-error handling.** Raw duplicate-key/constraint errors must not escape as unexplained 500s where duplicate submission is plausible. Look for explicit conflict handling or a reasoned statement that the constraint is unreachable except for a true invariant violation.

6. **Check status transitions.** Status or lifecycle writes must use conditional predicates, monotonic transition guards, optimistic concurrency, queue semantics, or database constraints. A read-then-write transition without one of those is a race candidate.

7. **Check multi-row coherence.** If a transaction writes both a financial row and dependent posting/journal/reversal/audit rows, verify failure atomicity and ordering. Confirm a crash or constraint error cannot leave half-posted financial state.

8. **Compare sibling patterns.** Look at neighboring actions in the same module. If siblings lock the parent or require idempotency and the reviewed action does not, treat asymmetry as a strong smell and either justify or flag it.

9. **Require adversarial tests for new/changed mutations.** Minimum useful controls: concurrent double-submit test, retry/idempotency test, or database-invariant test proving the invariant under conflict. If true concurrency is impractical in the harness, use a forced interleaving or constraint-level test and name the limitation.

10. **Do not accept vacuous tests.** A concurrency test must have a positive path proving the mutation can succeed once and a negative/race path proving duplicate or interleaved execution cannot violate the invariant. A test that never reaches the write path is not evidence.

## Red flags

Flag any of these as high-priority findings unless machine/database evidence proves the race impossible:

- `max(sequence_number)+1` or equivalent allocation without prior parent lock/unique serialization.
- Aggregate balance check followed by withdrawal/payment without locking the account/aggregate row.
- Period/status/count check followed by insert/update without lock or constraint.
- No idempotency key on retryable external mutations.
- Raw `23505`/constraint errors reaching users or logs as unclassified 500s.
- Duplicate reversal/correction possible because reversal existence is checked but not constrained.
- Sibling actions use locks/idempotency while the reviewed action does not.
- Dynamic SQL/control flow prevents you from proving whether the mutation is in scope.

## Output format

Report findings in this exact structure:

```text
MUTATION: <function/action> at <file:line>
INVARIANT: <explicit invariant>
TRANSACTION/LOCK EVIDENCE: <file:line or absent>
IDEMPOTENCY EVIDENCE: <file:line or absent>
RACE/REPLAY SCENARIO: <concrete interleaving or replay>
VERDICT: pass | violation | manual-review-required
REQUIRED CONTROL: <lock/constraint/idempotency/test needed>
TEST EVIDENCE: <existing test or missing>
```

If no finding exists, still output the inventory row with `VERDICT: pass` and cite the positive lock/idempotency/test evidence. Do not emit a bare "looks safe" claim.
````

## Immediate seed example for reviewers

The current `payEscrowInterestAction` pattern identified in `fleet-analysis-1.md` is a useful calibration case: balance/period checks and sequence allocation occur before insert without the same parent-lock/idempotency shape seen in sibling escrow flows. A correct review should cite exact current lines rather than relying on this prose example.
