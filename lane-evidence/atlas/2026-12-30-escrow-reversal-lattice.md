# ATLAS census atom — escrow reversal lattice: append-only correction doctrine byte-proven (2026-12-30)

Lane: ATLAS (healthy-minnow) · probes: `probe-escrow-reversal.mjs`, `probe-escrow-reversal2.mjs` · action: `reverseEscrowTransactionAction` (escrow.ts:590) · subject: interest payment 9a17997b (1000c, created in the payment-plane measurement)

## Full lattice byte-confirmed — five axes, zero escapes

1. **Reversal-independence SoD negative PASS (the estate's deepest SoD texture)** — the ORIGINAL actor (owner, session principal of the payment) attempts reversal → exact conversion `separation-of-duties`; zero rows. Byte-localized mechanism: `postEscrowReversalJournal` refuses when the reversal actor matches the original journal batch's `prepared_by` OR `approved_by` — the batch byte-verified prepared=accounting, approved=owner. **The principal who approved a money movement can never reverse it** — reversal requires a third independent principal. This is beyond ordinary transaction-level SoD: it is cross-transaction temporal independence enforced at journal depth.
2. **Reversal positive PASS** — independent principal (reconapprove, genuine TOTP login) drives the two-click affirmative-act modal (ConfirmSubmitButton: Reverse → modal confirm — genuine separate affirmative act): redirect `?reversal=4310097c…`; inverse row byte-exact: `interest_payment_reversal`, amount 1000, **`interest_effect_cents=+1000` exact additive inverse** of the original −1000; original row untouched (append-only — correction never mutates history).
3. **Journal integrity PASS** — reversal batch `escrow_cash_disbursement_reversal` status=posted; **double-entry debits−credits=0 exactly**; interest-posting mirror byte-present (`reversal|1000` linked to the reversal transaction — per-period paid-arithmetic restored exactly).
4. **Duplicate-absorb idempotency PASS** — re-submission of the same reversal redirects to the EXISTING reversal id byte-identical, zero new rows: the lattice absorbs rather than duplicates or errors.
5. **Reversal-of-reversal refusal PASS** — exact conversion `cannot-reverse-reversal`, zero rows. The reversal types are terminal in the correction algebra — history accretes in exactly one direction.

## Conversion texture
Every refusal on this plane converts to an exact friendly key — zero bare-500 escapes across payment + reversal + ceremony chains (contrast performance plane). The escrow plane is the conversion-completeness reference implementation for the estate; note the in-source census comment at the action head documenting a prior conversion regression restored post-merge — conversion coverage on this plane is treated as a census obligation by the estate's own authors.

## Harness lessons filed
- ConfirmSubmitButton is a modal two-click flow, not window.confirm — probes must click through `[role=dialog]`.
- Byte-verification queries must be re-checked against schema before treating absence as finding: two probe-side miscounts this session (posting join, journal source_type filter) both resolved to correct writes on re-query. Doctrine: the probe is guilty until proven innocent.

## Census-program aggregate
Escrow plane now byte-proven at: interest calculation (prior), treasury-rate input-contract SoD (prior), interest payment + step-up ceremony + reversal lattice (this session). Money-movement correction doctrine complete: forward movement requires ceremony+SoD+sufficiency; backward correction requires cross-transaction independence; neither ever mutates history.
