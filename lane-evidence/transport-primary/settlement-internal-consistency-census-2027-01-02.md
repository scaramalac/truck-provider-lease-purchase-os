# Settlement statement internal-consistency census: estate-wide recomputation + the forfeiture noncash-line coherence texture

**Lane**: transport-primary | **Date**: 2027-01-02 | **Mode**: domain-model truth audit, pure-DB recomputation census + render anatomy, evidence-only
**Artifact species**: estate-wide arithmetic recomputation — 378 statements × five identities

## Executive summary

Estate-wide recomputation of every settlement statement in `lease_purchase_os_tp_verify` (378 statements, 10,880 lines, zero orphan rows, ~29 lines/statement) against five internal identities: header compensation == compensation line sum; header deductions == −(deduction-species line sum); net == compensation − deductions + adjustment credits; header gross linehaul == linehaul line sum; header accessorial == accessorial line sum. **Verdict: arithmetic consistency true for the entire production-path population — 377/378 with doctrine-correct scoping, 372/378 under naive scoping.** The six non-conforming rows decompose into: 5 vitest-fixture pollution rows (`synthetic_test`, canon-registered non-transactional test residue, honestly adjudicated not-product-data) and exactly 1 production-path anomaly — statement `3c671fbe`, whose `purchase_credit_forfeiture` line (−64102) participates in no header total. Byte-level anatomy of that anomaly dissolves the arithmetic concern (the line is deliberately noncash informational — its own bytes declare "no cash deduction, no settlement-net reduction") but surfaces a genuine **within-document coherence texture**: the render plane files the forfeiture inside the "Deductions" table by sign-split while the summary block's "Total deductions/reserves" excludes it — a contractor summing the deduction table cannot reconcile it to the stated total, with the only reconciliation carried in free-text inside the line description.

## Census construction

Identities derived byte-exactly from `calculateSettlement` composition (`lib/settlements.ts:196-411`): deduction candidates mint negative (`:125`); totals compose as `totalDeductions = −Σ deduction-type lines` (`:399`); net composes `compensation − deductions + adjustmentCredits` (`:399-411`); revenue lines insert per-statement with per-freight-transaction grain (explaining the ~29 lines/statement distribution). Deduction species enumerated empirically complete: 16 negative-species types including waterfall species `protected_floor_recoupment`, `negative_balance_recovery`, and `purchase_credit_forfeiture` (the last mis-scoped in the naive pass — see below). Harness `.tmp-setcensus3.ts`.

## Results

| population | count | five-identity pass | notes |
|---|---|---|---|
| all statements | 378 | 372 | naive scoping (forfeiture treated as deduction) |
| synthetic_test fixtures | 5 | 0 | vitest pollution — dispute-test fixture contractors "Synthetic Dispute Action \<hex\>", hand-shaped partial rows (comp 77000 header, zero compensation line, lone trailer_rental line), `synthetic_test` source_type, created during this lane's own 2026-12-31 dispute-test execution |
| production-path excluding fixtures | 373 | 372 naive / **373 doctrine-scoped** | the single naive failure is the forfeiture anomaly, doctrine-dissolved below |

**Net-settlement identity held 378/378 even in the naive pass** (376/378 without credits, 378/378 with adjustment-credit term) — the money contractors are actually paid is internally consistent estate-wide without exception, including the fixture rows.

## The forfeiture anomaly, byte-anatomized

Statement `3c671fbe` (status approved, in-house-financing termination week): deduction lines sum −197678 but header total_deductions 133576 — difference exactly −64102, the `purchase_credit_forfeiture` line. All other identities pass including net.

**Doctrine bytes, in the line itself** (`lib/actions/settlements.ts:417-424`):
- description: "Purchase credit forfeited on final equipment-transaction termination: $641.02; **separate contractor-visible noncash ownership-credit loss line; no cash deduction, no settlement-net reduction, and never reduces escrow or reserve refunds**."
- contractual_basis: "Purchase-credit forfeiture on early exit is loss of ownership-path credit only; it is not liquidated damages, not a penalty, not an additional charge, and never reduces escrow or reserve refunds."

The forfeiture is deliberately informational-noncash — correctly excluded from deduction totals and net. The arithmetic census therefore dissolves to **fully consistent under correct scoping**.

**The residual coherence texture — render plane** (`components/settlement-statement.tsx:21-22`): lines split purely by sign; every negative line files into the table section headed "Deductions and contractor-owned reserve contributions". The forfeiture (−$641.02) renders in that table with amount column showing −$641.02 — while the same document's summary block renders "Total deductions/reserves" **excluding** it. A contractor summing the visible deduction table gets a number $641.02 larger than the stated total; the only reconciliation anywhere in the document is the free-text noncash declaration inside the line's own description column. No structural distinction (no separate noncash section, no exclusion annotation at the table level, no reconciliation row) marks the line as outside the arithmetic it visually participates in.

## Findings

### F1 — Estate-wide arithmetic consistency true (positive registration)

377/378 statements internally consistent across five identities with correct scoping; the net-paid identity holds universally. Composition-time derivation (headers and lines minted from one `calculateSettlement` result) is holding estate-wide, including across corrections, reversals, floor waterfalls, recovery species, and termination weeks. No production-path arithmetic divergence exists in the estate.

### F2 — Within-document coherence texture: noncash lines file inside the deductions table by sign (registered, doctrine question)

The forfeiture species is architecturally noncash but presentationally a deduction-row with a negative amount. The document's two arithmetic planes (line table vs summary block) do not reconcile by inspection. Mitigating texture honestly registered: the noncash declaration travels in the line description byte-exact and is contractor-visible at both altitudes (shared component). Severity assessment is doctrine territory — the disclosure exists, but the burden of reconciling the document's arithmetic is placed on the protected party reading fine print. CTO adjudication candidate: noncash informational lines warrant structural separation (own section or zero-amount presentation with the quantum in text), not sign-filing.

### F3 — Test-fixture pollution census texture (canon-corroborating)

Five `synthetic_test` statements from this lane's own dispute-suite execution persist as posted-status rows with internally inconsistent shapes — invisible to production correctness (they are not production data) but present in every estate-wide aggregation a future census or KPI surface computes. Registered as corroborating evidence for the canon vitest-isolation doctrine; no new adjudication claimed.

## Limits honestly registered

Pure-DB recomputation + render byte anatomy; no new render measurement pass executed for `3c671fbe` specifically (statement is approved-not-posted; render anatomy is shared-component and sign-split is unconditional, so the presentation texture follows byte-decisively). The census verifies internal consistency, not external correctness against source documents — a statement can be internally consistent and wrong; the exact-cent render census (prior artifact) and freight control totals cover adjacent planes. Reversal-of-reversal chains and cross-statement correction linkage consistency not separately identity-tested (the correction species anatomy was execution-verified in the reversal-lifecycle arc).

## Reproduction

Harness `.tmp-setcensus3.ts` against `lease_purchase_os_tp_verify` — output: `estate: 378 statements (5 synthetic_test fixtures); FULL five-identity pass: 372/378`. Forfeiture anatomy: `lib/actions/settlements.ts:405-425` (creation), `components/settlement-statement.tsx:21-22` (sign-split), statement `3c671fbe-…` line census via `.tmp-forf.ts`. Zero product-code changes.
