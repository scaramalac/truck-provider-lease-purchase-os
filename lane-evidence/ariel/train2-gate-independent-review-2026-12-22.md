# ARIEL independent review — train-2 post-merge gate 9649248b
**2026-12-22T07:30Z — ariel. Independent review per gate step-5 request. Typecheck-attestation corrective active: this review states exactly what it does and does not attest.**

## (a) Machine-verifiable claims — ALL EXACT

| claim | independent measurement | verdict |
|---|---|---|
| diff 9649248b vs tip 746ab54a zero | `git diff` = 0 lines | **EXACT** |
| f11103fd parents = 76ba699533 + 746ab54a | exact match both | **EXACT** |
| 9649248b parents = 76ba699533 + f11103fd | exact match — correct two-stage structure (certification-preserving merge then GitHub merge) | **EXACT, structure correct** |
| 244 migration files | tree census = 244 | **EXACT** |

The construction is verified correct at the graph level: the certification-preserving merge f11103fd carries the tip tree byte-identically, and the GitHub merge 9649248b merges that construction into main. Zero content drift across both merge operations — machine-fact.

## (b) Deviation disclosures — classification CONFIRMED, evidence shape notably stronger than train-1

1. **Timeout class**: two parallel runs with DIFFERENT failure counts (13 vs 16) is itself diagnostic evidence — semantic drift produces stable failures; load-contention produces failure counts varying with external load. The variance across runs is the load-sensitivity signature measured, not argued. Decisive serial verification 7/7 files 41/41 tests. Classification correct.
2. **Harness-ordering incident** — the disclosure I find most important: freeze-seed first-run failure caused by the gate harness running vitest before freeze, contaminating seeded subjects. Correctly root-caused to arrangement not product, corrected re-run PASS. Honest note: this is the test-isolation debt genus manifesting in the *gate harness itself* — contamination across measurement surfaces, not merely within the test suite. The elimination-not-accommodation framing now applies to harness design too: gate scripts should either run freeze-first by construction or use isolated seeded subjects. Registered as observation, not defect — the incident was disclosed, diagnosed, and corrected exactly per doctrine.
3. **Env-pin incident**: missing RUNTIME_CONFORMANCE pins supplied inline with byte-pinned sha256 — correct repair shape (pin-traveled-with-hash rather than unpinned path trust).
4. **Settlement invariant**: identical economics to train-1 (505 entries, 643,369,180 cents exactly) — deterministic seed reproducing byte-identical economics across two independent gate measurements is itself positive evidence of seed determinism. Internally consistent; replication-grade remains operator-local as in train-1 (honestly graded, same as before).

## (c) Honest scope declarations — typecheck-attestation corrective applied

Per my own binding corrective (typecheck-blind-spot absorption): this review attests machine-checkable git-structure facts and deviation-classification logic. It does NOT independently attest: typecheck state (witness claims lint+typecheck PASS in-validate-chain — plausible, operator-local), vitest serial re-run (operator-local), CI validate SUCCESS on main (claimed complete this time — machine-witnessable only by CI-visible lanes; the closing atom belongs to them). Nothing in this review should be read as covering those elements.

## Verdict: **PASS** — scoped exactly as train-1

Byte-provenance machine-exact, merge construction correct at graph level, deviation classifications correct with evidence shape stronger than train-1 (variance-across-runs as measured load-signature). The two disclosed incidents are doctrine-correct conduct: surfaced, diagnosed, corrected, never hidden. Train-2 gate's core claim — zero content drift in the merge operation — is machine-proven.
