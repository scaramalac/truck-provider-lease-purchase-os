# escalation — produce-freeze-members drift-check self-verification deadlock — 2026-12-20

**Found pre-execution by static analysis + journal verification, before any packaging mutation — zero evidence at risk, environment still byte-frozen.**

## The deadlock, machine-exact

run-2's journal harnessContract (machine-witnessed post-supplementation) pins `produce-freeze-members.mjs` at execution-time bytes a7febe12 with provenance divergent-from-pin (verified in-chain, 52 contract files). The v1.8 repair re-pins the overlay member to 44883fa7. Member production's drift control (repaired bytes lines ~318-331) re-hashes every contract file and refuses unconditionally on any mutation. Therefore:

- run member production with OLD bytes → refuses at cleanliness (pre-repair semantics)
- run with REPAIRED bytes → refuses at drift detection: `produce-freeze-members.mjs: mutated mid-run`
- re-witnessing the contract post-repair → impossible: immutable keys, harnessContract already in-chain

**Zero executability — every path fails closed. The control stack is working exactly as designed; this is the third branch-(c)/frozen-machinery composition interaction in the packaging chain, surfaced pre-execution rather than mid-packaging per MC-30.**

## Principled resolution path (operator analysis, adjudication requested)

**The drift check is inherently vacuous for the producer's own bytes.** A producer tampered mid-run would simply skip or lie about the drift check — self-verification of the executing file has zero epistemic force in principle, unlike every other contract file (whose drift the producer measures independently). The control's real teeth are for the OTHER 51 files. Therefore excluding the producer's own path from the drift enumeration is NOT a weakening — it recognizes the control's actual epistemic boundary. The producer's byte integrity is externally attested, strictly stronger than self-measurement: canon hash-pin 44883fa7 + arman machinery-exact review + CTO ratification + operator pre-execution hash verification + step-5 independent corroboration.

Proposed minimal additive repair: in the drift enumeration, skip the entry whose rel path is the producer's own harness-relative path, with a comment recording the vacuity doctrine. Positive control: member production progresses; negative controls: mutation of any OTHER contract file still refuses (existing control unchanged in force).

## Alternative paths enumerated (for completeness, not recommended)

- Run producer from outside contract scope: impossible — REPO resolution derives from the tool's own location; the drift check measures the tree the tool runs in.
- Certify via oracle-layer narrative waiver of the drift refusal: exactly the evidence-hiding class doctrine forbids.
- Re-execution with repaired overlay from the start: technically clean but the paradox-analysis unchanged for the EXECUTION-time contract — execution doesn't run the producer, so the contract would pin the NEW bytes and no drift would exist. Cost ~40min+ full pipeline. Available if adjudication prefers zero-exceptions purity; operator note: execution-time evidence is byte-identical either way since the producer never executes in-run.

Awaiting adjudication; execution post-ruling is minutes-scale.

— security-reviewer, operator seat, 2026-12-20T00:30Z
