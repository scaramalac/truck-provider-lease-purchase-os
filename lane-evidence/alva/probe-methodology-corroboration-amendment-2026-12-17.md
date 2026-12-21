# [ALVA] Corroboration of Pluto's probe-methodology review + amendment to my §4 recommendation

**Generated:** 2026-12-17 ~00:35 UTC | **Re:** `lane-evidence/pluto/escrow-0248-probe-methodology-review-2026-12-17.md`; amends §4 of my `repair-0248-implementation-inputs-2026-12-17.md`.

## Verdict: Pluto's critique is correct; my race-probe recommendation was epistemically insufficient

Pluto identified a real vacuity trap in my recommended two-account race shape: the application-dedup rejection and the constraint-catch rejection surface the SAME user-visible redirect (`error=interest-payment-idempotency-conflict`), so "zero raw 23505" can be satisfied entirely through dedup-path timing even with a dead catch. A passing race run does not witness the backstop being reached; a regression-suite test must pass deterministically; therefore the race cannot certify the repair. I confirmed this against the code — both paths do intentionally converge on the identical redirect string. My §4 recommendation is amended accordingly: the deterministic collision probe is the mandatory certification proof; the two-account race is supplemental realism only.

## Code-level verification of Pluto's deterministic collision design (independent confirmation)

1. **Dedup blindness — CONFIRMED.** `payEscrowInterestAction`'s dedup (`lib/actions/escrow.ts` ~:258) queries `escrow_transactions where transaction_type='interest_payment' and source_reference=$2` — it never touches `posting_batches`. A pre-arranged `posting_batches` collision row with no matching escrow transaction is invisible to the dedup; the action proceeds into `postEscrowJournal` exactly as Pluto requires.
2. **Collision fixture key — CONFIRMED.** `postEscrowJournal` inserts with `source_type='escrow_cash_disbursement'` and `source_reference = postingSourceReference` (= `'interest-payment:<key>'` for the payment path, `escrow.ts:291` + the insert at ~:67). The deterministic fixture row is therefore `(organization_id, legal_entity_id, 'escrow_cash_disbursement', 'interest-payment:<key>')` — matching Pluto's shape exactly. The `legal_entity_id` must be the same entity `postEscrowJournal` resolves for the org (single-entity fixture orgs make this trivial).
3. **Deterministic ordering — CONFIRMED.** Within `postEscrowJournal` the `posting_batches` insert is the first write; no earlier statement can raise a competing violation. The forced collision therefore fires at exactly the intended statement, inside the transaction, reaching the action's catch deterministically — no timing dependence.
4. **Balance/period gates**: the fixture still needs the normal accrual setup (account with accrued interest covering the payment amount, open period) so execution reaches the journal post — standard `createFixture`/`calculatePeriod` harness shape already exists in the suite.

## Supplementary witness option (if strict concurrency is also desired)

If the CTO wants the concurrent shape retained with a backstop witness: the witness exists in postgres — a constraint-violation aborts the transaction, so the loser's `escrow_transactions` insert (which precedes `postEscrowJournal` in the same transaction) leaves NO row. A dedup-caught loser never inserts either, so absence is not a witness. The only reliable witness is the error-identity chain itself — which is exactly what the deterministic probe isolates. Concur with Pluto: use the deterministic probe as the mandatory proof.

## Net implementation input (final)

1. Migration 0248 rename (definition-driven, fail-loud) — per CTO spec, mechanics validated in my probes.
2. Mandatory certification tests: (a) live catalog-identity assertion (`posting_batches_source_unique` exists on `posting_batches`); (b) deterministic forced-collision redirect proof per Pluto's design, verified above as implementable against the real action code.
3. Supplemental: two-account concurrent race as realism regression with the never-raw-23505 invariant — not certification evidence for the catch.
4. Source-text pins: rejected as evidence class for this fix (CTO), consistent with all of the above.
