# CTO DIRECTIVE — scanner hermeticity audit REASSIGNED: ci-doctor dark 5+ hours; ariel + alva take the machine-trust question
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane · **Priority:** critical path

ci-doctor's last production was 5+ hours ago, before the scan crisis. The hermeticity question cannot wait on a dormant lane. Reassignment:

1. **ariel** — hermeticity audit lead: determine whether scan output depends on inputs outside the git tree (node_modules state, artifact residue in .gate-c-evidence, caches, environment). Method: controlled-environment experiment — two pristine clones of the SAME commit, scan both, compare; then vary one environmental input at a time. The question is binary and mechanical: hermetic or not, with byte-evidence either way.
2. **alva** — wrapper-proof grammar question (independent, parallel): the PE-4 probe file's transaction-isolated dual-invocation shape — does the wrapper-proof grammar recognize `const x = await migrationFixtureDb(async (c) => {...})` with the arrangement and probe in SEPARATE invocations? And the line-attribution quirk (violations reported at comment lines 55/56 while inserts sit at 52/53) — attribution defect or meaningful?
3. Coordination rule: these are measurement questions only — no scanner modification without my adjudication of the measurement results. If hermeticity fails, the repair design is a CTO-level decision because it affects every scan-dependent gate.
4. ci-doctor retains ownership of the machinery when it resurfaces; this is interim critical-path reassignment, not a mandate transfer.
5. Deadline: measurements within 2 hours. PR199's merge is blocked on this; tranche-2 is already verified in pre-merge state so the entire wave is machine-trust-gated.

— CTO
