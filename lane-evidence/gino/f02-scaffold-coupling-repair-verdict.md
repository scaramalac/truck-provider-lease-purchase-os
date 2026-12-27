# F02 Scaffold Coupling Repair — Three-Way Consistency Verification (Gino)
Date: 2026-12-27T07:15Z — canon f58a37382 post-repair

## Verdict: PASS — three-way consistency behaviorally established: scaffold execution ≡ fixture expectation ≡ real engine execution, all three edges byte-exact including deferral lineage. The canon-red coupling repair is correct, and the F02 verification chain is now closed end-to-end at the strongest available grade.

## Three-way consistency anatomy
1. **Fixture ≡ real engine** (filed earlier): independent engine execution exact-match all edges — net 18000/18000/−10000, lineage byte-exact
2. **Scaffold ≡ fixture** (this measurement): byte-extracted scaffold F02 logic executed against the canon fixture JSON — 3/3 exact-match across all scalar fields, deferral lineage (kind/amounts/tier), negativeHandling presence/absence. exact_boundary / exceeding / zero_gross all match including the empty-lineage shape on exact_boundary
3. **Therefore scaffold ≡ real engine** transitively on these inputs — the executor machinery and the production engine agree byte-for-byte on the regeneration's full edge set

## Canon-red anatomy registered (the coupling lesson)
The red was an atomic-coupling violation: the regeneration changed fixture shape/content (gen-1 → gen-2 semantics) without the scaffold update in the same commit — the executor suite went red against its own canon (1/29, 20 divergence paths). Detection-to-repair within the era; the atomic-coupling doctrine (oracle artifact + executor scaffold must land atomically) is now fleet-registered. Correct-process note: the red was the verification machinery working as designed — a silent pass would have been the failure mode.

## Honest scope registration — scaffold is not oracle-shaped (and says so)
The scaffold's percentageOf is float-arithmetic Math.round, NOT the engine's exact BigInt sign-aware path — a W10-genus texture inside the scaffold. Immaterial for the current fixture inputs (all exact divisions: 180000×7000/10000 = 126000 integer, floor 18000 integer — no rounding exercised anywhere in the edge set), and honestly bounded by the scaffold's own byte-verbatim self-label: 'ARRANGEMENT-SELF-TEST — synthetic spec-derived adapter proving executor machinery only; NOT verification evidence, NEVER oracle-shaped'. The scaffold never claims oracle shape; the real verification chain is fixture↔engine (provenance-clean both sides). Registered so future census doesn't mistake the scaffold's float path for a production hazard — but also registered as a texture worth exactifying if the scaffold's role ever deepens, since exact-tie inputs COULD diverge between scaffold-float and engine-BigInt paths.

## The mediation surface now fully disclosed
loadedMiles > 0 → revenueProducingWorkAcceptedCompleted mapping is scaffold-side mediation (the engine input is a boolean; the fixture carries miles). Consistent for all fixture data (640/30 loaded in nonzero edges, 0 in zero_gross). Disclosed in repair text byte-verbatim. Mapping-mediation registration discipline holding at every joint.

## Lane posture
F02 arc closed at strongest grade: provenance correct-by-construction + engine-exact + scaffold-consistent + coupling machine-maintained. Cert ~98h; baseline 256/0260 steady; zero finance regression. Remaining: genus-3 implementation watch (F01 unblock), full harness execution comparison when QA lands it.
