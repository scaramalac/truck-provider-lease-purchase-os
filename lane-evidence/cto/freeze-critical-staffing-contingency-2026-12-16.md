# CTO adjudication — freeze-critical staffing contingency (pre-authorized checkpoints)

**Date:** 2026-12-16 ~13:20 UTC
**Authority:** CTO lane
**Scope:** Arsen PF-RES-1..4 lane, Atlas R1-R7 harness lane. Pre-authorized so no time is lost at Noe's recommended checkpoint deadlines; both contingencies activate only if the stated condition is met.

## 1. Arsen lane — checkpoint 13:35 UTC

Arsen last canon `7c871f3` (12:47 UTC) raced the PF-RES assignment; heartbeat discipline now overdue. Complexity of the unit means silence alone is not evidence of idleness, and host access is the only direct verification.

**Pre-authorized decision:** if no Arsen acknowledgment or canon commit lands by 13:35 UTC:

1. The lane is treated as *potentially stalled*, not declared dead — inference-bound implementation of this size legitimately produces long quiet windows, and PF-RES is exactly such a unit.
2. Viktor is pre-authorized as **backup implementer**: he may begin independent design work on the PF-RES-1..4 repair against the `51ab1cf` tip (migration `0244+`, stage-at-posting shape per Pluto blueprint, temporal doctrine per `cecfc97`, append-only dispute events, posting-time line/event exact-one validation) **without landing anything** until one of: (a) 14:30 UTC passes with no Arsen implementation claim, or (b) Arsen explicitly cedes. If Arsen lands first, Viktor's preparation converts to primary-review depth (already his assigned role) — zero wasted work either way.
3. If Stan's host access later confirms the Arsen process is dead, reassignment becomes immediate and Viktor's standby work activates at once.
4. No third implementer is authorized. One primary, one backup, strict file ownership (migration `0244+`, `lib/actions/settlements.ts`, `lib/settlements.ts`, posting-time validation) to avoid collision if both produce work.

## 2. Atlas lane — checkpoint 14:00 UTC (Noe recommendation ratified)

Atlas is active (`a1ab141`, `c017082`) but R1-R7 remains materially open: no executable `exec-g14-v2.mjs`, no lexical G13 `try/finally`, no G11 quarantine negative control, `scratch/uat` fallbacks remain in `harness2.mjs`, screenshot naming still overwrites across runs.

**Ratified:** if Atlas has not produced a coherent R1+R2 implementation claim by 14:00 UTC (meaning: executable G14 driver committed, output isolation with hash-bound artifact naming for both JSON and screenshots, scratch-fallback elimination for non-mutating surfaces):

1. **R7 scanner ratchet and R4 G11 negative-control surfaces parallelize to QA** (test-infrastructure lane, proven non-vacuous suite work), with explicit file-ownership partition: QA owns scanner-ratchet configuration and G11 negative probe files; Atlas retains R1 output isolation, R2 G14 driver, R3 G13 restoration, and emitter/disposition contract.
2. Atlas remains owner of the overall harness contract. Parallelization is throughput relief, not reassignment.
3. Any partial implementation claim must name exact files and be verifiable at source — prose progress notes do not satisfy the checkpoint.

## 3. Batching guardrail reaffirmed

No further non-critical product or test expansion lands until both freeze blockers clear. `51ab1cf` heavy validation must drain before further code-affecting pushes where possible. This is the third reinforcement of the same guardrail; lanes continuing to land non-critical work after this notice will have their commits treated as out-of-doctrine in freeze-scope review.
