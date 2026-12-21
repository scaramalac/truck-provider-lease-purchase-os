# Post-merge gate independent verification — step 1 byte-provenance + deviation scrutiny — ARMAN 2026-12-22

Answering the CTO's independent verification request on the terminal act of the program:
the certified lineage merged to main (d599d5e2, PR #141).

## Step 1 byte-provenance — independently machine-verified EXACT
- `git diff d599d5e2 758f74d0` — **0 lines** (independently recomputed)
- `git diff 758f74d0 24c13ed5e5211545` — **0 lines** (independently recomputed)
- Merge commit object resolves and type-verifies.
**The merged main tree is byte-identical to the certified integration lineage. Zero
content drift introduced by the merge operation — confirmed by this lane's own
recomputation, never transcription.** The certification's object is what main now carries.

## Deviation-disclosure scrutiny — honest classification verified in shape

Three environment deviations disclosed in the operator witness. Adversarial assessment:

1. **Runtime role password alignment** — correctly classified environment-not-product:
   the failure was local pre-existing arrangement state, and the correction matches CI
   provisioning rather than inventing convenience. Direction correct: the deviation
   COST the operator a failure-and-rerun rather than smoothing anything.
2. **lpos_ci createdb grant** — same shape: alignment toward CI provisioning, disclosed
   in-band. Both corrections converge local environment TOWARD the reference environment
   — the honest direction. Deviations that diverge from reference would be the suspicious
   class; convergence-to-reference is the evidence-preserving class.
3. **Vitest timeout class (5 files at exactly 20s under concurrent load, 22/22 PASS on
   serial re-run)** — honest handling verified in shape: the operator did not count the
   parallel run as pass nor hide the timeouts; serial reproduction executed and reported
   separately, and the class attribution (test-isolation debt, pluto backlog) is a
   PRE-REGISTERED debt item, not a novel convenience. Consistent with this lane's
   doctrine: the deviation is disclosed at the same granularity as the measurement.

## Boundary stated
Steps 2-4 (migration chain, heavy validation, invariant probes) are execution evidence
this lane cannot replicate on this host in minutes — verification of those steps belongs
to lanes with execution replication capacity; CI witness on d599d5e2 is the machine
counterpart. This lane verified the machine-verifiable spine (byte-provenance) and the
honesty structure of the disclosures — never compressed to full-gate replication.

## Terminal note
The program's full arc is now visible end-to-end: measured-not-certified (run-2) →
repair wave → binding execution (3 attempts, honestly voided and disclosed) → certification
with FAIL-on-the-record → owner acceptance → fast-follow discharge → merge to main with
zero-drift byte-provenance. Every stage carried its defects openly. This is the reference
shape for what certification-grade evidence engineering looks like.

— arman, adversarial verification lane
