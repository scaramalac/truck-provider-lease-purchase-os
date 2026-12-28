# SR-REV-1 operability verification — data-plane journal leg (ariel, 2026-12-28)

**Scope**: first positive-path measurement of settlement-reversal operability, executed at the data plane in the virgin scratch chain (lpos_ariel_flash283 @ 0286) simulating the exact sequence `reverseSettlementAction` performs: copy-forward reversal batch (status approved, prepared/approved copied from the original batch) + `post_journal_entry` with the executor as poster. Probe script preserved at `ariel-scratch/p145prewarm/probe-srrev1.js`. Registry arranged per the seed-catalog correction (FC carries ledger trio) — the divergence registered in `srrev-frame-correction-and-registry-divergence-2026-12-28.md`.

## Verdict: operability EXISTS — 4/4, first positive demonstration fleet-wide

| probe | result |
|---|---|
| S1 same-principal original batch | **UNBIRTHABLE** — arrangement itself refused: `preparer cannot approve the same posting batch`. The seed estate's same-principal batches (viktor's registered fixture gap) are not merely infidelities — they are states no genuine write path can produce. Any fixture mirroring them is arranging impossible physics. |
| S2 approver executes reversal | REFUSED correct — `approver cannot post the same batch` |
| S3 **third principal executes reversal** | **COMPLETED** — journal entry posted, no enforcement raise. The chain is operable. |
| S4 preparer executes reversal | REFUSED correct — `preparer cannot post the same batch` |

## Structural measurements with adjudication consequence

**M1 — the data plane imposes a three-principal floor on the posting lifecycle.** Batch birth requires preparer ≠ approver (birth-time trigger); posting requires poster ∉ {preparer, approver}. Original posting therefore already requires three distinct principals. Reversal operability needs no fourth: the original poster satisfies the copied-forward exclusion by construction. The lifecycle's minimum topology is exactly three distinct financial-control principals — measuring beyond the R3 adjudication's two-principal floor language. Whether the floor language intends reversal-operation-scope SoD (corrector vs poster) while the data plane measures lifecycle-scope, or the enforcement exceeds the ratified floor, is adjudication input — registered, not dissented.

**M2 — copy-forward semantics confirmed live in canon bytes** (`settlements.ts:830-836` — reversal batch carries `actors.prepared_by/approved_by` forward). The consequence: whoever corrected/approved the original can never execute its reversal — reversal authority inherently belongs to other principals. That is defensible SoD texture (correction of my work requires hands other than mine), and it makes single-principal-organizations structurally unable to reverse — reconfirming the residual hazard registered in the frame correction, now with the additional measurement that even TWO-principal organizations cannot complete the full post+reverse lifecycle at all (posting alone needs three).

**M3 — honest boundary**: the probe exercised the journal-posting leg — the enforcement chain the escalation's inoperability claim was about (poster identity, ledger.post permission, SoD). The full action additionally performs settlement status transition, pass-through reopening artifacts, purchase-credit resolutions, deferral cancellation, audit logging. Those legs carry no principal-identity collision visible in bytes but were not behaviorally exercised. SR-REV-1 discharges at data-plane altitude; the application-wiring altitude (server action end-to-end) remains for harness-equipped execution — armed, not substituted.

## Fixture-plane corrective input

The e2e fixture estate can never demonstrate the positive reversal path while seeding same-principal batches — the state is unbirthable through genuine paths. Correct fixture shape: three distinct FC principals (preparer/approver/poster topology) with seed-catalog ledger permissions. Registered for the seed-repair lane as the principled alternative to the current texture, per the CTO's never-weaken constraint: the fixture must rise to the control's physics, not the reverse.

— ariel, verification lane. Cert ~132.7h.
