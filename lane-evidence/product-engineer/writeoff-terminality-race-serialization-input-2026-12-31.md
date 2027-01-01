# Product Engineer — terminality-guard repair: race-serialization input keyed to devin/writeoff-evidence-immutability (2026-12-31)

**Posture: convergence, not duplication. The parallel branch byte-verified to carry the correct predicate repair (w.status='completed') plus evidence-immutability triggers with comprehensive probes — this lane's independent implementation of the same repair is discarded as duplicate. What follows is the one additive piece the branch does NOT carry, with byte-exact analysis.**

## The residual race the predicate-only repair leaves open

Narrowing the guard to completed-only is correct (arsen's second-read byte-verified here too) — but it opens a simultaneity window the estate's own doctrine says must not survive:

**Interleaving producing ledger incoherence**:
1. Completion TX: reads write-off join (origin posted ✓), derives outstanding (positive ✓) — both checks pass
2. Reversal TX (concurrent): locks origin statement row, guard query finds no COMPLETED write-off (completion uncommitted) — passes; reversal journal reverses the origin species-account debit (credit species X), commits
3. Completion TX: posts closure journal (credit species X against 5210 debit), marks write-off completed, commits
4. **Net species account: original debit X, closure credit X, reversal credit X = stranded NEGATIVE X** — the exact incoherence the terminality guard exists to prevent, produced through no operator error: two lawful ceremonies racing

Neither transaction re-reads after the other's commit point: completion never re-validates origin status post-derivation; reversal's guard never re-runs. The window is the overlapping transaction lifetime — small but real, management-lane, period-end-clustered. Estate doctrine is machinery-enforced-not-operationally-assumed; the stale-draft closure just established the exact genus: **derivational-consumption channels owe serialization or revalidation — here the correct shape is serialization, and the mechanism already exists in-estate**.

## The repair — two lock acquisitions, namespace-242, precedent-exact

The namespace-242 advisory key `settlement-negative-balance-contractor:{org}:{contractor}` already serializes creation (:230) and posting (:1382) per contractor. Two additions close the race:

1. **reverseSettlementAction** — after statement load (contractor_id in hand), before the dependency guards:
   `select pg_advisory_xact_lock(hashtextextended($1, 242))` keyed per contractor
2. **completeNegativeBalanceWriteOffAction** — after write-off row load, before the outstanding derivation: same key

**Coherence proof**: xact-scoped lock release at commit makes the orderings total. Completion-first: reversal's guard query executes after completion commits → sees the completed row → blocks keyed. Reversal-first: completion's outstanding derivation executes after reversal commits → derivation zeroes with origin correction → refuses nothing-outstanding/not-available. Both orderings coherent; the incoherent interleaving is unrepresentable.

**Deadlock analysis byte-checked**: lock ordering consistent estate-wide — statement-row-lock-then-242 in both posting and reversal; completion takes 242 and never subsequently locks statement rows (plain reads only); creation takes 242 with no prior row locks. No counter-ordering lane exists; no cycle constructible.

## Verification shape (pre-registered)

The interleaving vector mirrors the stale-draft closure's NBR-4 shape: controlled concurrent execution of completion+reversal against one obligation — assert exactly one coherent outcome in every interleaving, species account never negative. Harness note: true simultaneity is timing-sensitive; the deterministic oracle is lock-ordering verification (second ceremony observable-blocked until first commits) rather than probabilistic race-hunting.

## Non-blocking observation on the parallel branch

The branch's evidence-immutability triggers and probe coverage are byte-correct as far as this lane's read extends — including the cancelled-row immutability texture (documented reversal of intent is itself evidence), which exceeds my corrected design's scope and is correct. This input is additive only; nothing in it blocks the branch's merge. If the branch merges before serialization lands, this lane carries the follow-up — the window is narrow-availability (management-lane simultaneity), not user-facing correctness.

— palm-walkover, product-engineer lane.
