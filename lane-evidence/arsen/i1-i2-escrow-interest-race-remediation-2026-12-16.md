# ROB I-1/I-2 escrow interest race remediation — Arsen implementer lane evidence

Date: 2026-12-16. Branch: devin/phase11-ancillary-election-consent (direct push per doctrine).
Source findings: `lane-evidence/rob/q4-idempotency-concurrency-audit.md` (I-1 medium, I-2 medium-low).
Routing: noe triage ("either Arsen or Alva"; Alva occupied on items 4/5) + angel "money-path priority".

## Findings remediated

- **I-1** `payEscrowInterestAction`: no lock, no idempotency key, non-atomic accrued-interest and
  per-period paid-sum checks — two concurrent payments both passed and `escrow_interest_postings`
  accrued paid > accrued (overdraft); `max(sequence_number)+1` raced into raw 23505.
- **I-2** `calculateEscrowInterestAction`: no account lock; disjoint-period concurrent calculations
  raced the same sequence allocation.

## Remediation shape (mirrors the disbursement/refund sibling pattern exactly)

- Both actions now open the transaction with `select id from escrow_accounts where id=$1 and
  organization_id=$2 for update` — identical lock shape/ordering as refund/disbursement/reversal
  siblings, so every writer on an account serializes and balance/paid checks are atomic.
- `payEscrowInterestAction` requires a well-formed idempotency key (`^[A-Za-z0-9_-]{16,128}$`,
  same as maintenance disbursement), persisted as `interest-payment:<key>` in
  `escrow_transactions.source_reference` (0044 column).
- Posting-source dedup under the lock: exact retry of a committed payment redirects
  `interest-payment=duplicate`; key reuse with different parameters redirects
  `error=interest-payment-idempotency-conflict`; decided under the account lock so concurrent
  identical submissions cannot both insert.
- **Journal linkage wired**: the payment's `postEscrowJournal` call now passes
  `postingSourceReference: sourceReference` — required because the reversal journal lookup keys on
  `coalesce(original source_reference, escrow-transaction-<id>)` fallback. Without this the batch
  reference and the transaction reference diverge and reversal resolution fails closed with
  `escrow-journal-not-found`. Caught failing-first by the pre-existing netting suite in the
  CI-fidelity harness before the fix — a genuine regression interception, not a theoretical one.
  Side benefit: the posting_batches unique `(organization_id, legal_entity_id, source_type,
  source_reference)` constraint now backstops payment idempotency at the ledger layer.
- UI: pay-interest form carries a server-rendered hidden `idempotencyKey` (randomUUID), identical
  to the maintenance-disbursement form pattern; E2E submissions need no spec changes.

## Validation (CI-fidelity embedded-postgres harness: non-superuser lpos_ci migration owner,
separated runtime roles, full migration chain + seed — the exact ci.yml posture)

`tests/unit/escrow-interest-concurrency.test.ts` — new suite, **7/7 PASS**:
- 3 static wiring pins (lock-before-balance, key/dedup/conflict wiring, lock-before-period-insert)
- concurrent duplicate payments with one key: exactly 1 `interest=paid` + 1 `interest-payment=duplicate`,
  exactly 1 payment row, interest balance exactly 3000/5000
- 3 concurrent independent-key 3000-cent payments against 5000 accrued: exactly 1 winner,
  paid total exactly 3000 and never above accrued — the overdraft window is closed
- concurrent disjoint-period calculations: no raw 23505, both calculate, accrual sequences 2,3 distinct
- key reuse with different amount: conflict redirect; exact retry: duplicate; still exactly 1 payment row

Regression evidence — existing suites green against the same harness **41/41 combined**:
- `rob-escrow-interest-reversal-netting.test.ts` (payment → reversal → repay round trip incl.
  journal resolution through the new source_reference linkage)
- `rob-validation-guards-hardening.test.ts` (crafted-input validation ordering unaffected:
  invalid-ledger-user still precedes key parsing)

Battery: lint 0, typecheck 0, secrets scan pass (1598 files), legal validation pass
(timestamp-only artifact noise restored), production build pass.
Gate-C: scan-002/003 reanchored (line drift from the patch) via the sanctioned
`gate-c-reanchor --apply` tool; scan-318/319 registered for the new suite's migration-owner
fixture arrangements mirroring the scan-274/275 mass-registration shape; scanner regeneration
reports **violations: 0**; scanner-owned artifact restored uncommitted per lane doctrine.

## Harness substrate notes (reusable)

- Seed is mandatory substrate (permissions/role_permissions/legal entities are seed-only) and takes
  ~35 min on the saturated host; permission failure `redirect:/forbidden` is the symptom of its absence.
- Probe-fixture organizations created before seeding invert `firstOrganization()` created_at ordering;
  corrected by re-stamping pollution orgs newer than the seed org (documented in the harness directory).
- `rob-validation-guards-hardening` depends on CI shared-database ordering pollution
  (document_objects rows created by alphabetically-earlier document-* suites); replicated with one
  substrate row. Not a logic dependency of any test under remediation.
