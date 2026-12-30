# ATLAS census atom — escrow interest payment money-movement plane (2026-12-30)

Lane: ATLAS (healthy-minnow) · probe: `scratch/atlas-census/probe-interest-pay.mjs` · surface: `/escrow-reserves` account actions · action: `payEscrowInterestAction` (escrow.ts:238)

## Full lattice byte-confirmed through genuine rendered UI — five axes, zero escapes

1. **Privileged step-up enforcement PASS** — payment submitted without fresh ceremony → exact conversion `privileged-step-up-required`; zero rows written. The R-4 oracle (`assert_privileged_step_up` database function) fires at write depth before any mutation.
2. **Ceremony positive PASS** — fresh TOTP through the genuine StepUpForm on `/settlements` (financial_approval class) → `step_up=recorded`. The ceremony is action-class-scoped and global: one recording serves every surface gated on the same class.
3. **Payment positive PASS — money moved byte-exact** — post-ceremony retry: redirect `?interest_payment=9a17997b…`; `escrow_transactions` 4→5; byte detail exact: amount 1000c, **`interest_effect_cents=-1000` exact additive inverse** (interest-pool decrement), `source_reference` machine-written `interest-payment:<idempotency-key>`; **`escrow_interest_postings` payment row byte-linked** (payment|1000); **double-entry journal batch written** (`posting_batches` source_type `escrow_cash_disbursement`). Synthetic-truth banner machine-encoded in the row itself ("Synthetic escrow interest payment; no real funds moved").
4. **Overpayment negative PASS** — 99999c against a period with 257c remaining → exact conversion `insufficient-interest-payable` (balance-level guard fires first; period-level `exceeds-…` guard also present in the lattice); **zero partial write** (txns 5→5).
5. **SoD negative PASS byte-exact** — session principal designated as journal poster → `separation-of-duties`; the two-principal input contract is enforced server-depth, not merely at the form.

## FINDING — ceremony remediation path absent from the refusing surface
When the escrow payment is refused, `/escrow-reserves` renders the error banner but **no StepUpForm** — byte-verified at source depth: the page never imports the component. Only `/settlements`, `/administration` and `/legal-workflows/[id]` render ceremony forms, each conditionally on their own error param. The operator must know — with zero rendered guidance — that a financial_approval ceremony completed on a DIFFERENT surface unlocks the escrow retry. The refusal converts gracefully but the remediation path is invisible at the refusing surface. Moderate severity: not a correctness defect (the lattice holds) but a rendered-interface completeness gap in exactly the doctrine this census verifies.

## Lattice texture byte-read en route
- ROB I-1 remediation visible in the write path: account row lock serializes concurrent payments so accrued-vs-paid checks are atomic; posting-source dedup splits exact-retry (duplicate-absorb redirect) from key-conflict — under the lock, so concurrent identical submissions cannot both insert. The 23505 backstop (`posting_batches_source_unique`) is mapped to the same conflict conversion with a comment documenting exactly which interleaving can reach it. This is the most carefully-engineered concurrency texture censused in the estate.
- Idempotency keys are per-render `randomUUID()` hidden inputs — genuine retry absorption is browser-level impossible to trigger accidentally; deliberate retry absorbs correctly (lattice byte-read, not probed this pass).

## Census-program aggregate
Money-movement planes now byte-proven at: settlement posting/reversal/void (prior), ownership-progress payment (prior), escrow interest calculation (prior), **escrow interest payment + step-up ceremony chain (this atom)**. Every guard layer — privileged ceremony, SoD, sufficiency, idempotency, journal integrity — fired exactly as designed with exact conversion keys and zero bare-500 escapes. The escrow plane is the cleanest conversion surface censused to date.
