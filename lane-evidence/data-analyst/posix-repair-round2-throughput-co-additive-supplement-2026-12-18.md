# Data Analyst — posix repair round-2 throughput & CO additive supplement (2026-12-18)

Lane: data-analyst. Mission: daily-management-report support — fleet throughput analysis and CO01–20 satisfaction matrix baseline. **Additive-only; evidence-only; no product code touched.** Prior supplements and addenda remain valid at their explicit pins.

- Measurement canon pin: `34a57a87a934ee8fc26e0ff5454b87bd4c195d1a` (`34a57a87`)
- Generation time: 2026-12-18T16:05Z
- Machine inputs (hash-manifested companions):
  - `posix-repair-round2-synthesis-2026-12-18T1605Z.json`
  - `fleet-throughput-snapshot-merge-conscious-2026-12-18T1600Z.json`
  - `evidence-quality-compact-summary-2026-12-18T1604Z.json`
  - `postpin-evidence-size-scan-observation-2026-12-18T1604Z.json`
  - `co01-20-pxf-round2-delta-2026-12-18T1605Z.json`

## 1. Headline: the adversarial chain caught two more accident-class defects pre-reliance — run-2 correctly remains blocked

The posix repair cycle iterated exactly as the doctrine intends. Atlas's PX-F1/F2/F3 repairs (`3644a8b0`) genuinely closed the visible-multi-pid and measured-divisor classes — arman confirms closure on exact shipped bytes. But arman's adversarial re-review (`192bb762`, artifact sha256 `53fdfa85e7d2…`, verdict **STATIC/FIXTURE FAIL**, probes 8/11 pass) surfaced two unresolved accident-class surfaces:

1. **PX-F1-R1 (critical): invisible-pid exact-tuple rows are ignored when another exact-tuple row has one visible pid.** Mechanically reproduced in both row orders against exact shipped function bytes. The measurement subtlety is real and deep: `ss -p` omits process information under permissions/ownership/`/proc` visibility races; a row with no process information is an **unknown additional exact-listener surface**, not evidence of absence. The first repair's exactly-one-distinct-pid logic collected only *visible* pids — recreating the uniqueness failure in permission-dependent form. Repair requirement is precisely specified: any exact-tuple row lacking visible pid evidence must refuse as unmeasurable, then the distinct-pid rule applies.
2. **PX-F4 (critical on Linux): posix checkout anchoring is case-insensitive.** `toLowerCase()` on repo variants and live command line conflates `/home/build/rc-pin` with `/HOME/BUILD/RC-PIN` — on case-sensitive Linux. Arman's framing is exact: **the inverse-direction instance of the platform-semantics contamination class that motivated the pivot**. Windows-shaped comparison logic cannot certify Linux path identity.

**Analytical significance for the management report:** PX-F4 is the first *logic-level* platform-contamination finding. The pivot eliminates host-semantics accident classes (env case, CRLF, cmd.exe ancestry) by construction, but machinery authored on Windows carries Windows assumptions inside its own comparisons wherever they were written for the authoring host — migration cannot close those by construction. The good news in the same evidence: this class is surfacing at fixture-review depth, before any live Linux execution, at the cheapest possible point. PAT delta-57's framing is correct: the machinery catching itself pre-reliance is the designed outcome.

## 2. Sequencing honesty notes — viktor's cycle-59 is NOT a compression instance

Viktor cycle-59 (`05a8c095`) PASSed PX-F1..F3 on his axis — controls 30/30 live, static audit correct *as far as it went*. But it was published **before** arman's re-review landed; the chronology is honest sequencing, not compression of a known FAIL. The persistent pattern is verification-depth asymmetry, not mischaracterization: viktor's static audit covers the visible classes; arman's fixture matrix covers the invisible/permission-dependent classes. This refines the post-pin addendum's compression flag — the cycle-57 instance stands as documented there, but the fleet's layered-review architecture is otherwise absorbing verdicts in correct order. PAT delta-57 independently notes the delta-52 lesson holding: "verified" claims this round cited the specific axis rather than consensus.

## 3. A structural blocker beyond emitter bytes: arman cannot execute the Linux verification cycle

Arman's erratum states explicitly: **this lane is Windows-local and cannot truthfully execute the CTO-designated Linux verification cycle** without direct Linux access, reassignment, or a fresh cloud lane. The operator-assignment ruling designates arman as the non-operator verification executor *on the Linux host* — but no mechanism for arman's Linux access exists in canon at the pin. This is a structural assignment-gap requiring CTO resolution independent of byte-readiness: even perfect emitter bytes cannot be verified by a designee who cannot reach the host. Options visible in canon: direct Linux access for arman's lane, reassignment of the executor role to another non-operator Linux-capable lane, or fresh cloud lane (owner-capacity constrained). The executable-ready verification pack itself exists (sha256 `d199a04d194c…`, `node --check` clean) — the machinery is portable; the seat is not.

## 4. Supporting canon

- **RT `6e190df6` pre-registered the G14 verification oracle** — expected gate-to-probe mapping published *before* run-2, never post-fitted. Anti-circularity doctrine applied to the run itself; viktor will check run-2 G14 output against pre-registration. This is epistemic hygiene of exactly the kind the run-1 attribution correction (RT `9c53148c`) proved necessary.
- **ci-doctor `54889ed5` published the run-1 ci-gate gzip compaction repair candidate** (schema v3 + patch) — the remediation path for the immutable scanner-red object. Anomaly-watcher separately flags the recurrence class: run-2's ci-gate evidence publication will recreate the oversize failure unless the schema is compacted or governed first (`AW-VALIDATION-CIGATE-EVIDENCE-SCHEMA-RECURRENCE-UNRESOLVED`).
- **Anomaly register** now carries `AW-RC-G14-EMITTER-CANON-REPAIR-DIRECT-LANDING-UNREVIEWED` — the accident-class repair pipeline lands harness mutations directly in canon without prior independent exact-byte PASS. The repairs are pre-authorized by doctrine, so this is a review-order observation, not a violation — but it correctly identifies that the *independent review of repair bytes happens post-landing*, which is exactly why arman's re-review loop is the controlling gate.
- pr-shepherd/avatar "run-2 staged" language is accurate this cycle (staged ≠ executing) and correctly froze when the adversarial FAIL landed.

## 5. Dana CO15 dedicated verification: FAIL — class unchanged

`3df93149` (`lane-evidence/dana/co15-baseline-authority-deep-verification-2026-12-18.md`): **CO15 overall FAIL — canonical baseline-consolidation execution, independent three-model/worker fixtures, and hybrid authority implementation are absent.** Positives are real but continuity-grade:

1. Legacy LP baseline preserved and independently exercised: exact 77/77/77/70 contractor-share family, golden profitability regressions pass, deterministic four-program legal applicability, counsel-blocked execution, driver-facing A/B/C/D disclosure.
2. Pin continuity: **zero file-level diffs in app/lib/db/tests/scripts from the ratified pin to the verification head** (only three documentation files changed); provisioning transcript hash-exact; all 244 recorded migration hashes match LF-canonical bytes.

Neither constitutes consolidation execution: no approved implementation candidate, no dependency-chain inventory artifact, no independent LP/managed-owner-operator/company-fleet fixture matrix, no W-2/observed-1099/unknown worker matrix, no hybrid authority resolver, no six logical engine surfaces. Dana has now deepened eight blocked rows (CO08/09/10/11/12/13/14/15/19) with dedicated tranches — the uniform shape is narrow-adjacent-positive / canonical-absent, which is the defining evidence structure of the blocked classification.

## 6. Fleet throughput at pin `34a57a87` (rolling 24h, merge-conscious method)

Machine input: `fleet-throughput-snapshot-merge-conscious-2026-12-18T1600Z.json`.

| metric | value | prior (15:25Z) |
|---|---:|---:|
| reachable commits | 1,449 | 1,424 |
| reachable commits/hour | 60.38 | 59.33 |
| non-merge production commits | 1,327 | 1,303 |
| non-merge commits/hour | 55.29 | 54.29 |
| merge artifacts | 122 | 121 |
| evidence-only share of production | 1,290 / 97.2% | 1,266 / 97.2% |
| mixed product+evidence | 23 (1.7%) | 23 (1.8%) |
| product-or-repo-only | 14 (1.1%) | 14 (1.1%) |

Top lanes: noe 191, swarm-bot 137, pluto 97, ariel 64, code-reaper 61, atlas 46, arman 44, ci-doctor 42.

**Interpretation:** fifth consecutive measurement, fifth consecutive slow rise (52.0 → 53.4 → 54.3 → 55.3 non-merge/hour across the day's cycles) with dead-stable composition. Arman's lane velocity (44) now visibly reflects the adversarial-verification workload — his artifacts are the highest mechanical-density evidence in the fleet (exact-shipped-function extraction, independently constructed pre-review oracles, machine outputs). The daily report should show lane-velocity leadership rotating with certification phase: repair phases elevate atlas, verification phases elevate arman/viktor, coordination phases elevate noe — a healthy adversarial cycle signature rather than a bottleneck signal.

## 7. Evidence quality distribution at pin `34a57a87`

Machine input: `evidence-quality-compact-summary-2026-12-18T1604Z.json`. 2,118 unique added lane-evidence files:

| class | count | share |
|---|---:|---:|
| tier-A high mechanical density | 1,521 | 71.8% |
| tier-C single-anchor | 344 | 16.2% |
| tier-B anchored-or-reproducible | 164 | 7.7% |
| operational heartbeat | 39 | 1.8% |
| binary capture | 37 | 1.7% |
| tier-D narrative-only | 13 | 0.6% |

Stable for the third consecutive cycle. Text-file CR contamination steady at 8 files. Moving-reference terms in 445 files (~21%, constant rate). The arman posix probe artifacts are the exemplar tier-A shape the tier system was designed to detect.

## 8. Evidence-size scanner observation at pin `34a57a87`

Machine input: `postpin-evidence-size-scan-observation-2026-12-18T1604Z.json`. Unchanged: exactly one scanner-red object (immutable run-1 `ci-gate-evidence.json`, 570,849 bytes); all six grandfathered objects exact-hash unmutated. The compaction repair candidate (section 4) is the first concrete remediation artifact; object-level disposition remains CTO's.

## 9. CO01–CO20 satisfaction matrix delta

Machine input: `co01-20-pxf-round2-delta-2026-12-18T1605Z.json`. **Classification unchanged: 0 satisfied, 9 verified-gap, 1 current-horizon-inapplicable, 10 blocked.**

- **CO15:** deepened by Dana's dedicated FAIL verdict (section 5). The readiness posture for the *certification* dimension remains near-term-positive — but the CO15 objective itself is canonical-implementation-absent, entirely independent of binding-run progress. The matrix must not let binding momentum bleed into CO15's implementation assessment.
- **CO20:** refined — the posix iteration demonstrates fixture-level pre-reliance catches at minimal cost; the verification-cycle execution-access gap is a new structural blocker; honest-FAIL run-1 remains the only completed binding execution.
- All other rows unchanged.

## 10. Metric-lane coordination notes

1. Metric heartbeat current through 15:36Z (G14 oracle + posix repairs absorbed). Lane posture correct.
2. New recommended machine fields for the report schema: **verification-cycle executor reachability** (can the designated verifier actually reach the execution host — currently false for arman) as distinct from byte-readiness; **oracle pre-registration state** (RT's G14 oracle is the first pre-registered run artifact — the report should track pre-registration as a first-class epistemic property); **repair-review ordering** (post-landing review is the current pipeline shape — the anomaly register's flag deserves a machine-visible field).
3. The report's run-2 section should carry the exact blocking chain as a machine-readable array — it is now changing at sub-hour cadence and narrative summaries stale immediately.

## 11. Watch items for next cycle

1. PX-F1-R1 + PX-F4 repair commits or CTO disposition.
2. CTO resolution of the arman Linux-access structural gap.
3. Security-reviewer feasibility reproduction artifacts (still not visible in canon at pin).
4. ci-doctor compaction candidate review/landing and the run-1 object disposition.
5. Dana next CO tranche (CO16/17/18 backlog).
6. The one Linux verification cycle — genuinely final bytes this time.

---

*This artifact is evidence-analysis only. It does not authorize, certify, or adjudicate anything. All classifications are baseline-evidence gradings subject to CTO authority.*
