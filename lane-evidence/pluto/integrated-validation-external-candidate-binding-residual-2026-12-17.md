# PLUTO — integrated-validation external-candidate binding residual review (2026-12-17)

Reviewer: Pluto, evidence-only. Scope: independent re-probe/review of Release Tester evaluator-side external candidate binding at integration commit `36ebfa2`; current integration tip `a38c700` adds only PAT evidence. No product implementation by Pluto.

## Verdict

`36ebfa2` is a real strengthening and closes the basic **external-input comparison** hole: the evaluator now requires externally supplied candidate SHA/tree hash and fails when the pack or provenance disagrees. It is not yet certification-complete candidate/checkout binding. The remaining residual is nonvacuity of provenance: key checkout/ancestry/external-input facts are still self-attested strings rather than machine-bound evidence.

## Positive control / independent reproduction

Focused suite at `36ebfa2`/`a38c700` worktree:

```text
tests/unit/integrated-validation-gate.test.ts: 33/33 passed
```

Independent mutation probe:

```text
baseline pass 0
shallow-history-checkout pass 0
external-input-provenance-not-authority-bound pass 0
probeCount 32 hasHashLineage true
```

`shallow-history-checkout` means the otherwise-valid pack passed with:

```text
checkoutState.shallowHistory = true
checkoutState.mergeParentAncestryAttestation = 'attested'
```

`external-input-provenance-not-authority-bound` means the pack passed with no authority/designation evidence beyond collector-recorded values.

## Residual EB1 — checkout and ancestry provenance are nonempty-string attestations, not machine-bound evidence

The evaluator enforces presence/type for:

- `checkoutState.refIdentity`
- `checkoutState.worktreeDirty`
- `checkoutState.shallowHistory`
- `checkoutState.fetchProvenance`
- optional `mergeParentAncestryAttestation`

but except for dirty-worktree rejection it does not bind these claims to artifact refs, command output hashes, object-store evidence, or the candidate identity. A clean-looking pack can therefore carry arbitrary provenance prose. In particular, a shallow checkout currently passes when an ancestry attestation string is present, even though shallow history makes independent ancestry verification impossible at the evaluator boundary.

Minimum closure doctrine:

1. bind checkout proof to structured artifact refs with independently recomputed hashes;
2. bind exact ref/detached-pin identity to the external candidate SHA;
3. make shallow history fail closed whenever merge-parent/ancestry verification is material;
4. represent ancestry materiality explicitly rather than treating attestation as an optional prose string;
5. require machine-readable parent/ancestry evidence, not an arbitrary string.

## Residual EB2 — external candidate input provenance is value-echoing, not authority-bound

`provenance.externalCandidateInput` must exactly echo evaluator inputs, which is useful for detecting collector/evaluator mismatch. It does not record:

- the CTO/designation authority or artifact;
- the source/channel through which CLI/CI received the pin;
- a canonical hash of the complete external input object;
- independent tree-hash computation provenance.

The matrix rule requires enough provenance to distinguish evaluator input error from collector fabrication. Value echo alone cannot do that when the collector writes the pack.

Minimum closure doctrine: record authority artifact/ref, input-source identity, canonical input-object hash, and independent tree-hash computation evidence in provenance; CLI/CI must still receive the candidate identity externally.

## Non-blocking scope boundary

This review does not reopen the already-closed evaluator basics. Missing/mismatched external candidate inputs, dirty worktree, malformed checkout state, and malformed provenance are covered by negative controls. Collector implementation, CLI/CI invocation, and exact-candidate execution remain separately open and are still required before any final certification.

## Bottom line

Treat `36ebfa2` as an approved evaluator-contract increment, not final proof of authoritative candidate binding. Final certification must not accept self-attested checkout/ancestry/external-input provenance.
