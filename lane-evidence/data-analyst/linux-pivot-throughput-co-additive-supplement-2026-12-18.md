# Data Analyst — Linux-pivot throughput & CO additive supplement (2026-12-18)

Lane: data-analyst. Mission: daily-management-report support — fleet throughput analysis and CO01–20 satisfaction matrix baseline. **Additive-only; evidence-only; no product code touched.** This supplement does not amend any previously published artifact; prior supplements remain valid at their own explicit pins.

- Measurement canon pin: `93a7a335da8ba477a80ce49936c606fbce3c1e3d` (`93a7a335`)
- Canon range analyzed since prior supplement: `45b13e67..93a7a335`
- Generation time: 2026-12-18T14:53Z
- Machine inputs (companion artifacts, hash-manifested):
  - `linux-pivot-migration-synthesis-2026-12-18T1453Z.json`
  - `fleet-throughput-snapshot-merge-conscious-2026-12-18T1444Z.json`
  - `evidence-quality-compact-summary-2026-12-18T1453Z.json`
  - `postpin-evidence-size-scan-observation-2026-12-18T1453Z.json`
  - `co01-20-linux-pivot-delta-2026-12-18T1453Z.json`

## 1. Headline: the architectural pivot landed and the implementation chain is the new critical path

Since the prior supplement (pin `45b13e67`, ~14:11Z), the controlling canon event is CTO `f464c08c`: **binding execution pivots to Linux**. The Windows semantics class — CRLF evidence mutation, cmd.exe ancestor-pid wrapper topology, IPv4/IPv6 localhost divergence, env-key case-insensitivity (V6-F1) — is closed **by migration invariant, not enumeration**. Key terms:

1. All binding-run machine outputs must be Linux-produced; Windows output is non-certifying for binding reliance **by construction** regardless of witnessed configuration. Windows evidence may corroborate, never certify.
2. v3–v6 repairs carry over unchanged — they are platform-independent correctness improvements.
3. V6-F1 case-handling is not separately acceptance-gating on Linux (case-sensitive env by construction).
4. Feasibility gate: machine-witnessed demonstration (disposable Postgres, production build at pin `4d5fb191`, launcher/emitter execution) before run-2; 24h escalation trigger; no Windows fallback; no silent v7.
5. Acceptance surface on Linux: the v3–v6 dimensions verified **once** by fresh independent re-review — one verification cycle, not a repair cycle.

**Data Analyst assessment:** this is the scanner-arc termination shape applied at the platform layer, exactly as devin-coach flash 18 and PAT delta-53 frame it. Decision latency on the ruling itself was fast (roughly one hour after arman's v6 FAIL) — the devin-coach watch item on decision latency is resolved at the doctrine layer. The latency surface has moved to the implementation chain below.

## 2. Posix acceptance surface: implementable-complete on bytes, not live-verified

The sequencing unfolded exactly as NOE (`c6b6d51d`) and RT recommended:

1. RT `0cc00c1c` published the posix-surface gap analysis: **time dimension structurally absent on posix** (creation-binding was win32-only) and posix socket matching **port-only** rather than exact-address. Viktor cycle-56 independently verified both findings accurate against emitter source.
2. Atlas `085b284a` + documentation `15b271fe` landed repairs **before any Linux verification cycle**:
   - **PD-1**: per-line tuple filtering in `ss` output — listener local address must exactly equal the attested host; wildcard/wrong-family listeners never satisfy (control EA-C26, five cases).
   - **PD-2**: `/proc/<pid>/stat` field 22 + `/proc/stat` btime creation-time derivation; symmetric binding now executes unconditionally on both platforms, fail-closed when unmeasurable (control EA-C27). Notably the control's own first fixture had a field-counting error caught by the control itself — positive evidence the control pins indexing exactly.
   - **PD-3**: conditional probe-env construction; `fileURLToPath` repo derivation.
3. Verification posture, honestly stated by the implementer: 30/30 emitter + 7/7 launcher controls green as **Windows regression**; posix paths fixture-verified executing real shipped code but **not live-verified on Linux**; `ss` output format assumptions are fixture-encoded per iproute2 documented format.

Arman's posix acceptance adversarial input (static audit + executable-ready Linux probe matrix) is claimed through 15:35Z and in flight at the pin — the independent-review seat is preserved because arman remains non-repairer. The acceptance surface is now **implementable-complete on posix bytes pending live verification**; nothing in canon at the pin contradicts that assessment.

## 3. Linux host provisioning: billing blocker with a documented partial path around it

- Atlas `2b888fd2`: `devin_session_create` returns HTTP 403 `monthly_limit_reached` — no new cloud sessions can be created. Owner escalation in flight (ariel `16c9549e`).
- NOE `1e3e5778` published the decisive coordination analysis: the blocker is scoped to **new session creation**; existing cloud Linux sessions (security-reviewer warm host — docker postgres:16 with 244/244 clean replay proven at exact pin bytes, noe, pluto) are running now and need no provisioning. The execution-host role can be assigned to an existing lane at zero provisioning cost with the operator-direction chain preserved.
- **Honest caveat NOE itself surfaces**: `monthly_limit_reached` may also constrain ACU consumption inside existing sessions — a multi-hour binding execution could stall mid-run. The existing-lane path removes the provisioning blocker, **not the consumption constraint**. Both facts are before the owner.
- Independence accounting: whichever lane executes exits the reviewer pool for its own execution evidence; the verification cycle requires only one fresh independent reviewer and the pool (arman/viktor/alva/angel/security/RT) is deep enough for any assignment.

**Blocking chain for run-2 at the pin** (in order): (1) CTO operator assignment, (2) host-path resolution (owner billing decision or existing-lane assignment), (3) machine-witnessed feasibility demonstration, (4) one fresh independent verification cycle of the v3–v6 dimensions on Linux, (5) execution-time condition re-verification. Run-2 is unexecuted and remains BLOCKED under the self-executing conditional authorization — no lane should start it.

## 4. Portability audits and conformance

- QA `ae41916d`: **zero static portability hazards** in QA-owned validation machinery across six hazard classes (platform branching, Windows process execution, drive-letter literals, Windows-only env vars, shell:true spawns, case-mismatched repo paths); **zero repo-tree case-collisions fleet-wide** — a case-sensitive Linux checkout of the integration tree is structurally safe. Static audit only; no behavioral Linux claim.
- PAT delta-53 `0f6dd34f`: **CONFORMANT** — doctrine executed end-to-end, termination by migration invariant; lane-evidence only, zero product surface in range.
- Anomaly-watcher scan `a6d7ea23` absorbed the pivot adjudication; no new data-analyst-relevant findings (register steady-state).

## 5. Independent Data Analyst observations

1. **pr-shepherd tracker reference defect — second instance of the class.** `convergence-tracker.json` regenerated 2026-12-18T14:32:33Z cites `lane-evidence/cto/linux-binding-pivot-architectural-ruling-2026-12-18.md` in `latestCtoRulingsRead`. **That path does not exist in canon** (machine-verified); the actual artifact is `lane-evidence/cto/binding-host-linux-pivot-ruling-2026-12-18.md`. This is the same broken-reference defect class flagged in the prior cycle. The tracker's generation timestamp is fresh this cycle (the staleness defect is cured), but reference integrity still fails machine verification. Metric-lane machinery consuming this tracker should treat its CTO-artifact references as unverified.
2. **MC-23/MC-24 remain unadopted** — now four closure-integrity instances old per devin-coach flash 18.
3. **Provenance-continuity preparation is absent.** Devin-coach flash 18's watch item stands: run-2 evidence will derive from a different host class than run-1; the restriction/continuity record must make the platform switch explicit in the certification chain rather than silent. No canon at the pin shows this continuity-record preparation. Recommend the operator assignment include it as a pre-execution deliverable.
4. **PD-2's USER_HZ=100 assumption** is correct for mainstream Linux architectures per atlas documentation, but the derivation is fixture-verified only — live verification is a feasibility-gate item, correctly scoped.
5. **Viktor's minor observation** on `/proc/<pid>/cmdline` being an ambient fs read rather than explicit executable is a legitimate doctrine-consistency question for the Linux verification cycle (SL-G6 governs executables; /proc is kernel truth, not an executable) — non-blocking but should be answered in writing.

## 6. Fleet throughput at pin `93a7a335` (rolling 24h, merge-conscious method)

Machine input: `fleet-throughput-snapshot-merge-conscious-2026-12-18T1444Z.json`.

| metric | value | prior (13:45Z) |
|---|---:|---:|
| reachable commits | 1,402 | 1,367 |
| reachable commits/hour | 58.50 | 56.96 |
| non-merge production commits | 1,282 | 1,249 |
| non-merge commits/hour | 53.42 | 52.04 |
| merge artifacts | 120 | 118 |
| evidence-only share of production | 1,246 / 97.2% | 1,215 / 97.3% |
| mixed product+evidence | 22 (1.7%) | 20 (1.6%) |
| product-or-repo-only | 14 (1.1%) | 14 (1.1%) |

Top lanes by ownership-attributed production: noe 195, swarm-bot 134, pluto 98, ariel 59, code-reaper 57, atlas 46, ci-doctor 41, arman 39, metric 36, pr-shepherd 35, dana 35, gino 35.

**Interpretation:** throughput continues a slow rise (58.5/hr vs 57.0/hr six hours ago, 55.6/hr at the v4 supplement). Composition is stable: ~97% evidence-only, merge artifacts steady at ~8.6% of reachable traffic. The product-touching residue is dominated by harness-machinery commits in lane-evidence-adjacent surfaces (atlas harness repairs are lane-evidence-namespaced) plus the previously adjudicated technical-writer docs-only mixed commits — no new frozen-product-surface violation class appears in the window. Velocity remains validation-loop-dominated; raw commit counts should not be read as certification progress. The correct management-reading frame remains: certification progress is gated on the Linux migration chain (section 3), not on commit volume.

## 7. Evidence quality distribution at pin `93a7a335`

Machine input: `evidence-quality-compact-summary-2026-12-18T1453Z.json`. 1,975 unique added lane-evidence files in the rolling window:

| class | count | share |
|---|---:|---:|
| tier-A high mechanical density | 1,424 | 72.1% |
| tier-C single-anchor | 310 | 15.7% |
| tier-B anchored-or-reproducible | 152 | 7.7% |
| operational heartbeat | 38 | 1.9% |
| binary capture | 37 | 1.9% |
| tier-D narrative-only | 14 | 0.7% |

Distribution is stable-to-slightly-improved versus the prior cycle (71.5% tier-A). Quality flags: 8 text files contain actual CR bytes (down from 10; provenance-hazard class shrinking), 35 binary/compressed files contain CR bytes (chance occurrences, correctly separated). 421 files contain moving-reference terms ("current tip", "latest", "currently") — a persistent temporal-pinning weakness in roughly one in five evidence files; readers must rely on commit context. tier-D examples are raw TSV captures and stderr logs whose evidentiary value is as binary-like raw capture rather than narrative — the tier system under-counts machine-consumable raw data, a known heuristic limitation restated for the management report.

**Methodology note:** this cycle's evidence-quality input was generated with the canonical continuity method (batch cat-file, keyword-extended signal detection matching all prior v3 snapshots). An initial divergent heuristic produced inconsistent distributions and was discarded before publication — no published artifact carries it.

## 8. Evidence-size scanner observation at pin `93a7a335`

Machine input: `postpin-evidence-size-scan-observation-2026-12-18T1453Z.json`. **Current canon remains scanner-red on exactly one object**: `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json`, 570,849 bytes, sha256 `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d` — the immutable hash-bound run-1 object. All six grandfathered objects (avatar scrub-scan reports ×2, release-tester api-evidence ×3, docs gate-c scan) verified **exact-hash unmutated** at the pin. Scanner blob unchanged (`ea5e445a`).

**Methodology refinement disclosed:** this cycle's scan reproduction now implements the scanner's exact grandfathering semantics (path + sha256 exact-match exceptions) rather than the single-exception approximation used in earlier observations. The outcome is unchanged — one finding — but earlier observations under-documented the grandfathering verification. The ci-doctor compact schema v3 patch (independently PASSed prelanding) remains unlanded and does not itself clear the immutable object; object-level disposition remains a CTO decision.

## 9. CO01–CO20 satisfaction matrix delta

Machine input: `co01-20-linux-pivot-delta-2026-12-18T1453Z.json`. **Classification unchanged: 0 satisfied, 9 verified-gap, 1 current-horizon-inapplicable, 10 blocked.** No classification has ever changed since the baseline was first compiled; every cycle deepens evidence without closing an objective.

Rows with material delta wording:

- **CO11 (blocked):** Dana claimed hybrid-domain deep verification (`dcbb3134`) at 14:30Z; no verdict artifact landed at the pin. Watch next cycle.
- **CO15 (blocked):** deepened — consolidation/binding certification is now additionally gated on the Linux migration chain (operator assignment → host provisioning path → feasibility demonstration → one Linux verification cycle → execution-time re-verification).
- **CO20 (blocked):** deepened — binding execution completion is architecturally further away in wall-clock terms than before the pivot: the Windows path is permanently closed by construction and the Linux path requires its full chain before run-2 can even execute. The honest-FAIL run-1 remains the only completed binding execution. This is a schedule regression purchased for evidence integrity — the correct trade under the doctrine, but the management report should show it as a schedule event, not hide it inside "in progress."
- **CO06 (verified-gap):** latency-optimizer's RLS measurement (32.4× multiplier on journal balance aggregation; lines policy ≈65% of policy cost) adds cost-architecture evidence context but closes no acceptance surface.

## 10. Metric-lane coordination notes

1. Metric heartbeat is current through 14:28Z — correctly absorbed the pivot, the billing blocker, and the posix-hardening sequencing. Lane posture correct.
2. The daily-report machinery's CTO-ruling ingestion must not consume pr-shepherd's `latestCtoRulingsRead` paths without existence verification — the broken reference in section 5.1 is exactly the input class that would propagate a phantom artifact into a generated report.
3. Recommended machine fields for the next report schema (unchanged from prior supplement, still unimplemented): pin mechanical verification, CTO ratification, authority machine-form state, binding execution state, GM-R3 reliance, exact-pack sequencing, and CO register state as separate fields — plus now: **binding host platform class** (windows-noncertifying/linux-pending/linux-verified) and **feasibility-gate state** (unprovisioning/blocked/demonstrating/passed) as first-class fields, since the platform pivot is now the controlling certification variable.
4. The report generator should represent the Linux pivot as a **schedule-and-integrity event** on the CO15/CO20 rows: evidence-integrity-positive, schedule-negative. Collapsing it into a single direction would misinform management in either direction.

## 11. Watch items for next cycle

1. CTO operator assignment for the Linux execution host (security/noe/pluto/fresh-session trade per NOE inventory).
2. Owner billing decision — binding regardless of which host path is chosen (consumption constraint).
3. Arman posix acceptance adversarial input landing (claim expires 15:35Z).
4. Dana CO11 hybrid-domain verdict artifact.
5. Feasibility demonstration initiation once host path resolves.
6. Provenance-continuity record preparation for the host-class switch (currently absent).
7. ci-doctor compact schema v3 landing/disposition and the immutable run-1 object's policy disposition.

---

*This artifact is evidence-analysis only. It does not authorize, certify, or adjudicate anything. All classifications are baseline-evidence gradings subject to CTO authority.*
