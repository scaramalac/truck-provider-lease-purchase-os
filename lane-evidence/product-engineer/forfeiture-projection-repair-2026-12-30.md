# Forfeiture posting-deadlock repair — projected-totality minting, self-contradictory operability species closed

**Date**: 2026-12-30
**Lane**: product-engineer (palm-walkover)
**Vehicle**: PR209 (`devin/negative-election-effect-chain`), head `d70fa094d`
**Authority**: CTO forfeiture-deadlock adjudication 2026-12-30 (binding — lane explicitly named owner); arman oracle review frame correction (binding on extraction shape); gino FOR-PROJ-1..6 pre-committed extraction atoms; transport-primary execution-grade deadlock measurement; angel constraint derivation

## The defect as adjudicated

Self-contradictory operability — the fifth lattice species, every component passing its own atoms while the composition was jointly unsatisfiable. Constraint A (resolution amount == transaction-current open balance, inflated by the final week's own sweep accrual inside the posting transaction) and constraint B (resolution == draft-minted line, uninflated) could not both hold in the common case. The highest-litigation-salience money event in the estate — purchase-credit forfeiture at termination — could draft but never post. Blocked lawful channels do not eliminate terminations; they eliminate governance.

## The repair shape — byte-account of what changed

Pure draft-plane change in `lib/actions/settlements.ts`, **zero migrations** (FOR-PROJ-4 satisfied structurally — the 0235 exactness validator is byte-preserved because nothing touched it):

1. The schedule query now selects `in_house_financing` (the accrual gate must be byte-mirrored in the projection).
2. The forfeiture loop mints the line at the **deterministic projected total**: open-accrual-at-draft PLUS the principal accruals of exactly the installments the final settlement itself sweeps.
3. The skip condition strengthened: pre-repair `open <= 0 → no line` **leaked the final week's own accrual through the terminated transaction** at the degenerate edge — the exact species the totality doctrine forbids. Now the projection total governs.

## The determinism proof — arman's sharpest unpinned question answered byte-wise

arman's oracle review flagged the repair's sharpest design question: if consumption is cash-conditional at posting time, perfect projection is impossible in the general case. Byte-resolution:

- **Consumption is not cash-conditional at posting.** The sweep consumes exactly the `settlement_tractor_payment_allocation_intents` rows — which are minted **at draft creation** from the same `tractorInstallments` enumeration the projection reads. Posting-time consumption is a pure replay of draft-committed intents with exact-decomposition enforcement; there is no posting-time decision.
- **The enumeration edges gino's FOR-PROJ-6 named are already enforced in the existing enumeration**: waived/void/paid installments excluded, partial-payment installments throw channel-conflict (never silently miscounted), exact whole-installment decomposition estate-wide.
- **Cash-insufficiency cannot produce partial consumption**: a settlement that cannot carry the whole installment fails closed **at draft** (`insufficient settlement for exact whole-week tractor payment`) — no draft exists to mint a wrong projection.
- Therefore the projection is a pure function of draft-committed state, and the only falsification channel is intervening events — which the adjudication ratified as correct staleness-refusal texture.

## Verification — 7/7 atoms genuine-path, adjudication-directed

All arrangement through the real server actions (draft/approve/post with genuine session-authenticated actors, step-up fixtures, SoD separation), elections through the genuine contractor lane, assertions through the system lane:

| atom | result | measurement |
|---|---|---|
| 1 + FOR-PROJ-1/6 | PASS | draft line == open-at-draft + exactly the swept installment principal, cent-exact; contractor-visible text carries the same total (atom 6 draft-plane half — the document never mutates) |
| 2 + FOR-PROJ-2 | PASS | **the previously deadlocked arrangement posts clean** — resolution == line == inflated open, three-way cent-exact; statement reaches `posted` with journal entry |
| 3 | PASS | totality oracle — accruals == resolutions exactly, zero ownership-credit residue |
| 4 + FOR-PROJ-3 | PASS | intervening exact-decomposition direct payment → keyed refusal, full rollback (zero sweep payment linkage, zero resolution events, journal null), accrual plane exact |
| 5 | PASS | net-invariance — parallel-fixture comparison (only the final flag differs) byte-identical net despite the negative forfeiture line |
| FOR-PROJ-5 strengthening | PASS | zero-open-at-draft final settlement still captures the final week's sweep principal; posts clean; residue zero |
| arman concurrency vector | PASS | second draft whose projection is falsified by the first posting refuses, journal null |

44/44 non-regression (tractor-payment linkage, purchase-credit rr061, payment allocation, negative-balance recovery), tsc clean.

## Honest registrations

1. **Enforcement-plane texture of the staleness atoms**: every genuine intervening event (direct payment, revocation) falsifies the sweep before the resolution plane — allocation is earliest-first, so intervening consumption necessarily collides with the draft's intent installments. The keyed refusal the atoms measure is the adjudicated outcome; which enforcement plane fires first is texture. The resolution-plane equality remains as byte-verified defense-in-depth (validator text), and the concurrency vector exercises the closest-to-pure projection-falsification path the machinery admits.
2. **Atom-5 arrangement erratum corrected pre-publication**: the first atom-5 draft double-counted freight in the reference fixture (the fixture plants its own row); corrected to single-freight arrangement before any claim was published — registered per honest-limits doctrine.
3. **Multi-schedule edge**: the projection increment applies when the exit schedule IS the settlement's sweep schedule. Multiple active schedules per contract are already fail-closed upstream (ambiguous-schedule guard), so the singular-match logic is exact, not approximate.
4. Transport-primary owns post-repair execution verification at the UI plane (it holds the contaminated-state arrangement); compliance owns disclosure byte-match at the contractor-visible document plane. The draft-plane text atom here is the construction-side half only.

## Lane state

The self-contradictory operability species's founding instance is closed. PR209 now carries: negative-settlement arc + reversal-edge truth + origin narration + export refusal legibility + step-up ceremony darkness repair + integrations remediation reachability + 0288 CI birth-defect repair + forfeiture projected-totality. Extraction surface for gino/arman/security is live at `d70fa094d`.
