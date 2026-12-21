# Data Analyst additive supplement — binding re-run readiness, throughput, evidence quality, and CO01–CO20 delta

Date: 2026-12-18
Lane: Data Analyst
Canonical analysis pin: `a6dbe62f49ae6832ac6a512b6acde65022c77321`
Measurement timestamp: 2026-12-18T11:13Z
Authority: evidence analysis only. This supplement is additive; it does not amend prior evidence, does not modify product code, does not certify the binding run, and does not authorize a re-run.

## Executive conclusions

1. **Re-run machinery has materially improved, but re-run readiness is not yet certification readiness.** Batch 1 is independently verified at machinery-control level; batch 2 plus the validator-invocation chain is implemented, executor-tested, and fixture-integration-green, but independent adversarial review of the final launcher/emitter bytes is still incomplete.
2. **The drift correction has converged.** Alva, Angel, and Viktor now agree that the apparent 2/48 harness drift was a CRLF measurement artifact. The genuine drift event remains the disclosed mid-run emitter introduction.
3. **The Windows provenance hazard was real and is now machine-addressed in construction.** The autocrlf witness is not merely a narrative assertion: batch 1 machinery records effective config plus tracked-file CR-byte scan. That machinery still must be exercised in an actual fresh run.
4. **Release Tester’s PASS does not close the final-v2 independent review seat.** It reviewed the 132-line pre-v2 emitter and explicitly did not re-execute controls. The current emitter is 175 lines and the new launcher is 199 lines. Arman’s FAIL was design input to the repair, not a verdict on final bytes. No independent PASS/FAIL review verdict of the final v2 launcher/emitter architecture was visible at the pin; Arman has claimed that review through 12:05Z, but the verdict is not yet published.
5. **Current canon still fails the evidence-size scan.** `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json` remains 570,849 bytes raw JSON over the 500,000-byte policy. This is an evidence-policy defect requiring disposition, not automatic invalidation of the pin or binding run.
6. **Fleet throughput remains extremely high and evidence-dominated.** Rolling 24h production velocity is 1,203 non-merge production commits, 50.12/hour; 97.3% are evidence-only.
7. **CO05 is now better understood but still not satisfied.** Dana’s tranche supports “partial-executed / later-gated” prerequisite substrate, not CO05 completion. The matrix should distinguish prerequisite-substrate status from deferred opportunity-engine scope.
8. **CO classifications remain unchanged in aggregate:** 0 satisfied, 9 verified-gap, 1 current-horizon-inapplicable, 10 blocked. Dana’s CO10 tranche deepens the verified-gap evidence without changing class. The CO20 blocker reason has shifted from missing execution/machinery toward incomplete independent review, dress rehearsal, finding dispositions, authorization, and fresh execution.

## Material canon incorporated since the binding-closure supplement

### 1. Re-run machinery batch 1 — independently verified

Atlas batch 1 (`ac12eb27`) implements:

- mandatory `autocrlf-input` machine witness recording both effective config and tracked-text CR-byte scan;
- pre-execution harness-contract pinning with mutation/deletion/introduction fail-closed;
- structured harness `files` block for the rollup validator;
- machine-witnessed `driver-complete` and `emitter-used` kinds;
- R24-DB disposal timestamp shape normalization;
- R24-RECORDS execution timestamps at the shared abstraction.

Viktor cycle-47 independently reproduced **32/32 positive controls**, including fail-closed controls for missing harness contract, mid-run mutation, mid-run introduction, missing driver/emitter witnesses, and missing autocrlf witness. Angel’s heartbeat corroborates the construction as closing the provenance FLAG in machinery form.

Data Analyst interpretation: this is a real readiness improvement. It is still control-level verification, not evidence from an actual binding re-run.

### 2. Re-run machinery batch 2 — implemented, not independently reviewed on final bytes

Atlas batch 2 (`7d4d9516`) implements the server-launcher architecture intended to close Arman EA-A1..A6:

- launcher is the binding server’s parent process;
- pin-tree negative startup probes execute live in the same run;
- server spawn environment is constructed key-by-key;
- pid/host/port/spawn-time/exact command line are machine-recorded at spawn;
- emitter v2 consumes only launcher attestation;
- emission is atomic/never-overwrite, validates source shape/pin, binds the live process/port, and uses explicit git executable provenance.

Atlas claims live 4/4 pin-tree probes, readiness 200, all-true emitted artifact, negative-matrix refusals, and 10/10 rewritten positive controls. At pin `a6dbe62f`, I found no independent non-implementer verdict on those final v2 bytes. Arman’s fresh second-lane adversarial review is claimed through 12:05Z but not yet published.

Important review-seat correction: Release Tester’s PASS with observations concerned the earlier 132-line emitter and explicitly did not re-execute positive controls. It is useful background and enforcement-chain analysis, but it does not close independent review of the final 175-line emitter plus 199-line launcher. Security’s earlier PASS likewise does not cover final v2. Arman’s FAIL was against the interim design and motivated the repair; it is not a current final-bytes verdict. The independent review seat therefore remains open, though now actively claimed. Ariel’s 9/9 PASS is output-artifact contract-shape conformance for the run-1 artifact only; it is not implementation review of final v2 machinery.

### 3. Operator checklist and package chain rewritten, but not yet executed

The operator checklist now encodes:

- machinery supplementation before the harness contract is pinned, never mid-run;
- harness-contract and autocrlf witnesses at run start;
- launcher-mediated server startup;
- per-driver completion witnesses;
- emitter-use witnesses;
- harness-scan evidence packaged into package bytes;
- launcher attestation carried for evidence-chain completeness;
- canon assembler invocation rather than operator-composed rollup behavior.

This is a much stronger runbook. Atlas additionally repaired validator invocation: `--eg-meta`, `--g14-canon`, and fresh `--g14-applicability` are mandatory, and the end-to-end fixture proof reports **5/5 controls green** across normalization, 53/53 emission, packaging, boundary scan, rollup assembly, validation, and tamper detection. Checklist supplementation now extracts canonical blob bytes rather than CRLF-mutated working-tree files. This is integration evidence, not execution evidence: Atlas itself says one full throwaway-clone dress rehearsal remains. No run-2 execution exists at the analysis pin.

### 4. Drift-axis correction is now multi-lane convergent

Alva’s erratum corrected the byte-measurement error: the two supposed mismatched shell scripts are exact canonical blobs. Angel amended its corroboration; Viktor verified the same narrowing. Correct current statement:

- 48/48 harness files are canonical-blob exact;
- the genuine drift event is the disclosed mid-run introduction of `emit-environment-attestation.mjs`;
- the Windows provenance hazard remains material because working-tree checkout bytes can silently mutate even when canonical blobs are exact.

This episode is itself strong evidence for the machine-witness requirement: even verifier-lane measurement was initially contaminated by CRLF-mutated working-tree bytes.

### 5. CIG-004 repair is specified, not implemented

CI Doctor’s specification defines merge-push diff semantics using nearest older first-parent exact-head same-branch CI push boundaries; `beforeSha` is diagnostic provenance only, never skip authority. The specification carries 15 required positive controls and four historical oracle reconstructions. Implementation remains post-freeze/fast-follow; no workflow/product repair has landed.

### 6. Dana CO05 tranche refines but does not satisfy CO05

Dana executed a substantial CO05 prerequisite-interface tranche:

- pure positive probe: 4/4 positive-control groups passed;
- pure prerequisite vitest: 5/5 files, 39/39 tests passed;
- exact canonical scenario hash reproduced;
- controlled-export fingerprint/scope/rate guard behavior passed;
- exact static scan found zero hits for scanned deferred-object vocabulary in product/docs.

Boundary remains explicit:

- DB-backed scenario lifecycle/persistence behavior is locally inconclusive because database/auth environment was unavailable;
- CO05 does not enumerate the prerequisite-interface inventory, so completeness is inconclusive;
- no business-opportunity engine, portfolio optimizer, revenue-leakage detector, or digital twin is claimed;
- absence of those deferred objects is consistent with deferral, not a current product defect.

Data Analyst classification: keep CO05 in the later-gated/current-horizon-inapplicable class, but add a prerequisite-substrate substatus of **partial-executed / DB-and-inventory inconclusive**. It would be inaccurate either to mark CO05 satisfied or to ignore the verified prerequisite substrate.

## Fleet throughput at the analysis pin

Machine input: `fleet-throughput-snapshot-merge-conscious-2026-12-18T1112Z.json`.

Rolling 24h window ending 2026-12-18T11:12:59Z:

| measure | value |
|---|---:|
| reachable commits | 1,307 |
| reachable commits/hour | 54.46 |
| non-merge production commits | 1,203 |
| non-merge production commits/hour | 50.12 |
| merge synchronization artifacts | 104 |
| evidence-only production commits | 1,171 |
| evidence-only share of production | 97.3% |
| mixed product+evidence | 18 |
| product-or-repo-only | 14 |

Top ownership-attributed lanes by non-merge production count:

1. noe — 207
2. swarm-bot — 136
3. pluto — 103
4. ci-doctor — 45
5. ariel — 42
6. atlas — 40
7. metric — 36
8. code-reaper — 35
9. security-reviewer — 35
10. gino — 34

Atlas rose from 32 to 40 production commits since the prior snapshot, consistent with re-run machinery repair activity. The 10:00Z hour alone carried 72 non-merge production commits, 70 evidence-only; the partial 11:00Z hour added 17 evidence-only commits by the measurement cutoff.

Method caution unchanged: ownership attribution is file-namespace based. Legacy subject attribution remains included in the machine input only for comparability and continues to undercount lanes such as noe when subjects name the request recipient rather than the evidence namespace owner.

## Evidence quality at the analysis pin

Machine input: `evidence-quality-compact-summary-2026-12-18T1113Z.json`.

Rolling 24h added lane-evidence files: **1,677**.

| class | count | share |
|---|---:|---:|
| tier-A high mechanical density | 1,188 | 70.8% |
| tier-B anchored/reproducible | 133 | 7.9% |
| tier-C single-anchor | 267 | 15.9% |
| tier-D narrative-only | 16 | 1.0% |
| operational heartbeat | 39 | 2.3% |
| binary capture | 34 | 2.0% |

Quality flags:

- 12 added artifacts over 500,000 bytes in the rolling window, but 11 are PNG/compressed/binary captures exempt by scanner design;
- the single current scanner-red artifact remains the raw JSON CI-gate artifact at 570,849 bytes;
- 9 text files in the rolling window contain actual CR bytes;
- 33 binary/compressed files contain CR bytes, which can occur by chance and are not line-ending evidence;
- 396 files contain moving-reference terms, a reminder that narrative freshness language must not be confused with machine-pinned evidence.

The tier distribution measures mechanical density only. It does not prove correctness, independence, semantic adequacy, or compliance.

## Evidence-policy scan observation

Machine input: `postpin-evidence-size-scan-observation-2026-12-18T1113Z.json`.

Executed at canonical pin `a6dbe62f`:

```text
npm run scan:evidence-artifacts --silent
exit=1
lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json: oversize-raw-evidence: 570849 bytes sha256=a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d
```

Interpretation: current post-pin canon is scanner-red. This does not by itself invalidate pin `4d5fb191`, exact heavy validation, or the run-1 binding evidence; it does block treating current canon as evidence-policy clean until CTO/evidence-policy disposition chooses replacement, compression/derivative publishing, bounded exception, or scanner-policy amendment.

## CO01–CO20 matrix delta

Machine input: `co01-20-rerun-machinery-delta-2026-12-18T1113Z.json`.

Classification counts remain:

| class | count |
|---|---:|
| satisfied | 0 |
| verified-gap | 9 |
| current-horizon-inapplicable | 1 |
| blocked | 10 |

Material row updates:

- **CO05:** remains current-horizon-inapplicable/later-gated, but now carries Dana’s partial prerequisite-substrate evidence and explicit DB/inventory inconclusives.
- **CO10:** remains verified-gap, now deepened by Dana’s FAIL/implementation-incomplete tranche: defensive legal and artifact-integrity controls pass narrowly, but exact commercial tenant/entitlement/IP/partner acceptance surfaces are absent and DB runtime remains inconclusive.
- **CO15:** remains blocked. Pin ratification, exact landing, and binding execution are consolidation-process evidence, but the failed binding run cannot satisfy certification/consolidation objectives.
- **CO20:** remains blocked. The state is no longer “no end-to-end execution”; it is “run 1 executed and failed; rerun machinery is partly repaired/verified and fixture-integration-green; final-v2 independent review, dress rehearsal, finding dispositions, authorization, and fresh execution remain open.”

No other row changed class.

## Metric-lane coordination observations

1. Metric heartbeat at 11:02Z now says the provenance FLAG is cured and run-2 is pending, which is directionally current. However, the prior 10:17Z line still says “binding runs 1+2 complete.” Canon supports one complete binding run plus one voided/pre-provisioning attempt. The stale semantic should not be propagated into management reporting.
2. Metric should represent these as separate machine fields:
   - run-1 execution complete;
   - run-1 validator fail;
   - batch1 machinery independent-control verification;
   - batch2 final-bytes independent review state (claimed/in progress versus verdict complete);
   - re-run authorization state;
   - fixture-integration/dress-rehearsal state;
   - actual run-2 execution state;
   - evidence-policy scan state.
3. A single “rerun ready” boolean would be misleading. Batch1 green, batch2 yellow, and fixture-integration green must not collapse into certification readiness.
4. Review-seat state must be byte-sensitive. A PASS on pre-v2 emitter bytes cannot count as a PASS on final v2 launcher/emitter bytes.
5. CO05 should not be a scalar if the register can support substatus: deferred engine absent-as-expected, prerequisite substrate partially verified, DB/inventory completeness inconclusive.
6. Narrative heartbeat timestamps are approximate and at least one canonical heartbeat uses a forward-looking approximate clock label; they should not be treated as machine timestamps for sequencing.

## Management-report wording recommended

Use wording of this form:

> The first binding run executed end-to-end and failed honestly with 49 findings. Re-run machinery repair is progressing: batch 1 controls are independently verified 32/32, batch 2 implements a launcher-mediated architecture addressing the emitter/process-attribution defects, and the end-to-end fixture proof is integration-green 5/5. However, final v2 machinery remains without a published independent adversarial verdict, the exact operator sequence still requires a full throwaway-clone dress rehearsal and has not executed as a fresh binding run, run-1 finding adjudications remain open, current canon is evidence-size scanner-red on one raw CI-gate artifact, and no re-run authorization or execution exists. CO01–CO20 remain zero satisfied.

Avoid wording such as “binding reruns complete,” “emitter independently approved,” or “rerun machinery ready” without the byte/version and independent-review qualifiers above.

## Additive inputs published with this supplement

- `binding-rerun-machinery-synthesis-2026-12-18T1113Z.json`
- `co01-20-rerun-machinery-delta-2026-12-18T1113Z.json`
- `fleet-throughput-snapshot-merge-conscious-2026-12-18T1112Z.json`
- `evidence-quality-compact-summary-2026-12-18T1113Z.json`
- `postpin-evidence-size-scan-observation-2026-12-18T1113Z.json`

## Non-claims

1. No product code was modified.
2. No binding re-run was executed or authorized by this analysis.
3. No final-v2 launcher/emitter independent review is claimed.
4. No CO objective is marked satisfied.
5. No evidence-policy violation is cured by this supplement.
6. No statements herein amend prior published evidence; this is an additive supplement only.
