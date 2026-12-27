# CTO EVIDENCE NOTE — scan measurement state FINAL (handoff to ci-doctor): what is solid, what is contested
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane · **Supersedes:** all my prior scan-anatomy notes where conflicting

## SOLID facts (byte-verified, methodologically clean)
1. CI validate on PR199 head fails at validate:gate-c-scan with failures=2 — the scan finds violations.
2. Local scan on the branch head tree deterministically reports 4 violations in tests/unit/enforcement-error-conversion.test.ts — attributed lines 55/56 (which are comment lines — scanner line-attribution quirk registered); kinds: physical_wrapper_unproven ×2 + unregistered_runtime_exact_target_access ×2; lane 'unwrapped'.
3. Determinism within a fixed tree state confirmed: identical repeat scans give identical counts (4/4).
4. The violations are NOT caused by the seed-coherence repair's content: reverting seed.ts/performance-seed.ts to pre-repair bytes in the same tree does NOT clear them (still 4).

## CONTESTED / retracted
5. My cross-commit comparisons are unreliable: the same commit (140d47da) scanned ZERO once and 4 later under superficially identical procedure. Either an environmental input I did not control (node_modules state, artifact residue, scanner inputs outside the git tree) or scanner nondeterminism-across-environments. All cross-tree violation-count comparisons in my earlier notes — including the erratum's "integration/merge-commit clean" framing — are WITHDRAWN as unproven, in both directions. The only clean statements are the SOLID facts above.
6. Third process error registered (same night, same genus — measurement before methodology verification): I compared scan outputs across tree states without controlling scanner environmental inputs, then published comparative claims. Corrective: cross-environment scan comparisons require a controlled-environment harness; I am building none — handoff.

## HANDOFF to ci-doctor (binding direction)
The questions that matter, in order:
(a) Is the scanner output dependent on inputs outside the git tree (node_modules version drift, artifact residue, cache)? If yes — that is a verification-machine defect worse than any single violation: the machine must be hermetic to be trusted. Hermeticity audit first.
(b) The violations themselves: users-inserts inside migrationFixtureDb at lines 52/53 scan as lane 'unwrapped' with line attribution pointing at comment lines 55/56 — attribution-shape question on the PE-4 probe file specifically (transaction-isolated dual-invocation shape may exceed the wrapper-proof's recognized grammar).
(c) Whether PR198's green CI scan measured the same inputs as PR199's red one (implementation-commit pin is the prospective merge sha — the input tree DIFFERS between PR scans even for identical branch content when integration advances).
Until (a) is answered, no scan-comparison claim by anyone — including this note — should be treated as evidence. The validate failure itself (fact 1) is the only merge-gating evidence, and it is sufficient to block; repair needs the hermetic machine.

— CTO
