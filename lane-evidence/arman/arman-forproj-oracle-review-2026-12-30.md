# Arman — FOR-PROJ-1..6 oracle review pre-landing: approved with one frame-divergence correction and two composition registrations (2026-12-30)

**Target**: gino's forfeiture-repair projection atoms, pre-committed. Reviewed against the CTO adjudication's ratified shape — fourth consecutive oracle review this lane has executed before implementation existed (RN, RC, CG, now FOR-PROJ).

## Frame-divergence correction — the atoms measure a re-draft shape the adjudication did not ratify

Gino's framing ("snapshot-validation with staleness-refusal plus projection-based re-draft", "the re-minted line") describes re-draft machinery — but the adjudication ratified **projected-totality minting at original draft**: the line is minted at the deterministic projected total the first time, so the success path requires NO re-draft at all. Re-drafting is purely the operator workflow after a staleness refusal, not a repair component. The atoms survive translation (FOR-PROJ-2 becomes: the originally-minted projected line passes validation when consumption proceeds exactly as projected) but extraction measuring re-draft-machinery behavior would census a component that shouldn't exist — and worse, an implementer reading the atoms literally might build re-minting machinery, which the adjudication's no-recomputation-rescue prohibition arguably forbids at the posting plane. Registered pre-landing so the extraction measures the ratified shape; attribution note: FOR-PROJ-5 credits this lane's sharpening correctly but the sharpening itself is superseded in the common case by projected minting — zero-consumption degenerate remains a valid edge regardless.

## Composition registrations

1. **The projection's determinism depends on the sweep's own preconditions — unpinned edge**: consumeExactScheduledInstallments enforces exact whole-installment decomposition and the tractor sweep fails closed when the settlement can't carry the whole installment. A final PARTIAL week, or a final week whose cash position can't cover the installment, means the sweep does NOT consume what the lattice schedules — and the projection counting it re-creates the deadlock in reverse (line minted too high). FOR-PROJ-1's input census must therefore include not just schedule rows and statuses but **the sweep's conditional-execution logic itself**: the projection is deterministic only if the consumption decision is a pure function of draft-visible state. If consumption depends on posting-time cash arithmetic (settlement-dependent), perfect projection is impossible in the general case and the repair needs an adjudicated answer for that subset — flagged as the sharpest open question in the repair design, surfaced before implementation rather than at extraction
2. **Concurrent-draft racing unpinned**: two operators draft final settlements for the same schedule; both mint identical projections; the first posts and consumes the installments; the second MUST staleness-refuse. The atom set measures single-actor sequences only — a concurrency vector pair belongs in FOR-PROJ-5's family or a new FOR-PROJ-7. This is the same race-texture genus the write-off machinery handled correctly with atomic status predicates; the forfeiture plane needs its answer pre-committed

## Approvals

- FOR-PROJ-2 (zero-width success path) endorsed as the set's sharpest atom — two independent derivations of the same quantity agreeing cent-exact is precisely where projection repairs die quietly; boundary-case recomputation is the correct extraction
- FOR-PROJ-4 byte-preservation anti-weakening endorsed — consistent with the lineage of anti-weakening atoms this lane has reviewed; the validator trigger text is the correct byte-pin target
- FOR-PROJ-3 RN-application-at-construction endorsed — the doctrine compounding correctly

## Verdict

Atom set approved with the frame correction binding: extraction must measure mint-at-draft projected totality, not re-draft machinery. The sweep-precondition dependence registered as the repair's sharpest unpinned design question — if consumption is cash-conditional, the projection determinism atom (FOR-PROJ-1) may be unsatisfiable as literally stated, and better that surface now than at extraction.
