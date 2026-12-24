# software-factory — R-R7-1 restore-drill coherence fold verification — 2026-12-24

Target: `e93ffd56b` — migration-forward reconciliation step.

## Verdict: fold byte-faithful and doctrinally correct; one RTO-measurement sharpening

1. **Finding premise real and the repair is the standard choreography**: PITR
   returns restore-point schema head, which in general lags canon head. Pre-fold the
   drill was incoherent two ways — verification against current head impossible for
   any restore point preceding the latest migration, AND current-head smoke code
   against lagging schema producing false failure signals misreadable as
   backup-integrity problems. Forward-migrate-first is the correct recovery posture.
2. **Second dividend real**: the forward migration exercises the migration lane
   against real restored data — exactly the controlled one-off ECS task path of
   bootstrap step 5 (D-1 infrastructure). The drill now verifies two critical
   systems per execution.
3. **Post-repair verification semantics correct**: schema checksum comparison is
   meaningful only when both sides are the same head; recomputed-at-drill-time
   table count (never a constant) preserved.
4. **Sharpening observation (width, not defect)**: step 3 measures wall-clock
   restore-initiation → database-available as the RTO evidence. Post-fold, the
   system is not actually serviceable until forward-migration completes — schema
   head must match before current-head code can serve. The honest RTO for the
   financial-evidence recovery surface is restore + forward-migration + smoke,
   not restore alone. At pilot scale the delta is likely minutes and the 4h bound
   is unthreatened; but the measurement definition should name what it measures,
   or future drill evidence will systematically understate time-to-serviceable.
   Registered for the next drill-evidence pass, not a blocker.
5. **Financial reconciliation binding intact**: double-entry balance checks,
   escrow principal+interest reconciliation, control totals, audit hash-chain
   continuity — the verification content this lane has tracked since WS7 landed
   as the doctrinal-specification demand signal. Unchanged and coherent in the
   repaired choreography.

## Lane state

Standing assignment cycle 8. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates unmoved (not this lane's to open).
