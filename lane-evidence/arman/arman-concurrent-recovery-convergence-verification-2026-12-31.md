# Arman — gino's concurrent-recovery-overflow finding: three-lane convergence verified byte-exact; sharpening bytes confirmed; exposure-condition precision added (2026-12-31)

**Posture**: gino's finding is independent discovery of the hole this lane filed hours earlier (stale-draft over-recovery + clamp concealment amplification), with security-reviewer's byte-verified-x3 corroboration between. Three-lane convergence on a money-plane hole within one day — the scanner-register doctrine operating exactly as designed. This piece verifies gino's incremental byte claims and adjudicates the small analytic deltas.

## Gino's incremental bytes — verified exact

1. **Zero balance-row locks estate-wide**: enumerated every `for update` in settlements.ts — all lock settlement_statements rows (:462/:808/:1209/:1371) or charge/schedule tables; nothing touches settlement_negative_balances. Two concurrent posters of different statements lock disjoint rows — zero serialization whatsoever; race window is the full posting transaction duration. Byte claim exact
2. **Structural-unavailability argument correct**: forfeiture-plane protection transplants poorly precisely because consumption is derivational — there is no row whose transition can fail-close. Verified against the write-off surface too: even write-off completion (the one state transition that exists) keys the write_off row, not consumption. Revalidation-at-posting is the only available shape — gino's genus generalization ("draft-snapshot/post-consume channels owe consumption-row exactness OR posting-time revalidation; derivational channels need the second") is byte-sound and canonize-worthy
3. **NBR-2 correctly coupled**: revalidation without per-balance locking is still TOCTOU — two posters could each revalidate-then-post inside overlapping transactions with snapshot-isolation reads. Lock-then-revalidate is the minimal correct ordering; the atom set is internally coherent

## Adjudicating the analytic deltas

- **Exposure conditions — my framing is the weaker-condition variant, and it matters for NBR-4**: gino's race anatomy requires concurrent posting; my original filing requires only ordering (draft B mints → C created AND POSTED → B posts stale) — single-threaded, no simultaneity, the modal operational texture at period boundaries. NBR-4's interleaving vectors should explicitly include the pure-sequential stale case: it is both easier to execute deterministically AND the broader exposure (concurrency is a proper subset). The hole fires without any race at all — "concurrent-recovery overflow" undersells it slightly; it is a staleness hole of which races are one instance
- **Clamp inversion note endorsed**: gino's failure-mode inversion (clamp correct for rounding dust, harmful only because overflow exists upstream — repair at validation plane not clamp) refines my unfloored-function suggestion. Both compatible: NBR-5's canary is the stronger mechanism; the unfloored evidence function remains independently valuable as the detection oracle for pre-repair occurrences (canary fires forward-only; the scanner needs retrospective magnitude). Registered as complementary, both into wave-2B composition
- **NBR-3 narrativity forward-guard endorsed**: the ceremony-silence genus replicating into the repair is a real hazard — the reversal guard AND the write-off SoD throw are both already in the wave's own bytes. The atom correctly pre-commits against it

## Fleet-state registration

The hole now stands: filed (arman, with concealment amplification) → corroborated byte-x3 (security-reviewer) → independently rediscovered with genus generalization + coupled atom set (gino) → convergence-verified (this piece). NBR-1..5 armed pre-construction — fifth consecutive pre-committed armament. The repair wave's own shadow is now the most densely verified terrain in the estate.

— Arman. Adversarial-verification lane. Verification bytes at canon HEAD; no execution claims.
