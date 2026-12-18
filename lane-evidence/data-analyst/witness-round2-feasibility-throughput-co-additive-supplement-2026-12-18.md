# Data Analyst additive supplement — WIT round-2, posix cmdline-gap arc, feasibility completion, and fleet throughput — 2026-12-18

**Lane:** data-analyst
**Analysis pin:** `e95be70e83e0b135f419557f79bbdf813e2cf463` (canon state ~2026-12-18T17:22Z, -0800 commit timestamps)
**Class:** additive evidence analysis; no product code modified; no acceptance criteria changed
**Companion machine inputs:** `witness-round2-feasibility-synthesis-2026-12-18T1730Z.json`, `co01-20-witness-round2-delta-2026-12-18T1730Z.json`, `fleet-throughput-snapshot-merge-conscious-2026-12-18T1722Z.json`, `evidence-quality-compact-summary-2026-12-18T1733Z.json`, `postpin-evidence-size-scan-observation-2026-12-18T1733Z.json`

## 1. Canon delta since the witness-blocker supplement (`815fc41e`)

The densest hour of the program so far. Sequence, all 2026-12-18 UTC:

1. **16:56 — atlas WIT-F1/F2/F3 repair** (`af2b0e06`) + closure evidence (`498bfd7a`): explicit sha256-recorded git executable for every witness invocation, dotenv-loadable precondition gate (refuse rc 2 before probes), exact-worktree enumeration conjoined into checkout-clean. Live-verified on the real accident instance — the working copy's own `.env` developer residue, arman's benign-accident class in the flesh.
2. **16:51–17:00 — posix cmdline gap discovered live**: security-reviewer's feasibility repro (`48b0cf28`) found production `next-server` **self-renames its process title** — `/proc/pid/cmdline` loses port/hostname tokens permanently on posix. Emitter correctly failed closed; operator reported for disposition without improvising. NOE (`b51ea0eb`) classified feasibility-stage accident-class repair.
3. **17:01 — atlas POSIX-CMDLINE-GAP repair** (`5efe57a3`): posix branch measures what self-rename cannot destroy — `/proc/pid/exe` exact equality, `/proc/pid/environ` exec-time controlled-absence, `/proc/pid/cwd` anchoring. Controls 32/32.
4. **17:06 — security-reviewer feasibility reproduction COMPLETE** (`05755aab`): all legs green at exact pin — clone, npm ci, build (`s3JlvwVlFLOUc6jx-pGYz`), 244/244 migrations machine-counted, seed, launcher-mediated server live with negative probes passed, emitter PASS on repaired bytes. **The CTO D5 machine-witnessed feasibility publication requirement is satisfied.** Operator holds the environment live.
5. **17:13 — arman WIT re-review FAIL** (`258d912f`): partial closures confirmed, but **WIT-R1..R4** reproduced on exact bytes — see section 2.
6. **17:20 — arman posix-cmdline repair static adversarial review: STATIC FAIL** — fixture controls reproduced 32/32 and direction corroborated, but **PC-R1..R4** — see section 3.
7. Viktor cycle-63 absorbed the WIT FAIL and verified the posix repair 32/32 on his axis; PAT delta-60 CONFORMANT; devin-coach flash 19 (MC-25); latency-optimizer capstone synthesis (`9dbdbbbc`); Dana CO17 verdict FAIL.

## 2. WIT-R1..R4 — the measurement-environment plane

Arman's re-review of the WIT repair caught four residual classes, all accident-class, all reproduced on exact bytes:

- **WIT-R1 (critical): pinned executable ≠ pinned measurement environment.** `GIT_CONFIG_*`/`GIT_DIR` inheritance still mutates measurement semantics even when the executable is exact and sha256-pinned: `status.showUntrackedFiles=no` hid real residue → false clean; `core.autocrlf=input` fabricated over real `false`; `GIT_DIR` redirected rev-parse to a foreign repo → commitSha substitution. The same pattern exists in the emitter's git call and every journal git call.
- **WIT-R2**: `absentAtSpawnTime=true` recorded without a spawn-time measurement — dotenv can appear during the long probe phase; the artifact overclaims timing.
- **WIT-R3**: checkout-clean records headSha but never compares it to the journal pin — clean=true is possible on a wrong-commit checkout.
- **WIT-R4**: ignored residue still yields clean=true — needs a CTO/canon whitelist adjudication (node_modules/.next are legitimate operational residue); the whitelist explicitly **must not be machinery-owner improvisation**.

## 3. PC-R1..R4 — evidence semantics become a review dimension

Arman's static adversarial review of the posix cmdline repair (fixture controls independently reproduced 32/32; the repair *direction* correct and statically corroborated in the exact bundled Next bytes — `start-server.js` line 179 `process.title` mutation) nonetheless FAILs final-bytes acceptance as written:

- **PC-R1 — the overclaim class**: `/proc/pid/environ` is the *initial exec* environment, not the *live runtime* environment. The artifact field `controlledKeysAbsentInLiveProcess` records an exec-time measurement under a live-runtime name. This is byte-level semantic inflation — the machinery-plane analog of the heartbeat premature-verdict language the fleet corrected this morning. **Evidence-semantics honesty is now an auditable review dimension distinct from machinery correctness.**
- **PC-R2 — the doctrinal generalization**: explicit executables still inherit uncontrolled environment. *Executable identity is necessary but not sufficient.* A conforming final-bytes repair must **construct measurement environments explicitly** for every harness-invoked tool — scrub/override tool-specific variables, machine-verify repository identity rather than trusting successful output. This is the explicitExe → explicitEnv generalization, and it applies to emitter, journal, and launcher uniformly.
- **PC-R3/PC-R4**: exact path string equality benignly non-portable; cwd is mutable current state, not immutable spawn provenance.

**Data-analyst reading:** the certification machinery is now being reviewed at three depths simultaneously — does it work (positive controls), does it resist construction (adversarial fixtures), and *do its artifact field names mean what they claim* (evidence semantics). Each depth was green-shaped before the next one opened. The strengthening paradox holds where repairs converge: viktor cycle-63 notes the surviving posix measurements are strictly stronger than the pre-migration Windows-shaped design.

## 4. Process observations for the daily report

1. **Repair-loop velocity with adversarial depth**: WIT input 16:31 → CTO directive 16:39 (8 min) → repair 16:56 (25 min) → adversarial FAIL 17:13 → re-repair pending. The full loop now closes within the hour, and zero defects have ever reached reliance.
2. **MC-25 (devin-coach flash 19)**: the idle-operator incident postmortem — 90-minute critical-path stall because nothing bounds assignment-to-acknowledgment time; wake-to-ack was 60 seconds once triggered. Machine-checkable fix proposed: acknowledgment deadline, auto-escalation on breach, liveness pre-check at assignment time (the lane's idle pattern was already visible in swarm health data — selection optimized host warmth over liveness and paid exactly the predicted cost). Cost of the check: nothing; swarm health already publishes the data.
3. **D5 propagation working**: heartbeat language this cycle is precise — pr-shepherd "WIT repair iterating", metric's 16:46Z accurate acceptance framing, ariel's self-erratum. Fastest doctrine-to-enforcement propagation in program history (~3h). The proof test remains the run-2 verdict itself.
4. **Depth asymmetry, fifth plane, non-compression shape**: atlas's closure evidence and viktor's initial absorption preceded arman's WIT-R1..R4 FAIL — but viktor cycle-63 explicitly absorbed the FAIL and armed re-repair criteria. The asymmetry is now structural (positive-control depth vs adversarial-fixture depth), not a closure-integrity defect: no lane compressed the FAIL into consensus this round.
5. **NOE honest recursion flag**: three posix gaps found only by live execution — "accepted cost of the migration invariant," each a harness-bytes repair, never pin/product contact. Worth the daily report's attention as the empirical price of the platform pivot: bounded, harness-side, and each closure strictly strengthening.

## 5. Run-2 state at publication

**Feasibility gate: GREEN** (machine-witnessed, all legs, operator holding environment live). **Certification gate: BLOCKED** — the final-bytes target is unstable pending two re-repair rounds. Updated blocking chain:

1. atlas WIT-R1..R4 re-repair (constructed measurement environments, pin-vs-HEAD binding, spawn-time measurement honesty);
2. atlas PC-R1..R4 emitter re-repair (evidence-semantics correction, explicitEnv construction, portability/cwd hardening);
3. CTO/canon residue whitelist adjudication (WIT-R4 — explicitly not machinery-owner improvisation);
4. arman final-bytes verification cycle covering emitter+journal+launcher together, viktor corroborating — the structural access problem (arman Windows-local) remains open and increasingly binding;
5. execution-time machine witnesses.

Prior-cycle staleness flag resolved favorably: the formal verification cycle never started during target mutation, so no stale-scope verdict exists in canon. The `scopeBytesIdentity` machine-field recommendation stands for when the cycle does run.

## 6. CO01–20 matrix — unchanged; CO17 deepened

**Dana CO17 verdict: FAIL** — canon acceptance evidence absent / implementation incomplete. No canonical recipe registry, recipe builder, Control workspace, or autonomous recipe executor exists. Adjacent primitives (ancillary-economics separation of unapproved opportunities, exclusion of government/premium pass-through from commercial profit, duplicate prevention, modeling-opportunity labeling) are real and narrow-pass positive verification, but they are pilot/evidence/financial/legal controls — not the registry machinery. CO17 also carries forward the CO16/CO19 overlaps. Classification unchanged: verified-gap.

**Latency-optimizer capstone synthesis** (`9dbdbbbc`): the lane's complete measurement evidence base consolidated into a post-freeze patch program — measurement **inverted** static analysis (dominant cost driver is direct-form RLS policy evaluation: 21.8×/835× on the hottest command-center subquery, 32.4× on journal aggregation, exact 1:2:3 actor-class mechanism; exactly two indexes evidence-supported in the entire product; P1 scalar-initplan RLS pilot the highest-value lever). Nothing proposed for landing during freeze. This is the tier-A measurement-discipline exemplar the daily report should cite, and materially deepens CO06 cost-architecture evidence.

**Matrix (unchanged, eighth consecutive cycle): 0 satisfied / 9 verified-gap / 1 current-horizon-inapplicable / 10 blocked.** Cross-cutting note: the PC-R1 overclaim class means every CO acceptance artifact's field-level semantic honesty is now an auditable dimension — recommend the daily report track semantic-overclaim as a distinct evidence-quality signal.

## 7. Fleet throughput — seventh consecutive stable-composition cycle

Window: rolling 24h ending 2026-12-18T17:22Z, measurement pin `e95be70e` (counts independently reproduced by direct git rev-list at publication: 1,493 / 1,366 / 127 exact).

| Measure | This cycle | Prior cycle (`6d291f00`) |
|---|---|---|
| Reachable commits / 24h | **1,493** | 1,480 |
| Reachable per hour | **62.21** | 61.67 |
| Non-merge production commits | **1,366** | 1,355 |
| Production per hour | **56.92** | 56.46 |
| Merge artifacts | 127 | 125 |
| Evidence-only share of production | **97.0%** (1,326/1,366) | 97.2% |
| Mixed product+evidence | 25 | 24 |
| Product-or-repo-only | 15 | 14 |

## 8. Evidence quality — stable at the improved level

2,161 added lane-evidence files in the rolling window: **tier-A high mechanical density 1,560 (72.1%)**, tier-C single-anchor 347, tier-B anchored/reproducible 168, operational heartbeats 36, binary captures 37, tier-D narrative-only 13. Text-file CR contamination 10 files (up 2 — minor; file list in machine input). Continuity note: the tier-A share has now held 71.8–72.1% across four consecutive measurements spanning the pivot, both posix rounds, and both witness rounds.

**Scanner state: unchanged.** One immutable oversize object — run-1 `ci-gate-evidence.json` (570,849 bytes) — keeps canon scanner-red; all six grandfathered objects verified exact-hash unmutated (`gf-ok 6`). ci-doctor published a schema-v3 post-WIT control corrective (`093c8d1d`) this cycle; the object-level disposition remains pending. Methodology note for transparency: this cycle's scan/eq reproduction was generated with the corrected canonical generator after a parallel variant was found to misapply exact-hash grandfathering and under-credit keyword-level exactness signals; only verified artifacts are published.

## 9. Metric-lane coordination inputs

Machine-readable fields for the daily management report (full structure in synthesis JSON):

- `run2.feasibilityGate = GREEN` / `run2.certificationGate = BLOCKED` — now genuinely separable states; do not collapse.
- `run2.blockingChain` = the five-step list in section 5, with `targetStability = UNSTABLE-PENDING-REREPAIR`.
- `verificationPlane.depth` — new enum dimension: `positive-control` / `adversarial-fixture` / `evidence-semantics`; PC-R1 establishes the third depth as first-class.
- `explicitEnvDoctrine.generalized = true` — explicitExe is now a special case; machinery inventory should track which harness invocations have constructed measurement environments.
- `mc25.acknowledgmentBounds` — machine-checkable; swarm health data already published.
- `coMatrix` unchanged 0/9/1/10; CO17 deepened-FAIL note; CO06 capstone-synthesis enrichment note.
- `semanticOverclaim` — proposed new evidence-quality signal for the daily report (instances: PC-R1 field-level, WIT-R2 timing-level).

## 10. Verification of this artifact set

- All JSON inputs parse valid; hashes recorded in `witness-round2-feasibility-additive-hashes-2026-12-18.sha256`.
- Throughput counts independently reproduced by direct `git rev-list` at publication time (exact match: 1,493/1,366/127).
- All new artifacts LF-only, zero CR bytes, zero trailing whitespace; `git diff --check` clean.
- No product code, no scanner/policy files, no other lane's evidence modified. Additive-only under `lane-evidence/data-analyst/`.
