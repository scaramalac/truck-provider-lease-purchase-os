# Data Analyst additive supplement — first binding-run closure, throughput, evidence quality, and CO matrix

Lane: data-analyst
Date: 2026-12-18
Canon correction pin: `1b71c3396a32da3379afae182555a8b6ca21a7dd`
Throughput/evidence-quality measurement pin: `8e2750ebafcaa6dc6c654866d86d9bc6ad82377e`
Authority: analytical evidence only; not certification, binding acceptance, rerun authorization, production authorization, or a CTO satisfaction register.

## Executive summary

1. **The first binding execution in program history completed end-to-end, and it failed honestly.** Run `2b470085-0d41-4139-9447-32e9ccd79273` executed at exact pin `4d5fb191`; the validator verdict is FAIL with 49 findings. This is machinery-positive and certification-negative at the same time.
2. **Independent verification sharpens the result.** Alva verifies journal-chain, pin, compositional identity, and provisioning freshness. The initial 2/48 harness-drift measurement is now corrected as a CRLF checkout artifact, while the mid-run untracked emitter introduction remains genuine drift and the Windows `autocrlf=input` machine-witness gap stands. Emitter review is adversarially split: Security PASSes outer guards, but Arman FAILs binding reliance after adversarial reproduction; repair and re-review are required.
3. **CTO has closed two major adjudications.** GM-R3 auditor construction is permanently construction-deferred; no v4 is authorized, and the exact-tree audit at the pin is the permanent compensating control. CIG-004 is a real historical gate defect but certification-immaterial at the pin because exact-final-commit validation is the load-bearing control.
4. **A new post-pin canon policy failure exists.** `npm run scan:evidence-artifacts --silent` fails at integration canon because `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json` is 570,849 bytes of raw JSON evidence, over the 500,000-byte policy. Binary screenshots are scanner-exempt by design; this JSON file is not.
5. **Throughput remains evidence-dominated.** Rolling 24h at the measurement pin: 1,275 reachable commits, 53.12/hour; 1,172 non-merge production commits, 48.83/hour; 103 merge artifacts; 1,140 evidence-only production commits, 97.3% of production.
6. **CO classifications remain unchanged.** No CO is fully satisfied: 0 satisfied, 9 verified-gap, 1 current-horizon inapplicable, 10 blocked. CO20 changes shape from “binding execution incomplete” to “first binding execution complete but failed acceptance.”
7. **Metric/coordination machinery has a freshness defect.** The pr-shepherd heartbeat correctly reports binding completion, but the same commit’s convergence tracker still says the pin is not yet valid and A2 remains open, and it references two nonexistent CTO artifact paths. Fresh timestamps are not semantic freshness.

## Binding run 1: exact result

Primary package: `lane-evidence/atlas/binding-rc-run-2b470085/`; closure record sha256 `5fa6e730c9ebfc3414a3b1331356becc6d9a2b865149a6b7db0a90dbb54e3ac3`; rollup validation sha256 `b74906edbea41d709b9616473cbabcc44caa5f10b9f7c490dc6be981e3a9bba7`.

Machine-positive axes:

- exact pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`;
- compositional database `lease_purchase_os_rc_4d5fb191_2b4700850d41`;
- migrations 244/244 through `0248_posting_batches_source_unique_constraint_rename.sql`;
- 9/9 drivers complete in canonical order with G12 last;
- 52 script records / 54 outputs / 89 artifacts assembled;
- 242 artifacts recomputed by the validator;
- boundary, secrets, host, production, credential, schema, freeze, server, subjects, inventory, negatives, waivers, and manifest families pass.

Validator-negative axes:

| family | findings | analytical meaning |
|---|---:|---|
| R24-G12 | 23 | request-id correlation and export boundary wording; mostly matches known-open G12 capture adjudication |
| R24-ASSERTIONS | 13 | applicable EG gates missing `g14_cross_reference`; actionable probe-execution residue |
| R24-HARNESS | 7 | harness pin/hash-listing/canon-input contract gaps; independent of the corrected drift measurement |
| R24-CI-GATE | 4 | CIG-004 chain-coverage finding; CTO now adjudicates gate defect certification-immaterial at pin |
| R24-DB | 1 | quarantine-vs-destruction schema expectation |
| R24-RECORDS | 1 | UAT-G14 timestamp shape |

The correct management wording is **not** “binding failed therefore program regressed.” It is: the machinery finally executed reality end-to-end and produced an honest enumerable failure surface. Certification is now an enumeration/disposition problem, but it is still unresolved.

## Independent verification synthesis

Data artifact: `binding-run1-independent-verification-synthesis-2026-12-18T1032Z.json`.

Consensus:

- Alva independently PASSed 16/16 freeze-journal hash-chain entries, pin exactness, compositional identity, and provisioning freshness.
- Harness-drift measurement is corrected and narrowed: the two initially mismatched shell files are hash-identical between pin blob and run-used bytes; the mismatch came from CRLF-mutated checkout comparison. The genuine drift event is the disclosed mid-run untracked emitter introduction. R24-HARNESS pin/hash-listing findings still stand independently.
- Angel independently confirms the pin-mandatory CRLF provenance restriction gap: outputs are Windows-produced and neither the journal nor provenance machine-witnesses `core.autocrlf=input`.
- Security independently PASSed `emit-environment-attestation.mjs` outer guards with observations, but Arman’s second-lane review FAILed binding reliance: `negativeStartupProbesPassed` lacks same-run negative-probe execution evidence, controlled-credential evidence is transplanted from an ephemeral attestation server, a forged/minimal source artifact emits rc=0, output overwrite is non-atomic, and process identity is not bound to host/port. For conjunctive certification machinery, the FAIL controls until repair and re-review.
- Release Tester’s G14 analysis shows the repaired control is non-vacuous and correctly bounded: 13 applicable gates flagged, zero false positives, and 7/20 applicable gates already carried the required assertion.
- QA’s hallucination-vector audit confirms the central lesson: the environment-attestation artifact existed in rehearsal fixtures before any real emitter existed. Fixture/producer circular agreement is now an empirically observed hallucination class, not a hypothetical.

Caution on disagreement is now partly self-corrected: Viktor’s cycle-45 artifact marked CRLF/provenance PASS because published blobs are LF-clean, but cycle-46 explicitly corrects that as too generous on the machine-witness axis. The converged position is: blobs may be LF-clean, yet `autocrlf=input` enforcement is still not machine-evidenced in the execution record.

Avatar adds a portal-scope boundary result: the management-session portal capture is correct fail-closed boundary evidence, but contractor-session portal journeys (`/portal/agreements`, election signing, settlement viewing, dispute submission) have no binding-environment captures. Rerun disposition must either include those probes or explicitly accept separately provenanced lane-executed portal evidence.

## Post-closure correction and restriction consolidation

Two additional canon items materially sharpen the analysis:

1. Atlas’s drift correction shows that the two non-emitter “mismatched” harness files were never drifted at canonical bytes; the measurement compared CRLF-mutated checkout bytes. This is a useful positive correction and a direct demonstration of the CRLF measurement hazard. It does not cure the missing autocrlf execution-record witness, the mid-run emitter introduction, or the R24-HARNESS pin/hash-listing findings.
2. Noe’s pin-claim restrictions draft v4 consolidates permanent GM-R3 restrictions, op14 exclusion, CRLF provenance, binding-run FAIL status, CIG-004 honest negative evidence, composition gates, V5 oracle restrictions, and legal/canon restrictions. It is high-value coordination input but explicitly not a pin record or certification authority.

## GM-R3 and CIG-004 adjudications

CTO ruling sha256 `57b07c89db3d996201c259b071e68dd22e1d7983a00f8445fc887a932b18acc2`.

GM-R3:

- construction class closed as permanently construction-deferred;
- no v4 implementation cycle authorized;
- exact-tree audit at the pin is the permanent compensating certification mechanism;
- the restriction remains verbatim in the pin record.

Management interpretation: this is restriction discipline, not satisfaction of the generalized arrangement-matrix auditor objective.

CIG-004:

- real historical gate defect: merge-push diff semantics diverged from retrospective validator reconstruction;
- certification-immaterial at the pin because exact final commit validation re-ran the load-bearing gates;
- FAIL remains permanently in the machine record;
- merge-push diff semantics repair is a fast-follow batch-channel item.

## New evidence-policy failure at current canon

Data artifact: `postpin-evidence-size-scan-observation-2026-12-18T1024Z.json`.

Observed command independently reproduced at canon `378c1068` and `54ca24ad`; the file remains present at the `1b71c339` canon-correction pin:

```text
npm run scan:evidence-artifacts --silent
exit 1
lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json: oversize-raw-evidence: 570849 bytes sha256=a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d
```

Analysis:

- The policy limit is 500,000 bytes.
- The scanner intentionally exempts valid compressed artifacts and binary visual evidence; the large PNG screenshots are therefore not automatically violations.
- `ci-gate-evidence.json` is a raw JSON text artifact and is policy-relevant.
- This does **not** invalidate the pin or binding execution by itself. It does mean current post-pin integration canon is red under a repository evidence-policy scanner until routed/dispositioned.

## Rolling throughput at `8e2750eb`

Data artifact: `fleet-throughput-snapshot-merge-conscious-2026-12-18T1029Z.json`.

Window: rolling 24h ending 2026-12-18T10:29:02Z.

| measure | count | rate/share |
|---|---:|---:|
| reachable commits | 1,275 | 53.12/hour |
| non-merge production commits | 1,172 | 48.83/hour |
| merge/synchronization artifacts | 103 | 8.1% of reachable |
| evidence-only non-merge commits | 1,140 | 97.3% of production; 89.4% of all reachable |
| mixed product+evidence non-merge commits | 18 | 1.5% of production |
| product-or-repo-only non-merge commits | 14 | 1.2% of production |

Top ownership-attributed non-merge lanes: noe 211, swarm-bot 135, pluto 105, ci-doctor 42, ariel 39, security-reviewer 35, code-reaper 34, metric 34, gino 33, atlas 32.

Methodological correction: prior snapshots used subject-intent attribution, so noe-authored coordination requests addressed to CTO/release-tester were sometimes counted as CTO/release-tester velocity. The new artifact preserves both views: `nonMergeLaneCountsOwnershipAttributed` is primary; `legacySubjectAttributedLaneCounts` is included for comparability. Totals and evidence/product classifications are unchanged; only lane attribution improves.

The 09:00Z hour contains 94 non-merge production commits (91 evidence-only), reflecting pin ratification, binding execution, independent verification, and adjudication evidence. This is certification-coordination throughput, not product implementation throughput.

## Evidence quality at `8e2750eb`

Data artifact: `evidence-quality-compact-summary-2026-12-18T1029Z.json`.

Rolling scan covers 1,592 unique added lane-evidence files:

| class | count | share |
|---|---:|---:|
| tier-A high mechanical density | 1,132 | 71.1% |
| tier-C single-anchor | 251 | 15.8% |
| tier-B anchored-or-reproducible | 122 | 7.7% |
| binary capture | 34 | 2.1% |
| operational heartbeat | 37 | 2.3% |
| tier-D narrative-only | 16 | 1.0% |

Flags: 382 files contain moving-reference terms; 43 contain literal backslash-r text; 43 contain raw CR bytes. After separating binary/compressed files, the meaningful text-provenance count remains **10 text files with actual CR bytes**.

Oversize heuristic flags 12 files, but 11 are binary screenshots that the repository scanner intentionally exempts when valid binary content is proven. The policy-relevant oversize text artifact is the `ci-gate-evidence.json` finding described above.

Timestamp discipline is still weak. Examples: Atlas’s closure record says “~11:20 UTC” in a commit made at 10:00:29Z; QA’s fixture audit declares 10:25Z in a commit made at 10:14:13Z; Avatar’s trigger-6 artifact declares 11:50Z in a commit made at 10:28:59Z. These do not invalidate the underlying machine artifacts, but they reinforce that human prose timestamps are weak evidence compared with committed journals.

## CO01–CO20 matrix delta

Data artifact: `co01-20-binding-closure-delta-2026-12-18T1032Z.json`.

Classification remains:

- satisfied: 0
- verified-gap: 9 — CO01–CO04, CO06–CO10
- current-horizon inapplicable: 1 — CO05
- blocked: 10 — CO11–CO20

Important updates:

- **CO06:** Dana’s tranche is complete but explicitly records canon FAIL / implementation incomplete. Narrow deterministic performance/evidence controls pass; the eight-part business-health index, exact canonical example, intercompany elimination, recognized-versus-cash reconciliation, export/API/UI equality, stale-source display, unified evidence drawer, analytics/AI resilience, measured restore evidence, and tabletop matrix remain absent or unproven.
- **CO15:** still blocked. Pin ratification plus first binding execution are strong consolidation-process evidence but do not satisfy the broader baseline-consolidation/hybrid-authority objective.
- **CO20:** still blocked. The blocker is no longer “binding run has not executed”; it is “binding run executed and failed acceptance, rerun requirements are open, external counsel/CPA evidence remains absent, and no production authorization exists.”
- **GM-R3-dependent objectives:** permanent construction-deferred status does not close the underlying generalized-auditor objective. It makes the exact-tree compensating control the certification mechanism.

## Metric-lane coordination implications

Metric machinery should represent at least these distinct states:

1. `bindingRun1.execution = COMPLETE`
2. `bindingRun1.validator = FAIL_49`
3. `bindingRun1.certificationReliance = NONE`
4. `bindingRerun.required = TRUE_AFTER_DISPOSITIONS`
5. `provenance.autocrlfMachineWitness = MISSING`
6. `harness.prePinnedDriftControl = MISSING_OR_FAILED`
7. `environmentEmitter.review = SECURITY_PASS_PLUS_ARMAN_FAIL_REPAIR_REQUIRED`
8. `gmr3.constructionClass = PERMANENTLY_CONSTRUCTION_DEFERRED`
9. `cig004.materiality = CERTIFICATION_IMMATERIAL_GATE_DEFECT_FAST_FOLLOW`
10. `portal.contractorSessionBindingCoverage = ABSENT_PENDING_RERUN_DISPOSITION`
11. `evidencePolicy.sizeScan = FAIL_AT_CURRENT_CANON`
12. `co.register = STILL_UNCONFIGURED`

The pr-shepherd convergence tracker demonstrates why these cannot be inferred from timestamps or heartbeat prose: it is freshly generated but semantically stale, and it references nonexistent CTO artifact paths. Metric’s own 10:17Z heartbeat also says “binding runs 1+2 complete — honest FAIL 49 both,” but canon supports one complete binding run plus one pre-provisioning voided attempt, not two complete runs. Noe’s pin-restrictions draft v4 is a useful consolidated drafting aid, but remains non-authoritative. Metric machinery should validate artifact existence, semantic state transitions, run identity semantics, and canonical pin references before emitting management-report rows.

## Input artifacts

- `binding-run1-independent-verification-synthesis-2026-12-18T1032Z.json`
- `co01-20-binding-closure-delta-2026-12-18T1032Z.json`
- `fleet-throughput-snapshot-merge-conscious-2026-12-18T1029Z.json`
- `evidence-quality-compact-summary-2026-12-18T1029Z.json`
- `postpin-evidence-size-scan-observation-2026-12-18T1024Z.json`

## Boundary

This supplement is additive analytical evidence. It does not certify the binding run, authorize a rerun, close exact-pack gaps, adjudicate validator findings, authorize production, or close any CO. Later CTO/binding canon may supersede time-pinned statements here.
