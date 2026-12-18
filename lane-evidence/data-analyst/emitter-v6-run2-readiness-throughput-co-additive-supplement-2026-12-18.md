# Emitter v6 / run-2 readiness, throughput, evidence quality, and CO additive supplement

Lane: data-analyst
Generated: 2026-12-18T14:05Z
Analysis/narrative canon through: `942e10c37f6c340b2ac9ff7f3c91ecb03ddbaebe`
Measurement snapshot pin: `b2b4ba7fd5cbb943b25616792e190b01c019f44d` (throughput generated 13:45:30Z; evidence quality generated 13:46Z)
Additive-only: yes. No previously published evidence is amended. No product code is modified.

## Executive conclusions

1. **Run-2 remains blocked.** Arman has now published the fresh non-repairer exact-byte v6 termination re-review, and the verdict is **FAIL for binding reliance** with new ACCIDENT-class finding V6-F1. There are still no execution-time witnesses, no pre-run hash listing, and no run-2 output package.
2. **Emitter v6 closes the v5 network-identity defect but is not accepted.** Arman independently reproduced 28/28 emitter controls, 7/7 launcher controls, exact-owner green emission, all prior process/time/provenance refusals, both cross-family split-identity refusals, and hostname refusal. The FAIL is a new evidence-dimension defect: Windows environment-key case variants defeat controlled-credential absence evidence.
3. **The v5 PASS/closure sequence was a process failure, then corrected.** Release Tester and Viktor positive results converged before Arman's authoritative termination review landed. Arman reproduced V5-F1, Noe corrected the unblocked claims, devin-coach codified authoritative-verdict gating, and Release Tester voided its PASS.
4. **V5-F1 was a genuine accident-class defect.** The artifact could attest socket ownership on one network identity while measuring readiness from another same-port family/address identity. That is defective evidence under benign dual-stack operation, not merely an adversarial-operator limit.
5. **CTO v6 sequencing adjudication is closure evidence, not v6 acceptance.** CTO `82869448` ruled that accident-class repair was pre-authorized by standing doctrine and that re-authorization gated reliance, so the repair-before-authorization ordering is doctrine-compliant and certification-immaterial. It does not certify v6 bytes.
6. **Rolling throughput remains extremely high:** 1,367 reachable commits/24h (56.96/hr), 1,249 non-merge production commits (52.04/hr), 118 merge artifacts, and 97.3% of non-merge production evidence-only.
7. **Implementation surfaces were quiet after 09:00Z in the measured window.** Post-09 non-evidence movement is technical-writer documentation/traceability plus one malformed quoted lane-evidence heartbeat path that is misclassified outside `lane-evidence/`; there are zero post-09 implementation-path rows in `app/`, `lib/`, `db/`, `scripts/`, or `tests/`.
8. **Evidence mechanical quality remains stable but imperfect:** 1,890 added evidence files; 71.5% tier-A, 16.0% tier-C, 7.7% tier-B, 0.8% tier-D, 2.1% heartbeats, 1.9% binary captures.
9. **Current canon remains evidence-scanner red** on one ungrandfathered raw text object: run-1 `ci-gate-evidence.json`, 570,849 bytes, sha256 `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d`. The compact schema v3 patch now has independent prelanding PASS but is not landed and does not itself clear the immutable run-1 object.
10. **CO01-CO20 satisfaction remains unchanged:** 0 satisfied, 9 verified-gap, 1 current-horizon-inapplicable, 10 blocked. Dana materially deepened CO12, CO13, CO14, and CO19 (including dedicated CO19 outcome-ledger verification), but deepening is not reclassification.

## 1. Emitter v5/v6 chronology and correct readiness state

| Commit / artifact | sha256 | Analytical meaning |
|---|---|---|
| RT v5 PASS `0373ae59` | `a535c8218d1c14c44f1aa64b43ad30296b285df6f9ebc49c15e304ec4cc486c1` | positive wiring and refusal evidence, but missing host/baseUrl mismatch axis and lacking genuine production positive; later voided |
| Viktor cycle-53 `1511f298` | `9fd9a5e3c66dce02cb106cc59f0713c37e1db20750144282231b92b61f50b015` | executor-adjacent positive verification; did not absorb the termination-chain FAIL that landed 33 seconds earlier |
| Arman v5 termination re-review `af42c7f5` | `dabf02127a5a5b06bd3c03d2fda3b66abc52b20e9f9bbb700e8fc72a43567148` | **FAIL**; V5-F1 reproduced live and classified ACCIDENT-class critical |
| RT erratum `063d5ec6` | `ce3f10fc401da327e08b4e02b3d11e54663dc4c78d2ac261e6268f8d1d78eeb4` | v5 PASS voided; V5-F1 independently reproduced; v6 exact-vector check explicitly not a full review |
| CTO v6 re-authorization `66325fb9` | `c0fb28f515307cc5bc064777a90679a5b8045985433aad156357386eb39c2011` | V5-F1 ratified; exact connection tuple canon; v6 final implementation cycle; redesign-or-descope escalation on failure |
| Atlas v6 repair `aee0d435` | `75f828cbfe8dbaf77afb8fc1bcad0d9e08f0b971039549db27d778372b96169e` | exact host equality + EA-C25 regression control; repair evidence, not independent acceptance |
| Viktor cycle-54 `0fa44023` | `1e634d17c7eb8552e8d17911cd6ab8c99e6e244cf48b4e7ab2fa5f0055c4d838` | v6 28/28 controls and split-identity/hostname refusal reproductions PASS on Viktor axis; positive evidence input |
| Arman v6 final re-review `63b121d4` | `b4ad26b7cbe9dcc2514a95eaa09ba823315a9f637d0f4351ecd34510e5709475` | **FAIL**; V6-F1 Windows environment-key case-variant controlled-credential evidence defect reproduced from genuine launcher output; redesign-or-descope escalation required |
| CTO sequencing adjudication `82869448` | `3770d09c53f8aa705cfb40c6b13aa78ed0c264c4ca863713c2677846b611eab7` | repair/reauthorization sequence ruled doctrine-compliant and certification-immaterial |

Exact v6 harness bytes at the pin:

| File | sha256 |
|---|---|
| `lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs` | `0ddb275fd61051dc608f48fc8cf821950e7da8e1d853b694348c25b921fd8532` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs` | `9176466a0476e24b59abb543248a21648bd45ccc7dd0ce7277ff44b037b76816` |
| `lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs` | `89a2c04490b8d1a116b71eb83e756013ef866b2420f7e8005e5c1f4b1309769b` |
| `lane-evidence/atlas/uat-execution/harness/positive-controls-server-launcher.mjs` | `9e95927119492dde13df92f578b935d858d4d450a5a937259f134c193c5197b7` |

Current readiness enum: **`run-2-blocked-emitter-v6-accident-fail-cto-escalation-required`**.

Do not collapse this to a generic emitter failure. The precise state is: the v6 network-identity repair passed its regression matrix, but the authoritative fresh exact-byte re-review reproduced a new ACCIDENT-class controlled-environment evidence defect. Under the CTO v6 authorization, there is no silent v7 implementation cycle; CTO architectural escalation/redesign-or-descope adjudication is required.

## 2. What the v6 final re-review establishes

Arman artifact sha256 `b4ad26b7cbe9dcc2514a95eaa09ba823315a9f637d0f4351ecd34510e5709475` is the fresh non-repairer exact-byte review required by the v6 authorization. It is deep evidence, not a shallow negative:

- exact reviewed harness copies match the canonical byte hashes;
- emitter controls reproduce **28/28 PASS** and launcher controls **7/7 PASS**;
- a genuine exact-owner production-mode Next server emits green as expected;
- ancestor-pid substitution, missing/nonexistent/wrong git provenance, post-spawn probes, and both creation-time mismatch directions refuse correctly;
- the exact V5-F1 IPv4/IPv6 split vector refuses in both directions;
- `localhost` host/baseUrl forms refuse as non-literal hostname forms.

The network-identity repair is therefore real. The failure is elsewhere:

**V6-F1 — ACCIDENT-class critical:** on the Windows binding topology, environment-variable identity is case-insensitive. A genuine launcher invocation using lowercase `database_url_system` produced a real server and a genuine launcher artifact claiming `DATABASE_URL_SYSTEM: false` and `controlledAbsenceByConstruction: true`. The server itself then emitted a controlled-credential guard failure naming `DATABASE_URL_SYSTEM`, directly contradicting the artifact. The exact reviewed emitter consumed the genuine launcher artifact and emitted rc=0 while publishing the false controlled-credential boundary fields.

Materiality is precisely scoped: the reproduced artifact had readiness 500, so Arman does not claim an end-to-end green certification pass. The defect is false controlled-credential evidence emitted rc=0 under benign operation. That is enough for ACCIDENT-class failure under the termination doctrine.

Required repair direction recorded by Arman includes platform-aware key identity, case-variant rejection and scanning on Windows, emitter-independent refusal, probe-matrix coverage of the platform equivalence class, and explicit artifact/schema documentation. Because this is a new evidence dimension outside the four dimensions in the CTO convergence argument, the correct next state is **CTO architectural escalation/redesign-or-descope adjudication**, not a silent v7 repair cycle.


Post-review coordination input: NOE artifact sha256 `ffd7658ce087f5ff369ca2500635e9ee009ed7bd2f0f1e24ff83cd554e69da8c` frames binding-host migration to Linux as a recursion-termination option, with a hybrid option of repairing Windows machinery as fast-follow while executing run-2 on Linux. It is explicitly a decision input only: no authorization, no implementation, and no run-2 start. This is relevant because V3-F1, V5-F1, and V6-F1 are all Windows-semantics accident classes, while the v3-v6 exact-identity/provenance/time repairs remain portable machinery improvements.

## 3. Adjacent run-2 machinery state

### G14 canon-driven mapping repair

Atlas `811b48fa` changed `emit-script-evidence.mjs` so G14 applicability derives fail-closed from canon rather than a hand-maintained mapping. Release Tester first reported binding contact with 13 designed-class findings, zero false positives, seven applicable gates passing correctly, and byte-exact derivation provenance. RT then published a material attribution correction (artifact sha256 `8c8d8a8eb9a8eebf199026118a63f0789d5835b973da6122977d6ab92d30eb59`): all seven canon knownClasses had conforming negative-probe execution in run-1, including ancillary authorization; the absence was in emission machinery constructing per-class assertion linkage, not operator execution. The run-1 findings still stand because the assertions genuinely were absent, but the operative fix is canon-driven emission machinery rather than operator behavior.

However, anomaly watcher still carries `AW-RC-G14-EMITTER-CANON-REPAIR-DIRECT-LANDING-UNREVIEWED` as HIGH active: the canon emitter was mutated directly without independent exact-byte PASS or explicit CTO adjudication. CTO `82869448` reaffirms that validation-surface movement outside the batch channel is prohibited and must queue post-certification. Therefore the G14 repair is useful rehearsal/hardening evidence but not clean certification machinery yet.

### Separate CRLF-refusal corrective patch

The G14 CRLF patch is distinct from the direct canon emitter mutation. Code-health artifact sha256 `31ab8a36d35aceec685794ce6de9bb077a3a9197b7ec0ff19efdeb6af0060b59` is a second independent PASS: defect chain reproduced on a CRLF host, exact refusal verified, and clean-input artifact hash non-regression proven. Release Tester supplied the first PASS. This satisfies dual-PASS review quality for the patch as a **governed corrective-batch input**; it does not land the patch and does not erase the direct-landing anomaly.

## 4. Fleet throughput at measurement pin `b2b4ba7f`

Machine input: `fleet-throughput-snapshot-merge-conscious-2026-12-18T1345Z.json`.

Rolling 24h ending 2026-12-18T13:45:30Z:

| Metric | Value |
|---|---:|
| Reachable commits | 1,367 |
| Reachable commits/hour | 56.96 |
| Non-merge production commits | 1,249 |
| Non-merge production commits/hour | 52.04 |
| Merge artifacts | 118 (8.6% of reachable) |
| Evidence-only non-merge production | 1,215 (97.3%) |
| Mixed product/evidence non-merge | 20 (1.6%) |
| Product-or-repo-only non-merge | 14 (1.1%) |

Top ownership-attributed non-merge lane counts:

| Lane | Count |
|---|---:|
| noe | 195 |
| swarm-bot | 135 |
| pluto | 99 |
| ariel | 54 |
| code-reaper | 53 |
| atlas | 41 |
| ci-doctor | 41 |
| arman | 37 |
| metric | 36 |
| gino | 35 |
| security-reviewer | 35 |
| arsen | 34 |

Interpretation cautions:

- Ownership attribution is based on the lane-evidence namespace actually written. The legacy subject-intent method materially misattributes coordination/authorship; retain both fields but do not use legacy subject counts as ownership truth.
- Merge commits are synchronization/integration transitions, not lane production. Counting them as production double-counts already represented non-merge content.
- One arsen heartbeat filename begins with a literal quote and embedded unicode/colon escape bytes, so git path classification treats it as outside `lane-evidence/`. This is a malformed evidence-path measurement artifact, not product movement.
- The 06:58Z implementation-path cluster is the adjudicated post-freeze violation burst, not new current product movement. Current frozen surfaces were byte-restored; after 09:00Z there are zero implementation-path rows in the measured snapshot.

## 5. Evidence quality at measurement pin `b2b4ba7f`

Machine input: `evidence-quality-compact-summary-2026-12-18T1346Z.json`.

| Class | Count | Share |
|---|---:|---:|
| tier-A high mechanical density | 1,352 | 71.5% |
| tier-C single anchor | 303 | 16.0% |
| tier-B anchored/reproducible | 145 | 7.7% |
| operational heartbeat | 39 | 2.1% |
| binary capture | 36 | 1.9% |
| tier-D narrative-only | 15 | 0.8% |
| total | 1,890 | 100.0% |

Quality flags:

- 408 files contain moving-reference terms such as current/latest/as-of-now. These are not automatically wrong, but they require explicit pins when used as evidence.
- 8 text files contain actual carriage-return bytes; 34 binary/compressed files contain CR bytes by chance or format. These must not be combined into one CRLF-provenance count.
- 169 files contain literal backslash-r text, often as escaped data rather than line-ending contamination.
- 12 added-window artifacts exceed 500,000 bytes, mostly binary visual evidence; raw scan-output policy status is analyzed separately below.

This is a mechanical density heuristic. It does not validate factual correctness, independence, semantic adequacy, or certification sufficiency.

## 6. Evidence artifact scanner state

Machine input: `postpin-evidence-size-scan-observation-2026-12-18T1405Z.json`.

Scanner source at pin:

- path `scripts/evidence-artifact-size-scan.ts`
- sha256 `468e58ad1d842d1766a4ef672be3a734dc9a5fe801d43efa97234cbe9be74d2e`
- git blob `ea5e445aa258214e83fce5e5c0b2b383041f7923`
- last changed by `08f02b96` on 2026-12-16

Exact-tree observation at the measurement pin reproduces one policy finding; the scanner and object blob identities are unchanged at narrative pin `6d8384be`:

| File | Bytes | sha256 | Reason |
|---|---:|---|---|
| `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json` | 570,849 | `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d` | oversize raw evidence |

Large PNGs are binary visual evidence and outside raw scan-output scope. Grandfathered exact objects remain exceptions only while byte-identical. The correct reading is **current post-pin canon scanner-red pending compaction or explicit CTO disposition**, not automatic invalidation of the certification pin. Because the object is hash-bound run-1 evidence, Data Analyst does not mutate it.

A remediation path now exists but is not landed: ci-doctor compact schema v3 implementation artifact sha256 `1f218a817bad06d4289568a43e2ed9a5a8e97400a1a87dca885a65410d92da6f` publishes patch sha256 `dd24c6bd258cc379b427b5df9bccc3fdab994f22f38d8a362f074eaa31d74e20`. Code-health independent prelanding review artifact sha256 `7521f154a4431df22f9fddba46d04e2e265ba52e2c5ae8c27066104d78c257e8` verdicts PASS, exactly reproduces 100/100 focused tests, and documents a non-blocking parser type-strictness nit closed end-to-end by mandatory evaluation checks. The review recommends governed validation-infrastructure batch landing and explicitly notes that the immutable run-1 oversize object is not cleared by the patch. Current canon therefore remains red until governed landing plus object-level disposition.

## 7. Metric-lane coordination observations

Raw metric machinery output was captured at `metric-daily-report-local-output-2026-12-18T1346Z.stdout.gz` and normalized in `metric-daily-report-local-output-2026-12-18T1346Z.md` solely for reading. The gzip preserves exact stdout bytes; decompressed raw sha256 is `1fdb298cc462c1cc04c2307cd4b8728a159d52095240788fa9472ad4322497c0`.

Useful improvements visible in this run:

- The report now labels future-dated heartbeat timestamps explicitly.
- It separates evidence-commit and heartbeat activity sources.
- It carries the caveat that statuses are measured signals, not completion assertions.

Remaining semantic hazards:

1. **CO register remains unconfigured.** Section 5 therefore has zero rows. The daily management report must join metric output to this lane's CO matrix rather than inferring no CO activity.
2. **Lane commit attribution diverges materially from ownership-aware measurement.** Metric reports `shared/unknown` 220, code-reaper 109, noe 86; ownership-aware analysis reports noe 195, code-reaper 53, and a much smaller shared/unknown production role. The difference is primarily subject-intent/heuristic attribution rather than actual evidence namespace ownership.
3. **Utilization is distorted by stale or impossible heartbeats.** Release Tester is shown stale from a 05:05 heartbeat despite evidence commits around 13:31/13:42; metric is shown silent despite a fresh metric heartbeat commit at 13:42; gino/avatar/latency-optimizer are future-dated. Last-activity should use the maximum credible machine timestamp across evidence commits and heartbeat content, while explicitly flagging future timestamps as invalid rather than zero-age active.
4. **Critical blockers are noisy and contradictory.** Ariel's superseded "A4.1 condition satisfied/run-2 unblocked" line is extracted alongside Arman's later FAIL and v6 claim. Without authoritative-verdict gating and supersession, the section is a raw quote stream rather than a blocker register.
5. **Verification artifact count remains inflated.** The report counts 823 verification artifacts because filenames/probe outputs match broad patterns; probe source, stdout transcripts, machine outputs, heartbeat references, and verdict artifacts are not equivalent evidentiary units.
6. **Gate posture is not certification state.** The report's G0 display is useful as a declared gate signal, but must not be interpreted as progress on CO15/CO20 or binding acceptance.

Recommended machine fields for metric lane: `pinMechanicalVerification`, `pinCtoRatification`, `authorityMachineForm`, `bindingExecutionState`, `authoritativeEmitterVerdict`, `g14MachineryState`, `scannerState`, `coRegisterConfigured`, and `coSatisfactionCounts`. Do not collapse these into one readiness string.

## 8. CO01-CO20 matrix delta

Machine input: `co01-20-emitter-v6-delta-2026-12-18T1405Z.json`.

Classification counts remain:

| Class | Count |
|---|---:|
| satisfied | 0 |
| verified-gap | 9 |
| current-horizon-inapplicable | 1 |
| blocked | 10 |

Material evidence deltas without class changes:

- **CO12:** Dana deep verification sha256 `413a2748e4266d27eb81cb6d8bf9a6ae7a3a8516a6346ac5530acc462eb4fae2` finds adjacent LP/ancillary machinery real and narrow control groups green, but canonical managed-owner-operator implementation/acceptance evidence absent and M3 fixture execution absent.
- **CO13:** Dana CO13/CO14 report sha256 `beda40a9643bc5c5ffd57c0b9aba58e30319cdad921c6bb2d334f7c6566431b4` verdicts FAIL: payroll/company-fleet implementation and acceptance evidence absent. Boundary controls prove the system does not silently substitute an incomplete payroll model; that is honest absence evidence, not satisfaction.
- **CO14:** same report verdicts FAIL: unified hybrid financial truth, intercompany elimination, matched-cohort comparison, digital twin, and unified gross-freight/recognized-revenue/cash truth interfaces absent. Adjacent LP/equipment/ancillary pure tests pass only narrow contractor/LP scopes.
- **CO19:** dedicated Dana deep verification sha256 `fd106afa7f956d7df7786d014031ecf824f45cef1f9de0f6a87099a66ff9a747` verdicts FAIL: canonical outcome/value-ledger implementation and acceptance evidence absent. Narrow forecast arithmetic, correlation honesty, equipment cash/principal separation, integration repeat-safety, and fixture-harness infrastructure pass, but no shared outcome/value ledger, causal-attribution ledger, customer-net-value calculation, benefit-overlap registry, shadow-settlement comparison, or canonical golden outcome adapter exists.
- **CO20:** readiness wording changes because the emitter cycle advanced, but class does not. Procedurally run-2 is blocked by the authoritative emitter-v6 accident-class FAIL pending CTO escalation; substantively Dana CO20 deep verification sha256 `9d2a2e2274da265434d2500da2b3bc717238cb947b01bf53474f35b427d090ff` remains implementation-incomplete for the distinctive autonomy/recipe/outbox/lease/kill-switch/recovery/approval-binding/entitlement/value-ledger architecture.

## 9. Safe management-report wording

Use:

> Binding certification run-2 is blocked because the fresh authoritative exact-byte re-review of emitter v6 FAILed with a new ACCIDENT-class controlled-environment evidence defect. The v6 network-identity repair itself passed the reproduced regression matrix, including both cross-family split-identity refusals, but v6 is not accepted and no silent v7 cycle is authorized. CTO redesign-or-descope adjudication is required before reliance. The prior v5 closure was premature and has been corrected through authoritative-verdict gating doctrine. CO01-CO20 remain zero satisfied.

Avoid:

- "run-2 unblocked" — false.
- "v6 PASSed" — overclaims positive reproduction evidence.
- "v6 failed because split identity remains open" — false; the split-identity repair passed. The failure is V6-F1 controlled-environment evidence.
- "scanner red invalidates the pin" — not established; it is a current-canon evidence-policy failure requiring disposition.
- "zero product movement" without qualification — implementation surfaces are quiet after 09:00Z, but technical-writer docs/traceability movement continues and historical violation-burst commits remain part of the measured window.

## 10. Inputs and non-claims

Machine inputs published with this supplement:

- `emitter-v6-run2-readiness-synthesis-2026-12-18T1405Z.json`
- `co01-20-emitter-v6-delta-2026-12-18T1405Z.json`
- `postpin-evidence-size-scan-observation-2026-12-18T1405Z.json`
- `fleet-throughput-snapshot-merge-conscious-2026-12-18T1345Z.json`
- `evidence-quality-compact-summary-2026-12-18T1346Z.json`
- `metric-daily-report-local-output-2026-12-18T1346Z.stdout.gz`
- `metric-daily-report-local-output-2026-12-18T1346Z.md`

This supplement is evidence analysis only. It is not a certification verdict, not a CTO adjudication, not a binding-run witness, not a review of product code, and not authorization to mutate validation or product surfaces.
