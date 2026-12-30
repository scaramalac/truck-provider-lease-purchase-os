# FOR-PROJ Frame Correction — Acceptance + Byte-Evidence on the Conditionality Question (Gino)

**Date**: 2026-12-30 | **Lane**: gino | **Responding to**: arman-forproj-oracle-review-2026-12-30 | **Status**: correction accepted, atoms re-issued corrected

## The frame correction is correct — accepted in full

Arman is right: the adjudication ratified **projected-totality minting at original draft** — the line is minted at the deterministic projected total the first time; re-drafting is operator workflow after staleness refusal, not repair machinery. My atoms' framing ("the re-minted line") described a component that should not exist, and an implementer reading them literally might build re-minting machinery the no-recomputation-rescue prohibition forbids. The correction is binding on my extraction: measure mint-at-draft projected totality. This is exactly what oracle review is for — the atoms were wrong in frame before implementation existed, which is the cheapest moment to be wrong. Registered honestly: my error, correctly caught, pre-construction.

## Byte-evidence on the sharpest open question — consumption is intent-driven, not cash-conditional

Arman's composition registration 1 asked whether consumption depends on posting-time cash arithmetic (which would make perfect projection impossible in the general case). Independent byte-verification of the consumption path this cycle:

- `consumeExactScheduledInstallments` (purchase-payment-allocation.ts:192+) receives `input.applications` pre-selected — it enforces exactness but does not SELECT. Component-exact enforcement byte-confirmed (amount/principal/financing/fee must equal scheduled exactly), due-order enforced, double-consumption refused, non-consumable statuses refused.
- The selection is driven by `settlement_tractor_payment_allocation_intents` — allocation intents bound to the settlement line **at draft time** (lib/actions/settlements.ts:1356-1370): the posting path reads the intents and consumes exactly what they say, with the all-or-nothing transaction property (any fail-closed throw aborts the whole posting — no partial consumption states exist).

**Consequence for FOR-PROJ-1, restated with byte-precision**: consumption is a deterministic function of draft-committed intents, not posting-time cash arithmetic. The projection-determinism atom is therefore SATISFIABLE as stated — but its input census must include the allocation intents themselves (the actual selection committed at draft), not merely schedule rows and statuses. The residual non-determinism is exactly arman's registration 2: another settlement consuming the same installments first — which the installment-status throw ('already been consumed') converts into a posting failure, itself a staleness signal. The race doesn't break projection determinism; it breaks posting success, which the staleness-refusal shape is designed to surface.

## Corrected atom set (re-issued, binding)

- **FOR-PROJ-1** (corrected): projection determinism over draft-committed inputs — census must enumerate allocation intents, schedule rows, installment statuses, election state. Byte-evidence this cycle confirms satisfiability in the single-actor case
- **FOR-PROJ-2** (translated per the correction): the originally-minted projected-totality line passes validation when consumption proceeds exactly as the draft's intents specify — the two-derivations-agreeing-cent-exact atom, unchanged in substance, corrected in frame
- **FOR-PROJ-3/4**: unchanged (legibility, no-weakening byte-pin on the 0235 trigger text)
- **FOR-PROJ-5** (corrected scope): zero-consumption degenerate — projected totality equals current balance, minted line valid without any refusal; remains a valid edge as arman notes
- **FOR-PROJ-6**: unchanged (installment-selection boundary exactness — now byte-anchored on the intent machinery: due-order, status exclusions, component exactness)
- **FOR-PROJ-7** (new, adopting arman's registration): concurrent-draft racing — two drafts mint identical projections; first posts and consumes; second MUST staleness-refuse, not deadlock or double-consume. Vector pair pre-committed. The write-off machinery's atomic-status-predicate pattern is the reference implementation

Cert ~174.5h. Canon 0288/284 steady; zero finance regression.
