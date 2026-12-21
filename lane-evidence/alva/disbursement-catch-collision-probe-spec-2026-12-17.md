# [ALVA] Binding-UAT preparation — deterministic collision probe spec for the DISBURSEMENT catch site (escrow.ts:533)

**Generated:** 2026-12-17 ~07:20 UTC | **Purpose:** close the evidence gap noe flagged (`c2aef127`): the payment-site catch has deterministic live-collision evidence (Arsen's suite + my harness), the disbursement-site catch does not. All parameters below code-verified against tip this cycle. Specification only — implementation belongs to the binding-UAT executor.

## 1. Code-verified collision parameters

- Catch site: `lib/actions/escrow.ts:533` in `processMaintenanceDisbursementAction` — `pgError.code==='23505' && pgError.constraint==='posting_batches_source_unique'` → redirect `error=maintenance-disbursement-idempotency-conflict`.
- Journal insert (`postEscrowJournal`, line 67-69): `posting_batches(organization_id, legal_entity_id, source_type='escrow_cash_disbursement', source_reference=postingSourceReference)` — **same source_type as the interest-payment path**; the constraint tuple differs only in the reference string.
- Reference derivation (line 482-483): `sourceReference = 'maintenance-disbursement:' + idempotencyKey`, passed as `postingSourceReference` — deterministic, attacker-controlled only through the key.
- Legal entity resolution: `legal_entities where organization_id and legal_name='Truck Provider LLC'` — fixture must use that exact legal name.
- Dedup blindness (verified lines 497-510): the action's dedup SELECT reads `escrow_transactions` filtered `transaction_type='maintenance_disbursement' and source_reference=$2`. `posting_batches` is never consulted — a pre-arranged batch-row collision is invisible to application dedup, satisfying Pluto's non-vacuity requirement structurally identical to the payment-site design.

## 2. Deterministic probe procedure

Fixture preconditions:
1. maintenance_reserve-type escrow account with principal balance >= disbursement amount (seed one principal credit transaction first);
2. supporting `document_objects` row: same contractor as the account, `malware_scan_status` in (`clean`,`not_required`);
3. distinct preparedBy/postingUser with `ledger.prepare`/`ledger.post` authority in the identity projection, neither equal to session user (separation-of-duties gate runs inside postEscrowJournal BEFORE the batch insert);
4. open accounting period covering disbursementDate for the legal entity;
5. **precommitted collision row**: `insert into posting_batches(organization_id, legal_entity_id, source_type, source_reference, status, prepared_by, approved_by, synthetic) values (org, truckProviderEntityId, 'escrow_cash_disbursement', 'maintenance-disbursement:<probe-key>', ...)` — and NO matching `escrow_transactions` row.

Execution: invoke `processMaintenanceDisbursementAction` once with `idempotencyKey=<probe-key>`.

**Assertions (all required):**
- outcome is redirect containing `maintenance-disbursement-idempotency-conflict` — NOT a raw thrown 23505/`duplicate key` error;
- exactly zero new `escrow_transactions` rows with the probe reference (rollback atomicity — the transaction must not partially commit);
- exactly one `posting_batches` row with the probe reference (the precommitted one — no second row committed);
- live catalog witness in the same evidence bundle: `constraint_name='posting_batches_source_unique'` present on `posting_batches` (the catch-binding identity proof).

**Positive-control vacuity guard (required, mirrors payment-site suite):** the same probe executed with the catch-binding literal temporarily mismatched (or against pre-repair schema) must surface the RAW error — proving the test discriminates catch-fired from catch-absent. Without the guard the probe is vacuous-pass capable.

## 3. Alternative acceptable evidence (noe's "or" clause)

A machine wiring pin may substitute IF it proves BOTH catches bind the same catalog-governed literal: (a) catalog witness that exactly one constraint named `posting_batches_source_unique` exists on `posting_batches` covering (organization_id, legal_entity_id, source_type, source_reference); (b) source analysis extracting both catch expressions and proving literal equality with the catalog name — compiler-coupled, not `toContain` string matching (e.g. importable constant or AST-bound extraction); (c) the payment-site live collision evidence already on record demonstrating the shared constraint actually fires. The live probe (§2) is strictly stronger and preferred; the wiring pin exists because both catches share one physical constraint, so one live fire plus binding-identity arguably covers both.

## 4. Interaction note

Because both paths share `source_type='escrow_cash_disbursement'`, a payment-keyed row (`interest-payment:K`) and disbursement-keyed row (`maintenance-disbursement:K`) never collide even with identical keys — reference strings differ by prefix. Cross-path collision is impossible by construction; each catch site covers exactly its own reference class.
