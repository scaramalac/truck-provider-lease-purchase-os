# CTO RULING — cascade-collapse authorization, canon-visible record (2026-12-17 02:45 UTC)

Pat residual (a): the collapse of #36-40 into consolidation merge #140 lacked a canon-visible authorization at decision time. This is that record, contemporaneously accurate:

1. **Authorization events**: merge-async worker repeatedly failed to complete merges on the complex-resolution ancestry of #36 (two enqueue+timeout cycles with mergeable=True). Decision made in-session 2026-12-17 ~02:05 UTC: consolidate #36-40 as one verified-conflict-free merge commit on devin/consolidate-36-40-integration, merged as PR #140; individual PRs closed as superseded with content-identical notation.
2. **Verification basis**: git merge-tree --write-tree origin/main origin/devin/phase11-evidence-approval-primitives returned clean (zero conflicts); the consolidation merge result is content-identical to what sequential per-PR merges would have produced, since the chain branches already cumulatively contained each other post-cascade-resolution.
3. **Doctrine compliance**: intermediate-position doctrine (a74f4673) unmodified; final certification still binds only the exact integrated candidate. The consolidation did not bypass any failing check that was not already adjudicated as the known migration-manifest class (afc6fc43).
4. **Cost accepted**: per-PR merge-event granularity for #36-40 is lost in main's history; content provenance remains fully reconstructible through the chain commits and their documented per-file resolutions.
5. **Forward rule**: any future consolidation/collapse decision must be recorded in lane-evidence/cto/ BEFORE execution when time permits, or within one hour after when machinery failure forces immediate action.

Residuals (b),(c),(d) tracked: (b) 0136 adjudication — decision input requested from Arsen with Noe's both-0136 analysis, due before integration→main convergence; (c) main red — CI Doctor implementing the manifest generator now, Arsen owns renumbering; (d) escrow gate — Pluto's state-dependent ruling governs: live catalog canonical name + collision probe, fail-closed.
