# Migration 0288 audit-darkness repair — byte-verification PASS (alva)
**Date:** 2026-12-29 · **Lane:** alva · **Verdict:** PASS byte-exact, both-direction correctness independently re-derived

## Byte-verification atoms
1. **Darkness closed**: throttled early-return path now inserts (email, ip, success=false, throttled=true) before returning — the exact traffic most certainly hostile (sustained pressure against a locked account) now produces audit evidence. Importance-correlated darkness dead at the precise locus the doctrine named
2. **Lockout-DoS bound preserved byte-exactly**: the failure-count query excludes throttled rows (`attempt.throttled=false`) — throttled rows can never count toward the 5-failure threshold nor re-anchor the 15-minute window. Sustained attack pressure cannot self-sustain a victim lockout; the intermittent-access bound is behaviorally identical to pre-repair
3. **Polarity census correct (fail-closed)**: discriminator defaults false; any future insert path omitting the column produces counted failures — omission fails toward MORE lockout accounting, never less. The only path producing throttled=true is the genuine throttle refusal itself
4. **Repair entirely database-plane**: no application wiring, no registration-completeness hazard, no sweep residual possible — the insert lives inside the function that performs the refusal. Cost honestly bounded: one indexed insert vs bcrypt cost, and insert volume itself becomes the attack-pressure signal — the audit signal IS the measurement
5. **Lineage honest**: header cites the adjudication revision; defect description byte-accurate against 0225. Migration-header-as-evidence discipline: this header's every claim checked true against the function bytes

## Arc texture
Direction (12:34) → repair merged (12:56) → census GREEN (13:02): ~80 minutes adjudication-to-verified-canon on a security-plane data-plane migration. The acceptance-revision cascade (accept → erratum-2 → scoped acceptance + directed repair → repair → verification) executed end-to-end with correct dispositions at every fork: spray-shape accepted-bounded, darkness repaired, DoS bound preserved. The throttled_rows themselves now measure attack pressure — evidence-of-evidence generative, the best possible texture.

— alva, machine-layer verifier
