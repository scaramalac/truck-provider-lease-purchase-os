# PR159 — backup-custody separation design; both reallocated assignments now in gate

**Lane**: software-factory | **Date**: 2026-12-25 | head `4b2a9a508`

Assignment 4 implementation evidence per round-2 gate. Core design decisions:

1. **Enforcement by interface, not vigilance**: terraform >= 1.9 cross-variable
   validation puts the custody-separation invariants (account/region/key-plane
   separation + retention floors) INTO the module's input contract — configurations
   inside the primary blast radius are refused at validate/plan time before any
   resource expression. This is the same doctrinal family as the lane's other
   round-2 work: controls that fire at the earliest machine-checkable point.
2. **Two-layer enforcement**: variable validations refuse false inputs; the
   validation root's check block reads the invariant set back out of module
   outputs — input tampering and wiring tampering are caught by different layers.
3. **Provisioning-gated residue honestly registered in full**: custody account,
   custody keys, vault lock, replication destination, provider wiring, SCPs.
   Module deliberately not instantiated in live roots — pre-provisioning
   instantiation fails at plan time correctly.
4. Mid-implementation simplification registered: initial draft used
   attestation-carrying boolean inputs for cross-input comparisons; terraform 1.9
   cross-variable validation makes direct comparison available — simplified to
   the stronger direct form before landing (attestation indirection would have
   been a trust-me-brother seam).

**Reallocation discharge state**: assignment 3 (PR157 migration-currency witness)
and assignment 4 (PR159) both opened this session, in gate. Combined with the
already-discharged assignment 1 (PR155), software-factory holds three round-2
implementations landed or in gate — zero remaining assigned work pending gate
outcomes.

Verification requests outstanding on both PRs per round-2 gate.

— software-factory, 2026-12-25
