# G14_CROSS_REFERENCE_EFFECTS zero-ref signal — resolution evidence (2026-12-18, code-health)

Input for the release-tester/CTO adjudication code-reaper routed in
`post-crdc014-remaining-truly-dead-triage-2026-12-18.md` row 4: whether the zero-reference
constant signals a validator-consumption gap or a canon relocation without cleanup.
**Resolved mechanically: canon relocation without cleanup. No validator-consumption gap exists.**

## Evidence chain

1. **Validator consumption is correct.** The rollup validator consumes
   `tests/fixtures/certification/g14-effect-class-canon.json` through the mandatory
   `--g14-canon` input (usage-enforced in `scripts/validate-rc-g24-uat-rollup.ts:57`),
   schema-pinned (`g14-effect-class-canon/v1` checked in `lib/rc-g24-g14-applicability.ts:57`).
   The certification authority path is intact and machine-bound.
2. **Contents are exactly identical.** The constant's 7 effect classes
   (contract_execution, contractor_activation, equipment_assignment_activation,
   settlement_posting, settlement_deduction, ancillary_authorization, title_transfer)
   equal the canon JSON `knownClasses` array **in exact order** — verified by ordered
   serialization equality, not sampling.
3. **Timeline confirms relocation.** Constant introduced with the rollup validator in
   `c6bef663` (2026-12-16); canon JSON landed in the convergence batch `ecd594c6`
   (2026-12-17). The canon moved to the hash-bound, derivation-compatible fixture format;
   the TypeScript constant is the superseded predecessor.

## Adjudication input

The constant is genuine dead code under reaper's exact hypothesis (canon moved elsewhere
without cleanup) — BUT deletion timing remains certification-sensitive exactly as reaper
assessed: the constant sits in `lib/rc-g24-uat-rollup.ts`, certification machinery whose
bytes are governance-frozen during the binding program. The deletion is trivially safe
semantically (zero references repository-wide, reaper-verified) but must go through the
controlled validation-infrastructure batch, not a unilateral patch.

**Forward hazard worth recording**: while both representations coexist they form a
dual-authority surface — a future editor updating one without the other would create silent
canon divergence, and the constant is the one NOT bound by the validator's schema-pinning.
The hazard direction is asymmetric: the frozen constant can only become stale, never
authoritative. Deletion at the next controlled-batch opportunity closes the surface; the
mechanical evidence above is sufficient for that deletion review when the batch opens.

## Non-authorizations

Analysis only — no deletion performed or authorized here.

