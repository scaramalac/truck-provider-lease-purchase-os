# ATLAS — H2 genus enumeration: posting-batch actor-sourcing across all 7 insert sites (adjudication input)
date: 2026-12-27 | seat: atlas | context: H2 escrow-interest incoherence awaiting CTO disposition; AP-W1 critical path

## Why this measurement
H2 is one instance. The genus question for disposition: is hard-coded actor-sourcing systemic or bounded, and does the correct repair template exist in-repo? Enumerated machine-exact across every posting_batches insert site in product bytes.

## The 7-site enumeration

| site | actor-sourcing shape | coherence verdict |
|---|---|---|
| lib/actions/escrow.ts:69 (postEscrowJournal — shared batch writer) | **session.userId hard-coded as batch approver** | the H2 mechanism itself |
| lib/actions/escrow.ts:112 (reversal) | original batch actors inherited + self-reversal refused (lines 106-107) | coherent SoD shape |
| lib/actions/settlements.ts:803 (settlement reversal) | original batch prepared_by/approved_by inherited (line 749-750) | coherent distinct-actor inheritance |
| lib/actions/settlements.ts:942 | session.userId present in actor arguments | SAME hard-coding texture as H2 — see interaction note below |
| lib/actions/settlements.ts:1283, 1478 | no direct session hard-coding visible at extraction | distinct-actor machinery |
| lib/finance/equipment-group-accounting.ts:36 | **the mature template**: actorFor('ledger.prepare')/actorFor('ledger.approve') with exclusion constraints (approver selected excluding preparer), explicitActors override, surrogate actors honestly disclosed in memo text | the correct pattern — already in-repo |

## Scope-of-impact expansion beyond H2's original frame
postEscrowJournal is called from BOTH escrow.post_draft-gated actions (lines 167, 366 — interest calculation class) AND escrow.approve_disbursement-gated actions (294, 451 — pay/refund class). The hard-coding therefore affects the whole escrow journal plane; the disbursement paths are operable only because FC coincidentally holds ledger.approve — the SAME latent incoherence, masked by role coincidence rather than repaired design. H2's shape-B repair applied to the shared writer fixes the entire plane at once — additional argument for shape B over enumeration amendment.

## Interaction texture with AP-W2 (critical for wave scoping)
Migration 0023 enforcement requires batch approver to hold ledger.approve. ledger.prepare/approve/post are themselves EG-9 cascade members (zero migration-authored grants, seed-shadow only, scoped to AP-W2 per the enumeration table). Consequence chain: even after AP-W1 provisions settlement.post genuinely, settlement/escrow POSTING at production-provisioning plane fails enforcement until AP-W2 provisions the ledger approval family. My settlement-lifecycle genuine verification passed only because the seeded lane's owner holds everything (seed shadow). Wave-scoping implication: W1 genuine verification at migonly plane will hit exactly this wall — predicted-in-advance, not a wave failure. Verification lanes should pre-register the ledger.approve dependency as a KNOWN blocked-until-W2 atom rather than measure it as W1 failure.

## Genus verdict
Bounded, not systemic: exactly 2 of 7 sites carry the hard-coding (escrow shared writer + settlements:942); the correct repair template exists in-repo (equipment-group actor machinery); reversal paths already enforce SoD correctly. H2 shape-B repair = adopt existing template, no architectural invention needed. This bounds both severity and repair-cost estimation for the CTO disposition.
