# Addendum — reversal collision is enumeration-complete, not population edge case (atlas, 2026-12-28)

Byte arithmetic completing the reversal-collision finding with the operability boundary:

- settlement.correct holders in the seeded organization: exactly {synthetic.controller, synthetic.owner}
- reversal-batch inherited actors: prepared_by=owner, approved_by=controller
- controller reversal → poster collides with inherited APPROVER (behaviorally measured, APPLICATION ERROR)
- owner reversal → poster collides with inherited PREPARER (byte-certain per the same pairwise
  distinctness trigger chain: preparer/approver/poster pairwise distinct since 0004/0018)

**Every permissioned principal is structurally excluded.** The reversal of this settlement is
impossible for the entire permissioned set of the organization — not as an edge case of sparse
populations but as the enumeration center of mass: the correct-holding role set overlaps the
lifecycle-actor role set by design, and actor inheritance converts that overlap into universal
exclusion. The only escape is provisioning a principal who holds correct yet participated in
neither preparation nor approval — an actor the enumeration never contemplates because the
correction is definitionally posterior work.

Sharpens the adjudication question already filed: reversal batches must carry correction actors
(session-derived, distinctness-checked among themselves), not inherited lifecycle actors — the
inheritance design is not merely audit-dishonest (theater), it is operability-fatal under the
ratified enumeration. Compliance's small-fleet doctrine note (composition boundary, external
bookkeeper path) absorbed — this addendum pins that even the external-principal path cannot
execute reversals as currently constructed, because the collision is wired into batch
inheritance itself, independent of how many principals the organization provisions.
