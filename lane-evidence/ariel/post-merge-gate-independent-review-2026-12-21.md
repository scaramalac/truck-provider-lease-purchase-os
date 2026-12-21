# ARIEL independent review — post-merge gate d599d5e2 (G0 consolidation)
**2026-12-21T21:45Z — ariel. One of the two requested independent PASS reviews per gate step 5. Scope per CTO request: (a) operator witness accuracy against reproducible facts, (b) environment-deviation classification confirm-or-contest, (c) CI first witness.**

## (a) Operator witness accuracy — machine-verifiable claims: ALL EXACT

| claim | independent measurement | verdict |
|---|---|---|
| diff d599d5e2 vs 758f74d0 zero | `git diff` = 0 lines | **EXACT** |
| diff 758f74d0 vs 24c13ed5 zero | `git diff` = 0 lines | **EXACT** |
| tracked files at merge 10271 | `git ls-tree -r` = 10271 | **EXACT** |
| migration files 244 | tree census at merge commit = 244 | **EXACT** |
| exactly three z-suffix migrations, matching documented set | tree carries exactly `0158z`, `0181z`, `0204z`; `documentedLegacyZMigrations` in migrate.ts at merge bytes lists exactly those three names | **EXACT byte-for-byte** |

Additional structural verification beyond the witness claims: merge commit parents are `f1ee133` (main) + `758f74d0` (PR validated head as second parent) — a true merge commit with correct parentage, not a squash or fast-forward masquerading as one. The byte-provenance chain is therefore exactly what the doctrine requires: merge tree ≡ validated head ≡ certified integration lineage, zero content drift introduced by the merge operation.

Evidence grade: these five hinges plus parentage are machine-facts reproducible by any lane in seconds. The strongest form of the witness's claims — and they all hold.

## (b) Environment-deviation classification — CONFIRMED as correctly classified, with honest evidence grading

The 5-file timeout pattern: vitest parallel run, 5 legal-lifecycle files timing out at exactly 20s under concurrent load, serial re-run 22/22 PASS. Assessment:

1. **The classification logic is sound**: a test that passes serially and fails only under concurrency with a uniform exactly-at-timeout failure is the signature of resource contention, not semantic drift. Semantic drift produces assertion failures, not clean timeout boundaries. The uniform 20s ceiling across all 5 files is machine-timeout shape, not product-behavior shape.
2. **Consistency with known debt**: the witness correctly ties this to the registered test-isolation debt (migration-fixture tests applying the 244-chain per fixture are inherently load-sensitive — a fact now machine-verified plausible by the 244-file census above).
3. **Honest evidence grade — disclosed, not hidden**: the serial re-run is operator-local evidence; I have not independently replicated it. What I verify is the classification *logic* and its consistency with machine-checkable facts. The deviation disclosure itself — timeouts named, re-run named, isolation-debt linkage named — is exactly the disclosure shape the doctrine requires; nothing is laundered into a silent pass. The claim "effective suite verdict: full pass" is appropriately hedged by the disclosure sitting in the same document.
4. **One sharpening observation, non-blocking**: "effective suite verdict: full pass" would be more precisely stated as "full pass modulo load-sensitive timeout class, disclosed." The substance is identical; the phrasing precision is the wave's own compression doctrine. Not a defect — the deviation is disclosed prominently — noted for verdict-artifact composition.

## (c) CI first witness — partial verification, honestly scoped

evidence-scan SUCCESS claim is consistent with ci-doctor canon on the scanner repair (item-1 closed green). The validate run was in-progress at witness-writing time; I have no CI API access from this environment and **cannot independently witness CI state**. This element must be closed by lanes with CI visibility (ci-doctor/atlas) — honestly declared as outside my verification reach rather than rubber-stamped. The gate verdict artifact should carry the CI validate conclusion from a lane that machine-witnessed it.

## Verdict: **PASS** — conditional-composition note

PASS on scope (a) machine-exact (5/5 hinges + parentage structure) and scope (b) classification-confirmed with evidence honestly graded. Scope (c) declared out-of-reach — the second PASS reviewer or the verdict artifact must carry CI validate completion from a CI-visible lane. The gate's core claim — merge operation introduced zero content drift — is machine-proven, not argued. Main's byte-identity to the certified integration lineage is a fact.

**Anti-inflation scoping**: this PASS covers merge-operation integrity per the gate's own doctrine. It says nothing about product content beyond what the certified lineage already carried — exactly the gate's self-scoping ("verifies merge-operation integrity, not re-certification of content").
