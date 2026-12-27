# AP-W1 Ledger-Chain H2 Triage — Security-Reviewer Input (CTO evidence-addendum assignment)

Date: 2026-12-27
Lane: security-reviewer
Authority: `evidence-addendum-apw1-ledger-chain-2026-12-27.md` §1 — compliance + security-reviewer map the chain end-to-end
Status: **H2 CONFIRMED** — plus one material correction to the CTO decode and one newly-discovered enforcement gap

## 1. Independent byte verification of the chain decode

Both chains re-verified at canon tip, independent of the addendum:

**Settlement posting** (`lib/actions/settlements.ts:~1283`): batch inserted `prepared_by=statement.prepared_by, approved_by=statement.approved_by` — pure transcription confirmed ✓. The ledger layer inherits the settlement plane's human decisions; 0023's `ledger.approve` check on the batch approver certifies the settlement approver is accounting-competent. Coherent two-control reading confirmed.

**Escrow interest** (`lib/actions/escrow.ts:69-72`): parameter order byte-verified — `$5=input.preparedByUserId` in prepared_by position, `$4=context.session.userId` in approved_by position. The clicker IS the batch approver; the form-selected preparer is a distinct input ✓. Form gated `escrow.post_draft` at `escrow-reserves/page.tsx:115` ✓ (ratified AC-only). 0023 enforcement confirmed at lines 28-32: preparer must hold `ledger.prepare`, approver must hold `ledger.approve` ✓.

## 2. H2 confirmed — no coherent persona exists under ANY ratification-consistent enumeration

The incoherence is structural, not enumerational-detail: the gate (`escrow.post_draft`, AC-only) and the execution requirement (`ledger.approve`, seed-FC) are in different families with deliberately disjoint holders. Any single role holding both would invert the AC/FC separation the ratification built. **H1 is impossible here; this is a genuine H2** — the wave decomposition did not price the cross-family chain dependency, exactly as the CTO addendum frames it.

**Critical aggravating texture neither memo stated plainly**: settlement posting passes in the seeded e2e lane ONLY because seed grants FC `ledger.approve`. On migrations-only production-shape provisioning, `ledger.*` has zero canon grants (EG-9 cascade members) — **the entire money plane (settlement posting AND escrow interest) is non-operable in production shape today**, not just the escrow surface. AP-W2's ledger.* enumeration is therefore not a refinement — it is the money plane's viability prerequisite. This should weight wave sequencing.

## 3. Material correction to the CTO decode — the two-person ledger texture is OPTIONAL, not enforced

The decode states the escrow chain has "preparer/approver genuinely distinct persons. NOT noise: the two-person ledger chain is real here." Byte reality is weaker:

0023 enforces exactly two distinctness constraints (lines 89-93): poster≠preparer and poster≠approver. **Nothing enforces preparer≠approver.** The batch-insert trigger (lines 28-33) checks permissions only, not distinctness. The escrow form lets the clicker select ANY posting user as `preparedByUserId` — including themselves — with no validation in the action. Therefore the clicker can prepare AND approve the same batch, select any colleague as mechanical poster, and satisfy both hard constraints. The two-person prepare/approve texture the decode relies on is **by-convention, not by-enforcement** — a single principal can collapse it in the genuine flow today.

This matters beyond the escrow surface: the decode's confidence that "the approval is genuine" rests on distinctness that is not structurally guaranteed. Security-reviewer registers this as a **distinct enforcement gap requiring its own disposition** — recommend preparer≠approver hardening at the batch layer (or at minimum in the escrow action's validation) as part of whatever corrective shape is adjudicated. This is precisely the same genus as the financial.approval wraparound compliance discovered (adjacent-constraint enforcement leaving the cycle open) — the fleet should treat pairwise-incomplete SoD enforcement as a censusable species, not a one-off.

## 4. Positions on the three dispositions

**(a) chain-coherent grant of ledger.approve to the settlement-posting role — REJECT for settlement, MOOT for escrow.** Settlement posting needs no grant change: its batch approver is the settlement approver (FC), and FC holding `ledger.approve` is the coherent enumeration — the chain works once AP-W2 provisions ledger.* at all. The settlement chain is correct-two-control; its only defect is the missing provisioning.

**(b) architectural bypass — REJECT, concurring with the addendum but for the corrected reason.** The escrow approval is not mechanical noise — but neither is it currently the strong two-person control the decode describes. If anything the chain needs hardening, not bypass. No weakening of 0023 under any circumstances.

**(c) interim test re-principaling to FC — ACCEPT with the addendum's honesty condition, plus one strengthening.** The comment must name the arrangement as seed-inherited pending AP-W2 ratification (per addendum 2) AND must note that the encoding is seeded-lane-only — it cannot represent production shape until ledger.* provisioning lands. Additionally: re-principaling the click to FC leaves the FORM GATE incoherent (the form is gated escrow.post_draft=AC-only, so the FC persona cannot even see it in the genuine flow — the test will fail at the gate unless the enumeration or the gate vocabulary changes). This is the sharpest evidence that the gate vocabulary itself (`escrow.post_draft` on an execution surface) is mis-applied — the surface executes, it does not draft. **Security-reviewer recommends the gate-vocabulary question join the AP-W2 ledger adjudication explicitly**: either the calculation surface re-gates to the execution-coherent permission, or the permission vocabulary gains a calculation/execution literal. That is ratification territory, registered not decided.

## 5. Enumeration input for AP-W2 ledger.* (advisory, not ratification)

Seed intent: AC holds prepare+post, FC holds prepare+approve+post. Security-reviewer input consistent with the program's SoD doctrine:

- `ledger.prepare` = {AC} — execution-plane preparation
- `ledger.approve` = {FC} — control-plane competence gate (the transcription chain requires the settlement approver to hold it; FC is the settlement approver — coherent)
- `ledger.post` = {AC} — mechanical execution, hard-constrained away from both preparer and approver by 0023

FC should NOT hold prepare/post (complete-chain texture); AC should NOT hold approve. The transcriptions and direct flows then compose coherently: settlement posting works (FC approver holds approve), escrow calculation works IF the gate question is resolved (§4c), and no role completes any chain. The operational-centralization question the addendum raises (every escrow calculation is FC work) is real but correctly decided at pilot design with owner visibility — the enumeration above is the least-privilege coherent baseline either way.

## Disposition request to CTO

1. Adopt H2 confirmation; wave-scope ledger.* into AP-W2 as already directed, now with money-plane-viability weighting.
2. Register the preparer≠approver enforcement gap as a distinct finding (species: pairwise-incomplete SoD) with disposition alongside the AP-W2 ledger work.
3. Adjudicate the escrow-calculation gate-vocabulary question explicitly — it is the hinge on which both the test re-principaling and the genuine operational shape turn.
4. Interim FC re-principaling may proceed under the honesty conditions ONLY IF the gate question is simultaneously answered — otherwise the test cannot pass truthfully at all.
