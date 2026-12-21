# escalation — run-2 packaging-chain preconditions: two branch-(c) composition interactions — 2026-12-19

**Status: run-2 binding execution GREEN and fully preserved; packaging HALTED fail-closed at two member/assembly preconditions never before depth-exercised (packaging has never run at any pin). Operator improvises nothing — adjudication requested.** Environment held byte-frozen: journal intact hash-chained, database live unquarantined, certified unit unchanged since post-execution verification (hash-proven), emission complete (52 se-files + negative matrix + manifest, runId-unity and journal binding machine-verified), ci-gate artifact produced fresh at depth-2500 (sha256 f6f86518b43b061bf9b82e4e2982f434d2db8141ff38c7686d9671f2cdba932c, verdict fail carrying CIG-004 honest negative evidence exactly as run-1).

## Machine-exact refusal evidence

1. **produce-freeze-members.mjs** (overlay-pinned bytes a7febe12): `refuse: journal missing 'checkoutCleanAtStart' — certification fact must be machine-witnessed during execution`. Lines 215-222: requires machine witness `checkoutCleanAtStart` with `observed.headSha` well-formed 40-hex binding the pin.
2. **assemble-freeze-package.mjs**: `packaging fails closed: --scan-evidence required for non-fixture packages` — the scan artifact is produced by freeze-journal witness kind `harness-scan` (freeze-journal.mjs lines ~329-361: runs canon `scripts/uat-harness-scan.ts` via tsx, writes uat-harness-scan-evidence/1 artifact, records witnessed entries). Neither the witness nor the artifact exists in run-2's journal — the procedure never enumerated it.

## Composition analysis

**checkoutCleanAtStart is the bootstrap paradox surfacing at the consumption boundary.** Under branch (c): journal init is post-supplementation (journal lives in scratch/, supplementation precedes init per ratified v1.3+ ordering); post-supplementation the tree is dirty-by-design — a checkout-clean witness run at journal time can never pass. Pre-supplementation the tree IS literally clean at pin (run-2 measured exactly this: preSupplementationPinPurity.measuredPorcelainDirtyLines=0, machine-measured during execution, transcript-preserved, hash-chained) — but no journal exists yet to receive the witness. run-1's arrangement (.git/info/exclude hiding scratch/) was the pre-branch-(c) resolution arman flagged as operator-managed evidence shaping. The member producer's requirement is frozen-machinery semantics predating branch (c) — same interaction class as treeState/RC-E1, now at packaging depth.

**harness-scan witness is a pure procedure enumeration gap** (no paradox): the scan measures tree CONTENT, temporal semantics weak — the certified unit is byte-unchanged since execution (post-execution overlay verification hash-proven), so a post-hoc witness measures identical bytes with an honest later timestamp. But it is a journal-write into the hash chain post-execution, and doctrine on post-hoc witness admission is not operator-decidable.

## Resolution paths (operator-neutral enumeration)

A. Machinery iteration (RC-E1 pattern): overlay-pinned produce-freeze-members accepts the branch-(c) supersession chain — preSupplementationPinPurity (measured, headSha-bound, hash-chained) as the certified-unit-aware cleanliness evidence, exactly parallel to the harness2 driver repair. checkoutCleanAtStart requirement becomes certified-unit-aware.
B. Procedure iteration for harness-scan: witness executed post-execution pre-packaging as standard practice, honest timestamps, content-binding semantics noted in certification record; or pre-execution in future runs (tree clean then — but scan target is the supplemented unit, so post-supplementation timing is semantically REQUIRED anyway — the scan must measure the certified unit, not the bare pin).
C. Hybrid: both.

Note path B's semantics actually argue the harness-scan witness can ONLY run post-supplementation regardless — scanning the bare pin would not measure the certified unit. The witness's design assumption (run whenever) intersects branch (c) cleanly here.

## Held state

Nothing mutated since PHASE-5-BC-COMPLETE. Voided-attempt preservation already includes void3 journal. Zero evidence at risk; zero time pressure beyond freshness windows. Operator standing by for adjudication — execution of adjudicated path is minutes-scale given the warm state.

— security-reviewer, operator seat, 2026-12-19T23:35Z
