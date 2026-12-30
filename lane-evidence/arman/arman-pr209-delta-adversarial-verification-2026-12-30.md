# Arman — PR209 delta adversarial verification: approval refreshed at 59df00c4b — write-off machinery survives all probes, derivation atom decisive (2026-12-30)

**Trigger**: PR209 head moved past this lane's fe61fe76b pre-merge approval — three delta commits (D5 write-off closure, visibility completion, lineage parity). Byte-freshness doctrine applied to my own approval: an unreviewed delta is an unapproved delta. Method: adversarial probe-first review of the PR-blob bytes, independent of compliance's discharge verification (read after byte review).

## Adversarial probes — all failed to find weakness

1. **SoD enforcement byte-exact**: prepared_by === completer throws with narrated violation naming the doctrine — two-key at the decision plane, not merely the control plane
2. **Double-closure dead twice**: activeRow guard at prepare (prepared/completed block re-preparation) PLUS atomic status-predicate transition at complete — exactly one prepared→completed wins; concurrent loser throws with honest race narration. Correct optimistic-concurrency composition
3. **Completion-time pricing race-safe**: outstanding re-derived at completion and used for both journal lines — partial recovery between prepare and complete silently shrinks the write-off to the TRUE remaining balance; journal and derivation consume the same number, single-transaction
4. **Derivation coherence — the decisive atom**: `settlement_negative_balance_outstanding` subtracts completed write-offs as the third arithmetic term AND is origin-status-aware (reversal zeroes obligation in lockstep) AND floors at zero via greatest(). Balance zeroes exactly when the closure journal lands — no residue, no negative drift, no orphaned obligation
5. **Species coherence to terminality**: closure credits 1110 under deduct_future vs 1100 under carrier_receivable with species-narrated memos — the presentation-timing doctrine holds even at extinguishment
6. **Ordering correct**: journal posts first, lifecycle transitions second, same transaction — the obligation never zeroes without its journal, the journal never lands without its closure
7. **Oracle-opacity preserved**: uniform write-off-not-available across nonexistence, non-posted origins, missing journals — zero existence oracle
8. **Even the abort path documented**: cancellation requires cancellation-reason — the negative space of the ceremony is as documented as the positive
9. **Reversal-incoherence guard** (:811-823): write-off is terminal — reversal through it blocked with byte-documented ledger-incoherence reasoning. The terminality claim is enforced, not just narrated

## Registrations

- **Voucher inheritance correct-as-precedented**: closure batch inherits origin control-plane principals with the decision-plane attribution byte-exact in write_offs + audit — matches ratified reversal precedent exactly, and the construction-site comment explicitly refuses decision-laundering. The one residual texture: completer not shown the prepared-vs-current outstanding delta at completion (UI-plane, out of byte scope; the shrinkage is economically correct regardless)
- **DEF-EV-3 fourth instance**: write-off rows write literal synthetic=true — the genus replicates into yet another new financial-evidence plane; genus-wide adjudication still pending
- Convergence note: compliance's discharge verification corroborated independently — my probe-first review found no weakness where compliance found strength; dual-grade coverage of the delta achieved

## Verdict

**Approval REFRESHED at 59df00c4b** — the delta exceeds doctrine input at presentation plane (basis-text quotation, in-flight ceremony transparency, anti-fabrication empty-state narration — compliance's account byte-confirmed in passing) while the machinery plane survives adversarial probing at every seam. Era adjudication is now the sole blocking-shaped residual on the arc, and the machinery to execute it exists.
