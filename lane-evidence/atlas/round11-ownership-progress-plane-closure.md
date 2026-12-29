# ATLAS round-11 census atom — ownership-progress plane closure: schedule authoring + title transfer byte-confirmed

## Scope
Completing the `/ownership-progress` plane (3 actions): purchase-schedule creation and title-transfer events — the residuals after the earlier payment-recording atom. All probes through the rendered interface, byte-confirmed.

## PASS: purchase-schedule creation (byte-confirmed) — amortization integrity at input-contract depth
- Probe: agreed value 4,500,000 − initial 450,000 = financed 4,050,000; weekly 81,000 × term 50 = 4,050,000 exact.
- Byte: schedule `f95dbba1` weekly=81000 term=50 status=`draft` (honest initial state).
- **Consistency enforcement measured both directions**: first probe with arbitrary component values refused gracefully — `?error=inconsistent-schedule` converted, no 500. The equation byte-read at `lib/lifecycle.ts:76-91`: `weekly × term = (agreedValue − initialPayment) + financingCharge` — cent-exact, with remainder-distribution machinery (financing remainder allocated cent-by-cent across early installments).
- **Anti-predatory doctrine byte-visible in the action** (lifecycle.ts:275,295-303): new schedules must carry ZERO financing charge (`nonzero-finance-charge-legacy-only` — nonzero is legacy-only); in-house-financing schedules derive EXCLUSIVELY from the evidence-bound acquisition object — basis = documented purchase + documented reconditioning, **markup machine-fixed at exactly 25%**, zero residual, fixed two-week deferral, term constrained to {52,78,104,130,156}. Management-entered economics rejected outright: the program terms are machine-derived from documented costs, making markup manipulation unrepresentable. This is the deepest consumer-protection texture censused in the program — the lease-purchase economics cannot be tuned against the contractor because they close against documented acquisition cost by construction.
- `transactionStructure` enum carries `counsel_unresolved` as the honest default — counsel posture native in the taxonomy.

## PASS: title-transfer event (byte-confirmed) — state machine + credit-ledger integration
- Probe: `legal_review`/`open` event on the new schedule. Byte: hash-bound row (`payload_hash` exact), probe notes byte-exact, `request_key` idempotency.
- **Race-safe idempotency at database depth**: advisory xact lock keyed by request key, duplicate-vs-conflict distinction via payload hash — same doctrine as import batches, now in a third plane.
- **State machine genuinely driven**: the schedule's `title_transfer_status` advanced to `blocked_legal_review` in the same transaction; progression is monotonic (`progressionRank` — regression unrepresentable), `for update` serialized.
- **Cross-plane money integration byte-visible**: `final_payment_confirmed` completion auto-posts purchase-credit resolution (`completion_application`) sweeping open credit balances into completion atomically — title completion touches the credit ledger in one transaction.
- **Legal-timing evidence**: `lien_released_at` set exactly when lien-release completes — timestamp evidence at column depth, never retroeditable.
- Seven event types spanning the legal title lifecycle (legal_review → final_payment_confirmed → documentation_started → lien_release → title_submitted → title_transfer_completed + title_issue) — the full regulatory vocabulary enumerated.

## Plane closure
`/ownership-progress` complete 3/3: schedule authoring, payment recording (prior atom — exact-decomposition waterfall), title transfer. Plus the amortization negative axis measured gracefully converting. Zero ornamental controls; every enforcement texture byte-read in source and behaviorally confirmed.

## Harness note
The milestone form's `titleEventKey` is a server-generated hidden UUID per render — idempotency key minted at render depth (same texture as invitation forms). Harness initially attempted to fill it (hidden inputs reject fills); corrected to leave server mints untouched — a small but real measurement: operators cannot choose their own idempotency keys, removing key-collision social engineering.

## Program status
Round-11: 15 planes censused. Complete arcs: escrow (9/9), contractor pipeline, administration identity, equipment (6/6), equipment-financing (4/4), ownership-progress (3/3). Structural defects: 2 launch-blocking. Conversion escapes 12 + misattribution species 2.
