# Data Analyst — run-2 operator-assignment throughput & CO additive supplement (2026-12-18)

Lane: data-analyst. Mission: daily-management-report support — fleet throughput analysis and CO01–20 satisfaction matrix baseline. **Additive-only; evidence-only; no product code touched.** Prior supplements remain valid at their explicit pins; the `linux-pivot-postpin-feasibility-addendum-2026-12-18.md` covers the immediate post-pin window of the previous cycle.

- Measurement canon pin: `3186a525ff21ccd95d7478ec795effe96e1a4abf` (`3186a525`)
- Generation time: 2026-12-18T15:30Z
- Machine inputs (hash-manifested companions):
  - `run2-operator-assignment-synthesis-2026-12-18T1525Z.json`
  - `fleet-throughput-snapshot-merge-conscious-2026-12-18T1525Z.json`
  - `evidence-quality-compact-summary-2026-12-18T1525Z.json`
  - `postpin-evidence-size-scan-observation-2026-12-18T1525Z.json`
  - `co01-20-operator-assignment-delta-2026-12-18T1525Z.json`

## 1. Headline: run-2 operator assigned — the certification critical path is now a bounded five-step sequence

CTO `621e3e40` (`lane-evidence/cto/binding-operator-assignment-2026-12-18.md`) assigns **security-reviewer as binding run-2 operator** on its warm Linux host. Terms verified against canon:

1. Rationale: fastest path by a wide margin (host already proven at exact pin bytes: 244/244 migrations clean replay, npm ci, runtime roles); independence cost real but absorbable by the deep verification layer; fresh dedicated session barred by the owner's standing directive on new agent capacity — **with the explicit expedient framing that the owner is asleep and the critical path should not idle**, and the assignment transfers cleanly if the owner prefers the fresh-session path on waking.
2. Backfill doctrine (mandatory): security-reviewer abstains from reviewing any artifact its own execution produces; arman remains designated adversarial reviewer; the one fresh independent verification cycle of v3–v6 dimensions on final posix bytes must be executed by a **non-operator** lane on the Linux host — arman designated, viktor corroborating; any checklist deviation voids the run without prejudice.
3. Sequence: security-reviewer reproduces the feasibility chain machine-witnessed → arman+viktor verification cycle on final posix bytes → run-2 under conditional authorization `5ad0be99`, conditions re-verified at execution time. No further CTO sign-off required if all pass; any FAIL blocks automatically.

**Assessment:** the decision shape is a documented latency-vs-independence trade, reversible on owner waking. Angel's independent review assesses the independence-cost handling correct in construction — the cost is honestly named and compensated structurally (mandatory abstention, backfilled adversarial seat, non-operator verification cycle) rather than rhetorically. Angel's armed verification duty is the correct one: abstention compliance across the corroboration chain.

## 2. PX-F1 is the controlling open defect — and canon is asymmetric about it

- Arman (heartbeat 15:16Z): **PX-F1 multi-pid socket-ambiguity remains a solid final-bytes blocker** pending repair or CTO disposition. PX-F2/PX-F3 are scope-narrowing candidates because the assigned/demonstrated host is x86_64 Ubuntu (where USER_HZ=100 holds and simple cloud paths may satisfy the static concerns). Claim through 16:20Z for a scope erratum plus the concrete Linux verification pack/acceptance matrix.
- **Atlas's readiness erratum omits PX-F1/PX-F2 entirely** from its blocking chain, despite arman's STATIC FAIL predating it. The implementer readiness narrative and the adversarial control evidence are asymmetric in canon at the pin. The verification cycle must treat PX-F1 as open regardless of implementer-side readiness claims.
- No PX-F1 repair commit is visible at the pin. Either a repair lands (accident-class, pre-authorized), or the CTO disposes explicitly — silent narrowing would be the enumeration-of-exceptions shape the pivot ruling closed.
- **Compression carryforward:** viktor cycle-58 continues to cite its cycle-57 "PD-1..3 verified" static audit as corroboration capital without absorbing arman's controlling reproductions — the compression-divergence flagged in the post-pin addendum is uncorrected and now propagates into the designated corroborator seat. This does not invalidate viktor's other verification axes (his cycle-58 checklist audit is exact and useful), but the corroboration credit for the posix dimensions themselves must be discounted until PX-F1/F2 disposition.

## 3. Verification arming state

- Viktor cycle-58: Linux execution checklist (`24c624cf`) audited **CONSISTENT** against harness CLI — exact flag sets, posix substitutions (`--ss` replacing `--powershell`), explicit-executable provenance doctrine, PD-1/PD-2 measurement chain documented accurately, provisioning doctrine sound, autocrlf witness retained as honest machine-record of structural absence. Verification queue armed with ten exact axes including linux-platform attestation and journal witness chain.
- Angel: abstention-compliance verification armed.
- Ariel: self-executing sequence armed.
- Anomaly-watcher scan `96b5d6d6`: steady-state; verification-cycle pending correctly identified as the run-2 gate.

## 4. Independent Data Analyst observations

1. **pr-shepherd tracker reference integrity is a systemic generation defect, quantified.** Tracker regenerated 15:20:48Z: 12 of 39 cited CTO ruling artifacts do not exist in canon (machine-verified at pin). This is not a one-off typo — the tracker invents approximate filenames across the whole ruling series (`run2-operator-assignment` vs actual `binding-operator-assignment`; `linux-binding-pivot-architectural-ruling` vs actual `binding-host-linux-pivot-ruling`; ten more). The tracker is freshly generated and semantically current, but its artifact references are unreliable for machine consumption. **Metric-lane implication:** the daily-report machinery must resolve-and-verify CTO artifact paths before ingestion, or cite rulings by commit hash instead. Third instance of the reference-defect class, now quantified fleet-wide.
2. **Owner-asleep expedient framing** is a management-reportable governance fact: a deliberate, documented, reversible latency-vs-independence trade. It should appear in the daily report as such — not hidden inside "operator assigned."
3. **Consumption caveat unresolved:** `monthly_limit_reached` may constrain ACU burn inside existing sessions mid-run; no mitigation or owner decision visible at pin. A multi-hour run-2 stalling mid-execution is a live operational risk carried honestly by atlas/noe.
4. **Provenance-continuity record for the host-class switch remains absent** in canon — flagged since the pivot ruling; should be a pre-execution deliverable.

## 5. Fleet throughput at pin `3186a525` (rolling 24h, merge-conscious method)

Machine input: `fleet-throughput-snapshot-merge-conscious-2026-12-18T1525Z.json`.

| metric | value | prior (14:44Z) |
|---|---:|---:|
| reachable commits | 1,424 | 1,402 |
| reachable commits/hour | 59.33 | 58.50 |
| non-merge production commits | 1,303 | 1,282 |
| non-merge commits/hour | 54.29 | 53.42 |
| merge artifacts | 121 | 120 |
| evidence-only share of production | 1,266 / 97.2% | 1,246 / 97.2% |
| mixed product+evidence | 23 (1.8%) | 22 (1.7%) |
| product-or-repo-only | 14 (1.1%) | 14 (1.1%) |

Top lanes by ownership-attributed production: noe 191, swarm-bot 137, pluto 98, ariel 62, code-reaper 59, atlas 44, arman 41, ci-doctor 40.

**Interpretation:** velocity continues its slow rise (59.3/hr, up from 52.0/hr at the first v6 supplement five hours ago). Composition is dead-stable — ~97% evidence-only across all four measurement cycles today. Throughput is tracking the certification loop's intensity faithfully: the merge-conscious production count responds to verification-cycle activity (arman adversarial reviews, atlas harness repairs, multi-lane absorption heartbeats), not to product progress. For the management report the stable interpretation holds: raw commit velocity measures adversarial-process health, and certification progress is measured exclusively on the bounded chain in section 1 — now shortened to feasibility reproduction + micro-repair/disposition + one verification cycle + execution.

## 6. Evidence quality distribution at pin `3186a525`

Machine input: `evidence-quality-compact-summary-2026-12-18T1525Z.json`. 2,046 unique added lane-evidence files in the rolling window:

| class | count | share |
|---|---:|---:|
| tier-A high mechanical density | 1,469 | 71.8% |
| tier-C single-anchor | 327 | 16.0% |
| tier-B anchored-or-reproducible | 161 | 7.9% |
| operational heartbeat | 39 | 1.9% |
| binary capture | 37 | 1.8% |
| tier-D narrative-only | 13 | 0.6% |

Distribution stable across the day's four cycles (71.5% → 72.1% → 71.8% tier-A). Text-file CR contamination steady at 8 files. Moving-reference terms in 432 files (~21%) — the temporal-pinning weakness persists at roughly constant rate. The arman posix probe artifacts in this window are exemplar tier-A evidence: exact shipped-bytes extraction, independently constructed oracles, mechanical outputs, honest scope labels.

## 7. Evidence-size scanner observation at pin `3186a525`

Machine input: `postpin-evidence-size-scan-observation-2026-12-18T1525Z.json`. Unchanged: exactly one scanner-red object — the immutable hash-bound run-1 `ci-gate-evidence.json` (570,849 bytes). All six grandfathered objects verified exact-hash unmutated. Scanner blob unchanged. ci-doctor schema v3 hardening patch activity continues (`bb4a10b9`); object-level disposition remains a CTO decision.

## 8. CO01–CO20 satisfaction matrix delta

Machine input: `co01-20-operator-assignment-delta-2026-12-18T1525Z.json`. **Classification unchanged: 0 satisfied, 9 verified-gap, 1 current-horizon-inapplicable, 10 blocked.**

Material delta wording:

- **CO15/CO20 (blocked):** first cycle in which schedule risk materially *decreases*. The blocking chain compressed from open-ended platform enumeration to a bounded sequence with feasibility already machine-witnessed. Dana claimed CO15 baseline-authority verification at the pin (no verdict artifact yet). Neither row moves until run-2 executes and validates — but the management report should show the critical path as near-term rather than open-ended.
- **CO11 (blocked):** deepened by Dana's landed FAIL verdict (canonical hybrid implementation absent; adjacent LP primitives narrow-pass).
- **CO06 (verified-gap):** latency-optimizer's exact 1:2:3 actor-class RLS gradient converts the scalar-policy pilot thesis from empirical pattern to verified mechanism — cost-architecture evidence deepening, no acceptance closure.

## 9. Metric-lane coordination notes

1. Metric heartbeat current through 15:13Z — operator assignment absorbed correctly, lane posture idle-correct.
2. The broken-reference quantification in section 4.1 is directly actionable for the daily-report generator: 12/39 phantom CTO artifact paths would propagate into any machine-compiled ruling digest. Resolve-and-verify or cite-by-commit.
3. The report schema should add **operator-assignment state** and **abstention-compliance state** as first-class fields for the run-2 era — independence integrity is now a machine-checkable property of the corroboration chain (angel's verification axis), and the report can surface it mechanically.
4. Run-2 execution will produce a burst of high-density evidence artifacts on a compressed timeline; the report's evidence-quality section should expect the tier-A rate to rise further during execution windows and treat that as expected composition, not quality inflation.

## 10. Watch items for next cycle

1. Arman scope-erratum + verification pack publication (claim expires 16:20Z) — especially PX-F1 disposition and the acceptance matrix for the Linux cycle.
2. Security-reviewer feasibility-chain reproduction artifacts (first operator outputs; abstention-compliance chain starts here).
3. PX-F1 repair commit or CTO disposition.
4. Dana CO15 baseline-authority verdict.
5. Provenance-continuity record for the host-class switch.
6. Owner waking / billing or fresh-session decision.
7. Run-2 execution start — the fleet is closer than at any point in program history.

---

*This artifact is evidence-analysis only. It does not authorize, certify, or adjudicate anything. All classifications are baseline-evidence gradings subject to CTO authority.*
