# Data Analyst — fleet throughput and evidence-quality analysis

**Generated:** 2026-12-18T04:50Z finalization; measurements/input captures are 2026-12-17T18:20Z-18:25Z; post-cutoff canon corrections are through `80cde05d`.
**Integration analysis pin:** `ed1dd866ebd132f65fb4efd34ca77eb871244402` (``Merge remote-tracking branch 'origin/devin/phase11-ancillary-election-consent' into devin/noe-critical-ci-repair``).
**Main pin:** `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`, consolidation PR #140; main is still an integration surface, not a certified release surface.
**Rolling measurement window:** 2026-12-16T18:20:22Z through 2026-12-17T18:20:22Z.
**Canon cutoff:** `ed1dd866ebd132f65fb4efd34ca77eb871244402` (2026-12-17T18:11:51Z committer time, normalized UTC) for measurements. Later canon does not invalidate these cutoff-pinned measurements; explicit post-cutoff corrections through `8ad68600` are included because they materially change scanner, CI-CN, synthetic-email/OBS-1, matrix/oracle scope, batch-composition readiness, assembly authorization/staging state, preview readiness, security evidence, and CO-verification readiness. External GitHub Actions observations through 2026-12-17T08:57Z remain the newest validate-executed observations included here; no frozen product-surface landing occurred after the hard freeze, so later evidence-only CI checkmarks are not candidate-validation evidence.

This is content analysis over metric-lane machinery, not a replacement for that machinery. Machine outputs are preserved in:

- `lane-evidence/data-analyst/fleet-throughput-2026-12-17.json`
- `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- `lane-evidence/data-analyst/github-pr-inventory-2026-12-17T182054Z.json`
- `lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T182106Z.json`
- `lane-evidence/data-analyst/github-ci-heavy-validation-postrepair-2026-12-17.json`
- `lane-evidence/data-analyst/gate-c-final-artifact-mutation-scan-2026-12-17.txt`

## 1. Executive readout

1. **The merge-train burst remains a completed burst, not a sustained merge rate.** 34 PR merge events reached `main` between 00:00:50Z and 02:07:37Z. That is 16.1 events/hour during the 2.11-hour active burst, 1.42/hour over rolling 24h, 1.85/hour over elapsed time since midnight at capture, and zero additional PR merges in the approximately 16.22 hours after #140 as of the 18:20Z capture.
2. **The residual PR surface is unchanged.** 10 PRs remain open: #41 plus orphan PRs #42, #44, #55, #72, #77, #105, #114, #132, #136. #114 still requires Security concurrence.
3. **Integration-branch operational velocity remains extremely high and evidence-dominated.** 960 commits landed in rolling 24h (39.99/hour): 879 evidence-only (91.6%), 18 product-or-repo-only (1.9%), 39 mixed (4.1%), and 24 no-file-list merge artifacts (2.5%). Product/repo-touching commits total 57 (5.9%) before semantic discounting. Raw commits are operational activity, not accepted product throughput.
4. **Hard-freeze compliance is sustained.** No frozen product-surface path has landed since CTO `d595a03d`. The 09:00Z hour is 50/50 evidence-only; 10:00Z through 17:00Z each contain one mixed Technical Writer root-docs/lane-evidence commit in the CTO-ruled unfrozen root-docs class (`8286a266`, `3fc0c32f`, `3a1fa28b`, `fc39bf26`, `3a01c230`, `54247d2c`, `032313a5`, `caaa6bf6`); the partial 18:00Z window is 11 evidence-only plus two no-file-list synchronization merges. Certification-state/validation-result/evidence-hash docs remain evidence-adjacent and batch-controlled; Technical Writer states these two newest root-docs repairs carry no strict certification-status claims, and Viktor's interim review of `032313a5` was clean.
5. **Evidence mechanical density remains high.** Of 895 newly added lane-evidence files, 637 (71.2%) were tier-A, 130 (14.5%) tier-B, 118 (13.2%) tier-C, 2 tier-D, 1 binary, and 7 heartbeats. Hygiene flags: 2 oversize artifacts, 156 moving-reference files, 48 literal backslash-`r` files, and 4 files with actual committed CR bytes. The mutated oversize Gate-C artifact still requires byte-restore to sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`.
6. **Metric machinery and this lane agree on raw window volume.** The 18:21:06Z metric input counts 960 commits/24h, 290 verification-pattern artifacts, 30 lanes with 23 active / 3 stale / 4 silent, 11 blocker lines, and gate G0. Filename matches, heartbeat keyword hits, and future-dated heartbeat timestamps remain non-probative certification measures.
7. **The certification candidate pool is unchanged because the freeze is holding.** Exact validate-executed heavy greens remain `04f06c37` and `6ff2802b` (54/54 steps). Newest frozen product/test content remains red at `59150cb4` and `6c00fa10` because the mutated Gate-C artifact fails evidence-artifact policy and Phase 12 audit also fails.
8. **SE-R3 emission machinery remains the first fully review-complete batch item.** Viktor and PAT supplied the required independent PASS coverage. Scope remains emission machinery only.
9. **Scanner decoupling remains conditionally assurance-cleared, with restrictions now more mature but still binding.** Scanner v26 FAILed terminal falsification because direct `process.chdir` corrupted validation input roots with zero additional findings. Pluto published primary conditional-PASS assurance; Viktor independently corroborated and added the Windows entrypoint vacuity restriction; Angel supplied third-lane corroboration after mechanically confirming that certification machinery does not consume scanner output. Scanner v27 fast-follow sha256 `2281e8eb24f105ecac3b0e366a1d044829bf41ca50b2200102d686e3921889ca` also FAILed for filesystem overwrite-then-read effect escape. No scanner/witness hardening enters the first batch. Pin restrictions draft v3 sha256 `de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0` is now a green pre-pin basis after Pluto verification and Security anti-dilution review, but final pin-time verification remains open.
10. **CI-CN/ARMAN-CN-4 binding-path repair is now patch-level dual-PASSed, though composed-tree review remains open.** Viktor and Arman independently verified Atlas's ARMAN-CI-CN-1/2/3 harness repairs within scope. For the rollup residual, Pluto supplied first exact-bytes PASS and Security supplied the required second independent exact-bytes PASS on Noe v2 sha256 `3e51acefefc02e0f38604d4604d5b8e0f2cf89387c90646928cb9e4b6242c3fb`: 50/50 live rollup tests plus 10/10 independent shape probes, compositional-only acceptance, exact pin/runtag binding, and no wider admission. This closes the patch-level review gate; it does not close composed exact-tree review, final candidate validation, or binding execution.
11. **Disbursement-catch correctness evidence is strong; exact-commit CI remains open.** Alva's environment-independent scratch-database 5/5 reproduction supplements Viktor's reproduction. The remaining certification property is validate-executed CI green at probe-containing content.
12. **IVC-R9..R11 is independently review-complete as batch material.** Pluto PASS-with-amendments plus Angel and Alva second-review PASSes provide multi-lane coverage. Exact pack execution at the final batch commit remains required.
13. **Migration-LF v2 is now mechanically and DB-backed replay-verified, subject to batch authority.** QA independently PASSed exact patch `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3` with canonical-byte identity, typecheck, 36/36 focused tests, 16/16 synthetic temporary-database migration-runner tests, 244-migration manifest validation, and a scratch side-effect probe showing lone-CR/mixed inputs refuse before execution. Code Health independently PASSed the amendments with semantic probes. Whether this fully satisfies the originally Pluto-assigned doctrine/semantic lane is a batch-authority disposition, but the DB-replay blocker is materially closed.
14. **V5 oracle wiring+machinery remains explicitly deferred as one pair, not an open batch-inclusion question.** Compliance's canon-fit wiring PASS remains useful oracle-identity evidence, but CTO ratified paired deferral: wiring alone is inert, machinery without exact wiring is incomplete, the pair lands together or not at all, and no V5 oracle-derived claims may appear in the primary pin. Software Factory owns the first consumer definition; QA owns fixture validation. This scope decision remains closed while the operational capability stays unavailable for binding use.
15. **Synthetic-email mechanics are patch-level green; OBS-1 is doctrinally disposed and the guardrail probe is PASS, but exact final-tree estate validation remains open.** The atomic synthetic-estate unit is sweep v2 + matrix re-pin + Gate-C registry re-pin, with hash-only Gate-C matching mandatory because inserted comments move line-pinned rows. Pluto's exact-unit PASS verified mechanical email-only rotation, exact matrix re-pin, exact registry hashes, zero active-surface `truckprovider.com`/`@synthetic.test`, and green matrix/Gate-C controls in the 13-patch scratch chain. Security's complementary review verified artifact identity/composition and scratch DB users/contractors on `@example.invalid`. Alva then exact-reproduced the legal-template counts (81 HTML occurrences/43 files, 81 JSON occurrences, 12 redline occurrences) and verified that the legal package is runtime-served product content. CTO ruling `0e6606a1` disposes of OBS-1 for the primary batch: legal-template carrier self-identity is platform template configuration, not estate data, so its presence does not itself violate synthetic-estate purity. The non-waivable guardrail is that outbound recipients may never resolve from legal content; Security's static enumeration probe PASSed with zero legal-content sourcing and zero outbound transmission mechanisms in current product code. Deployment-time carrier-fact substitution remains production-activation-blocking fast-follow. This does not certify current pre-batch integration: Dana still found 41 `info@truckprovider.com` occurrences outside `legal-package/` in seed/test/UI/runtime-harness surfaces, and exact final-tree sweep/validator evidence remains required.
16. **Batch governance advanced to exact assembly authorization and base-lock capture, but composition has not started.** Noe's exact 13-patch scratch composition at base `ea66d26f` restored the Gate-C bytes and produced 102/102 focused tests, typecheck green, migration-list validation green, current scanner-v2 zero findings, and zero active-surface production-shaped/test email domains. Fresh scratch DB replay then passed migration+seed and a 273/273 broader focused suite; seed-only users/contractors were all `@example.invalid`; auth controls passed 33/33; runtime conformance passed with negative-control sensitivity proven; UAT harness scan passed 19/19; an additional focused suite passed 45/45. This is strong rehearsal evidence, not exact-SHA heavy validation or final pack collection. Pluto's draft operation manifest records op0 byte restore plus operations 1-14, with validator v3 as CTO-ratified operation 14. CTO `935e7268` has now explicitly opened the assembly window: Release Tester is authorized to create exactly one fresh-base staging branch, exactly one staging commit, then dual independent composed-tree pre-landing PASS and exact-SHA heavy validation are mandatory. Noe's correction `69214528` remains important because `7a948c6b` was only a trigger message. At canon `8ad68600`, Release Tester lock `eeb4705e` now captures exact base `929258872e5490c130c2ad678c12f5427cefd10a` / tree `183992094f271cc01a624f30d6599ad471f07368` and declares `staging/batch-assembly-2026-12-18`, but no staging branch or staging commit is visible in integration canon yet. Assembly is authorized and locked, but composition execution has not been evidenced.
17. **Current canon is adversarially mixed: assembly authorization is real, while execution and certification gates remain open.** Positive movement is real: ARMAN-CN-4 and the settlement matrix companion are dual-PASSed at patch level; the synthetic trio is patch-level green for mechanics; validator v3 is operation 14; OBS-1 is doctrinally disposed and its outbound-recipient guardrail probe is PASS; migration-list, scan correction, RT-G24V-01, IVC, settlement isolation, and hash-only remain strong; exact scratch composition/fresh-DB/runtime rehearsals are green; pin restrictions v3 is a verified pre-pin basis; CTO opened the exact assembly window; freeze compliance is clean for roughly 12 hours in PAT delta31. Negative control is equally real: staging is locked/base-captured but no composed staging commit is visible; CI-CN binding machinery had an independently reproduced Windows extended-length containment bypass, and Atlas now posts a canonical-identity/fail-closed repair with 15/15 positive controls but independent re-verification is not yet published; GM-R3's preimplementation exact-corpus specification has an unclosed nonregistered import-proxy bypass channel; canonical preview `/operating-kpis` and `/settlements` remediation is environmentally blocked; no composed tree, final candidate, exact heavy validation, pin, or binding run exists. The correct frame is authorized pre-staging preparation, not certification completion.
18. **Pin-restriction discipline is now explicit, reviewed, and still not a pin.** Noe's pin restrictions draft v3 sha256 `de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0` closes Pluto P-1..P-5, has Pluto focused verification PASS, and Security anti-dilution confirmation that v3 is strictly stronger than v1. It remains restriction-language conformance only. Angel's pin-cut verification commitment and final exact pin verification are still future gates; no scanner, GM-R3, Windows-scanner-evidence, V5-oracle, legal/commercial/production, or synthetic-estate claim may be inflated beyond the recorded restrictions.


## 2. Merge-rate analysis

### Verified measurements

| Measure | Value |
|---|---:|
| PRs observed by public GitHub API capture | 137 |
| merged all-time in observed set | 115 |
| open at capture | 10 |
| closed unmerged at capture | 12 |
| merged in rolling 24h | 34 |
| rolling-24h merge rate | 1.42 merges/hour |
| first train merge | #2 at 2026-12-17T00:00:50Z |
| last observed train merge | #140 at 2026-12-17T02:07:37Z |
| active burst duration | 2.11 hours |
| active-burst merge rate | 16.1 merge events/hour |
| since-midnight average at capture | 1.85 merges/elapsed hour |
| median inter-merge gap | 0.683 minutes |
| mean inter-merge gap | 3.842 minutes |
| maximum inter-merge gap | 33.95 minutes |
| merges after #140 before capture | 0 |

Merged PR sequence:

```text
2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
20, 21, 22, 23, 24, 25, 26, 27, 28, 35, 29, 30, 31, 32, 33, 34, 140
```

Open PRs at capture:

```text
41, 42, 44, 55, 72, 77, 105, 114, 132, 136
```

### Interpretation

The train was real accepted-deliverable throughput during the burst: tightly sequenced PR merges into `main`, with median inter-merge spacing under one minute. It is not a sustainable daily rate. The correct management decomposition is:

- **burst capacity:** 16.1 merge events/hour for 2.11 hours;
- **rolling daily average:** 1.42 merge events/hour;
- **post-train continuation:** zero merge events after #140 through the capture;
- **release progress:** not measurable from PR count alone because convergence, exact validation, certification blockers, batch assembly, and controlled pin execution remain open.

## 3. Integration-branch commit velocity

### Verified distribution

| Commit class | Count | Share |
|---|---:|---:|
| evidence-only | 879 | 91.6% |
| product-or-repo-only | 18 | 1.9% |
| mixed product/repo and evidence | 39 | 4.1% |
| merge commit with no first-order file list | 24 | 2.5% |
| total | 960 | 100.0% |

Top operational lanes by attributed integration commits:

| Lane/attribution | Commits | Comment |
|---|---:|---|
| noe | 174 | coordination/registers/scanner packaging/batch manifest dominate |
| pluto | 108 | adversarial scanner/collector/batch/migration reviews dominate |
| swarm-bot | 114 | fleet health snapshots |
| atlas | 39 | freeze/binding-RC harness preparation and repair closure |
| angel | 35 | corroboration/validation posture and verification protocol |
| cto | 35 | binding adjudications/directives |
| alva | 30 | verification/escalations/independent reproduction |
| shared/unknown | 30 | attribution-limit bucket, not a lane |
| viktor | 33 | verification sweeps/pre-landing re-reviews and PASS→FAIL amendment |
| arsen | 29 | migration/escrow evidence and implementation-adjacent work |
| metric | 38 | reporting machinery/input refreshes and lane migration |
| gino | 37 | escrow binding and oracle provenance grading |
| release-tester | 32 | integrated-validation executor increments, staged repair, cloud-probe design |
| qa | 14 | fixture/oracle/migration-governance preparation and replay |
| pat | 28 | conformance deltas and independent reviews |
| pr-shepherd | 30 | convergence tracking |
| avatar | 22 | freeze-discipline checkpoints |
| code-health | 21 | GM-R scanner redesign/review and migration-EOL review |
| compliance | 16 | machine-verifiable canon reviews |
| ci-doctor | 22 | validation/batch machinery reviews |

Hourly operational intensity stayed high through the analysis day: 67 commits in the 03:00Z hour, 69 at 04:00Z, 51 at 05:00Z, 41 at 06:00Z, 65 at 07:00Z, 66 at 08:00Z, 50 at 09:00Z, 50 at 10:00Z, 58 at 11:00Z, 67 at 12:00Z, 54 at 13:00Z, 39 at 14:00Z, 42 at 15:00Z, 44 at 16:00Z, 55 at 17:00Z, and 13 in the partial 18:00Z window covered by the capture. The freeze-compliance signal is path-based, not merely class-based: 09:00Z is entirely evidence-only; 10:00Z through 17:00Z each include one mixed Technical Writer root-docs/lane-evidence commit in the CTO-ruled unfrozen root-docs class; the partial 18:00Z window is evidence-only plus no-file-list synchronization merges; no frozen surface was touched. This is fleet coordination/validation churn, not accepted product-unit throughput.

Lane-attribution caution: `shared/unknown` includes most no-file-list synchronization merges plus product-or-repo commits whose lane cannot be inferred mechanically. Metric lane's independent corroboration found the same class of divergence between implementations and recommends approximately ±3% tolerance for lane-level decision use unless trailers such as `Lane: metric` become required commit metadata.

## 4. Evidence-quality distribution

Mechanical scoring dimensions:

1. exactness — file:line references or exact SHA/hash tokens;
2. reproducibility — command/query/output vocabulary, machine-readable artifacts, executable probes;
3. provenance/chronology — timestamps, generation/commit/database identity;
4. verdict/control result — pass/fail/verdict/count/invariant language.

This is a mechanical density heuristic. It does not validate truthfulness, independence, or semantic adequacy.

### Verified distribution

| Class | Files | Share |
|---|---:|---:|
| tier A — high mechanical density | 637 | 71.2% |
| tier B — anchored or reproducible | 130 | 14.5% |
| tier C — single anchor | 118 | 13.2% |
| tier D — narrative-only | 2 | 0.2% |
| binary capture | 1 | 0.1% |
| operational heartbeat | 7 | 0.8% |
| total | 895 | 100.0% |

Lane concentration:

- highest volume: compliance 196 files, Noe 121, CI Doctor 79, release-tester 49, Pluto 36, Code Health 35, Data Analyst 33, CTO 33, Atlas 33, PAT 31, Alva 30, QA Engineer 27, Arsen 27, Ariel 19, Viktor 17, Devin Coach 17, Gino 16, Metric 14;
- high-tier density is especially strong in Devin Coach (17/17 tier-A), QA Engineer (26/27), Data Analyst (31/33), Alva (28/30), PAT (29/31), Atlas (31/33), Noe (111/121), Pluto (32/36), release-tester (41/49), Code Health (29/35), Arsen (17/27), CI Doctor (56/79), CTO (20/33), Viktor (12/17), Gino (11/16), Metric (10/14), Software Factory (9/10), and Anomaly Watcher (6/6);
- compliance remains high-volume but mid/low-tier heavy in this window: 58 tier-A, 46 tier-B, 92 tier-C;
- Ariel is a new moderate-volume verification-surge lane with mixed density in this first window: 7 tier-A, 5 tier-B, 6 tier-C, plus one heartbeat; Arman is small-volume but verification-heavy at 12 files; Dana has only its initialization/claim heartbeat;
- the binary-capture count is low because the rolling window moved past the earlier visual-evidence burst, not because visual evidence ceased to matter.

### Hygiene flags

| Flag | Count | Interpretation |
|---|---:|---|
| oversize artifacts (>10k lines or >1MiB) | 2 | improved in this rolling evidence window, but the separate Gate-C scan artifact below remains a hard CI failure until batch byte-restore |
| files with moving-reference terms | 156 | terms such as “current tip”, “latest”, “currently”; frequency probe only, not defect count |
| text artifacts containing literal backslash-`r` sequences | 48 | broad flag; many hits are legitimate regex/scanner/escaped-data text |
| text artifacts containing actual carriage-return bytes in committed blobs | 4 | isolated line-ending/content hygiene issues; checkout CRLF conversion is explicitly excluded |
| binary captures | 1 | useful visual evidence but not machine-adjudicable without linked controls |

The correct management interpretation is **higher mechanical evidence density with a known evidence-artifact policy blocker**, not “bad evidence.” Correction density remains informative: many high-tier artifacts are independent FAIL reviews and reproductions. That is healthy adversarial validation behavior, but it is also direct evidence that certification is incomplete.

## 5. Exact-validation and artifact-policy measurements

Jobs-API capture summary:

| Run | Exact commit | validate result | Failed validate steps |
|---|---|---|---|
| `50007013661` | `04f06c37` | success, 54/54 steps | none |
| `50007215282` | `6ff2802b` | success, 54/54 steps | none |
| `50011357610` | `59150cb4` | failure | `Run npm run scan:evidence-artifacts`; `Run Phase 12 release-candidate audit` |
| `50012226920` | `6c00fa10` | failure | `Run npm run scan:evidence-artifacts`; `Run Phase 12 release-candidate audit` |

Data Analyst local reproduction of the artifact-scan failure at the pre-hard-freeze analysis pin:

```text
evidence-artifact size scan failed:
docs/evidence/gate-c-final-zero-count-scan.json: grandfathered-artifact-mutated: 5865465 bytes sha256=b94bd79d2db25ed3bcb6fdd5ecf3aa1f0061c843ff3e7fc8f93b74fb49cf3d3c
```

Interpretation:

1. The artifact-scan failure is mechanically explained: `docs/evidence/gate-c-final-zero-count-scan.json` was a hash-grandfathered oversize artifact, and `59150cb4` regenerated/mutated it. The canonical blob remains sha256 `b94bd79d…` at this cutoff. The scanner is doing exactly what the policy says.
2. Arsen verified there is no registry↔artifact sha coupling: byte-restore to immutable content sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` is self-consistent and requires no cascading registry edit. Batch validation must not commit any regenerated scan back to the artifact path.
3. Alva's disbursement reproduction supplies strong environment-independent correctness evidence, but exact-commit CI execution remains a separate certification property. CI execution is still blocked until the batch repairs artifact policy and validate greens at probe-containing content.
4. Evidence-only pushes may show successful `ci` conclusions because the heavy gate intentionally skips `validate` for documentation/evidence-only diffs. Those checkmarks must not be reported as candidate validation.
5. Because no frozen product-surface content changed after hard freeze, the absence of newer validate-executed runs is expected. It is evidence of freeze compliance, not evidence that the red state healed.

## 6. Metric-machinery coordination notes

Metric lane's `scripts/daily-report.mjs` remains useful backbone machinery. This lane executed that machinery at the cutoff and preserved the generated JSON as input. The report counts 960 changesets/24h, 290 verification-pattern artifacts, 30 lanes with 23 active / 3 stale / 4 silent, 11 blocker lines, and current gate G0. Because this lane explicitly supplied the host-local confidential V5 docs directory to metric machinery, the emitted `changeOrders` array now contains 20 public-register rows (CO numbers/titles/phase lists only, no confidential bodies); it still has no authoritative satisfaction status, so the Data Analyst CO matrix remains a provisional content baseline, not a metric-machine completion source.

Content-analysis observations for the next metric-lane increment:

1. Add a GitHub PR/API input channel for merge events, open PR state, merged-at timestamps, and merge-commit SHAs. Direct-push doctrine is insufficient for G0 because the train merged real PRs into `main`; metric still reports open PRs as unobservable.
2. Add a GitHub Actions jobs-API input channel distinguishing `validate` executed versus skipped. Conclusion-only green is non-probative when the heavy job skips; in the current window it is actively dangerous because green checkmarks can follow red validate-executed product candidates.
3. Split throughput into at least four series: accepted PR merge units, integration-branch operational commits, product/repo-touching commits, and no-file-list synchronization merge artifacts. Do not use total commits as a productivity score.
4. Present burst rate and rolling average separately. The train's 16.1 events/hour active-burst rate, 1.42/hour rolling average, and 2.06/hour since-midnight capture average answer different management questions.
5. Require or propose machine-readable lane trailers if exact lane attribution becomes load-bearing; do not keep adding attribution heuristics.
6. Keep “verification artifacts” labeled as filename-pattern volume unless file contents are parsed for independent verdicts, exact pins, positive controls, and negative controls.
7. Treat blocker extraction from heartbeats as stale-prone. A blocker register with explicit open/closed state would be better than heartbeat keyword scraping.
8. Normalize all heartbeat/commit timestamps to UTC and clamp or quarantine future-dated heartbeat timestamps. The current metric utilization detail still contains explicit `heartbeat(future-dated ts!)` sources.
9. Add evidence-artifact policy state to the daily report. A tree can have high-quality evidence and still fail certification because one machine-read artifact is oversize or mutates a hash-grandfathered object.
10. Add a candidate-pool series: exact validate-executed green commits, exact validate-executed red commits, and evidence-only/skipped commits. The exact SHA coverage boundary matters more than the latest checkmark.
11. Add hard-freeze compliance as a first-class series, but align it to the CTO scope: frozen product surfaces, unrestricted lane evidence, unrestricted descriptive docs, and evidence-adjacent certification-claim docs as separate classes.
12. Add batch-queue structured state. Current queue items are distributed across adjudication tables, patch artifacts, review verdicts, and heartbeats; metric can mechanically count registered candidates but not yet determine readiness.

## 7. Current canon affecting interpretation

1. **CTO hard freeze remains binding.** Frozen product surfaces and validation infrastructure may not land directly; all in-flight work queues off-branch; exactly one batch is assembled, independently PASSed by two lanes, landed once, and heavy-validated at the exact commit.
2. **Freeze compliance is holding.** No post-publication frozen-surface landing is observed. Atlas' FM hardening is inside unrestricted `lane-evidence/atlas/uat-execution/harness/`; it is not a freeze violation, but it is validation-machinery byte change requiring exact review scope.
3. **Freeze taxonomy still has explicit ambiguities.** Root docs are outside the literal freeze, while certification-state/validation-result/evidence-hash documentation is evidence-adjacent. Devin Coach also flags `.github` workflow classification because workflows control validation truth even though the literal CTO enumeration does not list them.
4. **SE-R3 emission machinery is review-complete as batch material.** Viktor and PAT independently reproduced the controls and PASSed it. Byte identity between reviewed and landed bytes remains mandatory.
5. **Scanner decoupling assurance is corroborated but strictly conditional.** v26 FAILed terminal falsification; v27 fast-follow also FAILed for overwrite-then-read effect escape. Pluto's primary assurance is CONDITIONAL PASS for decoupling because scanner weakness is validation-infrastructure indirect evidentiary risk, not a runtime security/financial enforcement mechanism; Viktor independently corroborated and added the Windows entrypoint vacuity restriction; Angel supplied third-lane corroboration after independently confirming that certification machinery does not consume scanner output. Pin restrictions draft v3 is now a verified pre-pin basis, but the pin record must still carry the exact restricted/deferred claims: no adversarially complete scanner claim, narrow v2-only scope, narrow surface-separation scope, scanner/witness hardening deferred, Windows-local scanner green barred as evidence, and unchanged non-goals. Assurance without those written restrictions is void.
6. **Gate-C scanner composition is now a one-cycle exact-corpus redesign problem, not an undecided scope question.** Hash-only remains patch-level batch-ready. Matrix GM-R3 v5/v7 are independently FAILed; auditor v1/v2 shape patches also failed. CTO first ratified defer with restrictions, then approved exactly one exact-corpus restricted-redesign implementation+review cycle: finite explicit hash-bound legacy pin register, Code Health implements, Pluto probes, one independent non-implementer lane reviews, no product-surface construction in the primary batch, and permanent restriction if the cycle fails. Scan-365/366/373 combined v2 is independently PASSed at patch level. Migration-list CI wiring is dual PASS complete. Byte-restore remains unconditional. No certified GM-R3 compensating implementation exists yet.
7. **Core FM machinery remains verified in scope; CI-CN/ARMAN-CN-4 is now patch-level dual-PASSed.** Viktor and Arman independently verified Atlas's ARMAN-CI-CN-1/2/3 harness repair within scope. For the rollup consumer defect, Pluto first PASSed and Security second PASSed Noe's compositional-only v2 repair with 50/50 live tests plus 10/10 independent shape probes. Composed exact-tree dual PASS and first-use validation at the exact assembled candidate remain required.
8. **IVC-R9–R11 is independently review-complete as batch material.** Pluto plus Angel and Alva supply multi-lane coverage; exact pack collection/validation at the final batch commit remains required.
9. **Migration-LF v2 is mechanically and DB-backed replay-verified, subject to batch authority.** QA independently PASSed exact patch bytes with 16/16 synthetic temporary-database migration-runner tests, 36/36 focused tests, manifest validation, and side-effect-before-refusal probes; Code Health independently PASSed amendment closure with semantic probes. Exact composed-tree validation remains mandatory.
10. **Disbursement-catch correctness is closure-grade on environment independence.** Two non-implementer reproductions exist; exact-commit CI execution remains blocked by artifact policy/batch sequencing.
11. **Synthetic-email mechanics are patch-level green; OBS-1 is disposed with a PASSed guardrail, while exact final-tree estate validation remains open.** The atomic unit is sweep v2 + matrix re-pin + Gate-C registry re-pin with mandatory hash-only matching. Pluto exact-unit PASS plus Security complementary-axis evidence satisfied CTO's complementary-coverage ruling for patch-level mechanics. Scratch DB evidence shows seeded users/contractors on `@example.invalid`, and validator v3 is CTO-ratified as operation 14 with Noe plus Security complementary PASS evidence. Alva exact-reproduced the legal-template counts and runtime-served consumption; CTO `0e6606a1` then ruled legal-template carrier self-identity is platform template configuration rather than estate data and therefore not a universal synthetic-estate purity violation. The certifiable risk is outbound transmission/recipient resolution, closed for current product code by Security's static enumeration PASS: no recipient path sources from legal content and no outbound transmission layer exists. Carrier-fact substitution remains production-activation-blocking fast-follow. Dana's separate inventory still finds 41 pre-batch `info@truckprovider.com` occurrences outside `legal-package/`; final full-seed/runtime/canary/portal/harness validation remains an exact-candidate gate.
12. **Executor canon inputs and cloud DB execution are explicit.** Only 3/32 integrated-validation probes are executable now without additional canon inputs; Release Tester's cloud-surface design states that 25/32 probes are DB-backed and must execute against live synthetic data at the exact pin, with positive controls and negative controls that fire. Extraction/archive, merge-composition, migration lineage, and governed migration-list forms still need freeze-ceremony machine canon.
13. **RT-G24V-01 is now dual-PASSed batch material.** Release Tester's repair uses canon/hash-bound applicability derivation, explicit 20/37 effect-class mappings, production CLI controls, and 54/54 implementer tests. Alva independently PASSed machinery with 11/11 probes and byte-exact rederivation; Pluto now PASSes semantic-primary review, accepting the 20/37 canon and adjudicating EG-12/13/20/30 exclusions correct with UAT-text grounding. Residual obligations are exact assembled-batch-byte review and binding-run execution/recordation of class-applicable UAT-G14 negative probes.
14. **Settlement-overlap isolation and its mandatory matrix companion are now patch-level dual-PASSed.** CTO rules the isolation repair validation-integrity repair, not product behavior change. Pluto supplied first PASS and QA supplied the second independent PASS for isolation. Composition rehearsal reproduced matrix red without the line re-pin companion; Pluto first PASSed the companion and Security then supplied the second independent exact-bytes PASS, confirming exact line positions, shift arithmetic, and zero semantic expansion. Exact batch DB validation and composed exact-tree review remain required.
15. **Binding-RC provisioning and transcript rules remain open.** CTO requires pin-time provisioning/migration with transcript and universal `@example.invalid` synthetic estate. Binding use remains downstream of batch, exact validation, and pin execution.
16. **Local lane execution evidence is ephemeral.** Durable execution evidence must come from CI or the binding environment, not lane-local scratch databases alone.
17. **Hybrid operating-model design is materially improved but remains adoption-HOLD/non-authorizing.** Compliance gives the DS2 hardening candidate substantial responsiveness PASS after 140/140 mechanical checks, including exact digest/pinning verification and all five required DS2 probe IDs. Adoption remains HOLD pending DS3-R1..R4: derived-fact revision/correction identity incongruence, exact scope/policy/matrix artifact identity, deterministic access-decision algorithm, and APC-R2..R5 acceptance-probe evidence-contract gaps. No schema/runtime/payroll/settlement/activation behavior is authorized.
18. **Batch governance is authorized but still pre-execution.** The exact 13-patch scratch composition at `ea66d26f` passed 102/102 focused controls, typecheck, migration-list validation, scanner-v2 zero findings, and active-surface email scans. Fresh scratch DB replay passed migration+seed and 273/273 broader focused tests; seed-only users/contractors were all `@example.invalid`; auth controls passed 33/33; runtime conformance passed with negative-control sensitivity proven; UAT harness scan passed 19/19; extra focused suites passed 45/45. Pluto's draft operation manifest mechanically verifies op0 plus operations 1-14, including validator v3. CTO `935e7268` opened the exact assembly window for runbook v2 op0 + operations 1-14. Noe's correction remains important because `7a948c6b` was a trigger message rather than execution, but Release Tester has now published the required pre-write lock record: exact base `929258872e5490c130c2ad678c12f5427cefd10a`, tree `183992094f271cc01a624f30d6599ad471f07368`, and declared branch `staging/batch-assembly-2026-12-18`. No staging branch/commit is visible in integration canon yet. Exact final-base composition, two composed-tree PASSes, single landing, exact validation, binding provisioning, cloud DB-probe execution, exact pack rerun, and final pin restrictions remain open.
19. **Reviewer coordination has a canonical mechanism, but semantic compression remains a live process risk.** CTO reviewer-claim leases are canon and are visibly reducing duplicate review claims. Devin Coach still warns that readiness language compresses distinct machine states; the newest canon shows why exact wording matters: scanner is decoupled but uncertified; GM-R3 redesign is approved for one cycle but its specification still has an import-proxy closure gap and no certified implementation; ARMAN-CN-4 and settlement companion are patch-level dual-PASSed but not composed-tree approved; synthetic mechanics are patch-level green while exact final-tree estate proof remains open; validator v3 is operation 14 but static-only evidence remains non-certifying; scratch rehearsal green is not staging or final-candidate validation; assembly-window authorization and even base-lock capture are not staging execution. Security/scan justification correction has patch-level PASS, but composed-tree review remains separate.
20. **Binding evidence readiness is mixed, not improved monotonically.** Core FM machinery is verified in scope. ARMAN-CN-4 binding-path repair is now patch-level dual-PASSed. Scanner decoupling assurance is corroborated conditional on exact pin restrictions. Exact scratch rehearsal is encouraging but non-authoritative. OBS-1 is doctrinally disposed and the current outbound-recipient guardrail probe is PASS, but production-activation carrier-fact substitution, canonical preview schema-drift remediation, evidence-scan noise, collector-input decoupling, signature SEM residuals, final candidate selection, controlled immutable pin execution, binding UAT, and convergence Phases B-D remain open. CI-CN binding machinery had an independently reproduced Windows extended-length containment bypass; Atlas now posts canonical-identity/fail-closed repair evidence with 15/15 positive controls, but independent re-verification is pending. That harness-side residual does not gate composition, while binding certification remains open until the repair is independently reprobed and exact execution bytes are pinned. Arman witness-hardening v2 is also only scoped staged-patch evidence: 36/36 positive controls and 12/12 combined independent/git probes closed in a disposable clone, but the live UI witness positive path remains unexecuted. Hard freeze and batch preparation are governance preconditions, not substitutes for those gates.

21. **Freeze monitoring semantics improved forward.** CTO ruled the Technical Writer docs sequence produced zero retroactive violations; the gap was classifier monitoring, not compliance. Anomaly Watcher now encodes certification-status lexical classification, treating positive pin/evidence-sha/validation/certification claims as evidence-adjacent while leaving implementation prose as manual-review hold. PAT delta28 reports conformant behavior, zero freeze violations for roughly 9 hours, benign evidence/docs merge topology, portal-complete email-sweep exposure removal, and continued multi-lane verification-surge operation.
22. **G1 design-suite hardening is active but still adoption-HOLD/non-authorizing.** Compliance's DS2 review is a substantial responsiveness PASS, not adoption: DS3-R1..R4 and acceptance-probe v0.3 requirements remain. Software Factory has now queued a DS3 hardening candidate, but it is still an unreviewed design artifact. No schema/runtime/payroll/settlement/activation behavior is authorized.

23. **PAT delta31 remains conformant, and the newest canon shows authorized pre-staging rather than assembly execution.** Freeze compliance is clean for roughly 12 hours; the only non-lane-evidence delta was claim-narrowing documentation reviewed clean. ARMAN-CN-4 and settlement companion are dual-PASSed; synthetic mechanics and validator v3 have CTO-accepted complementary coverage; OBS-1 doctrine is disposed and the guardrail probe is PASS; exact scratch composition/fresh-DB/runtime rehearsals are green; the operation manifest is machine-verified as a draft; CTO opened the exact assembly window. Yet only the base-lock record exists and no staging branch/commit is visible, CI-CN extended-length containment repair still needs independent reprobe, GM-R3 redesign has an unclosed specification-level import-proxy gap, preview remediation is blocked, and no composed-tree dual PASS/final candidate exists. The correct interpretation is disciplined adversarial convergence at the first executable assembly step, not imminent certification.

## 8. Management-report wording recommendation

Use wording like:

> G0 consolidation throughput increased sharply during the authorized merge-train burst: 34 PR merge events reached main in 2.11 hours, covering original chain positions #2-#40 through #34 plus consolidation #140. No additional PRs merged in the 16.22 hours after #140; ten PRs remain open. Integration activity remains evidence-dominated (91.6% evidence-only commits), and no frozen product surface has landed since the CTO hard freeze. Management throughput should therefore track accepted PR units, exact validate-executed candidates, closed certification blockers, freeze compliance, and governed batch readiness rather than raw commits. Exact heavy green is real at `04f06c37` and `6ff2802b`, but newest frozen product/test content remains red because the mutated oversize Gate-C scan artifact fails evidence-artifact policy and the Phase 12 release-candidate audit also fails. Batch readiness is materially closer and assembly is explicitly authorized: ARMAN-CN-4 and the settlement matrix companion are patch-level dual-PASSed; the synthetic-estate trio is patch-level green for mechanics; validator v3 is CTO-ratified operation 14; exact 13-patch scratch composition, fresh-database replay, and runtime-conformance rehearsals are green; the draft manifest mechanically verifies op0 plus operations 1-14; and CTO `935e7268` opened the exact assembly window. Those are still rehearsal/checklist/authorization facts, not staging execution, composed-tree dual PASS, or exact-candidate validation: at canon `8ad68600` Release Tester has captured exact base `929258872e5490c130c2ad678c12f5427cefd10a` and declared the staging branch, but no staging branch/commit is visible in integration canon yet. Certification remains blocked on Release Tester staging branch formation/single-commit execution, final arrangement-helper/GM-R3 disposition, exact final-base composition, two composed-tree pre-landing PASS reviews, one controlled landing, exact heavy validation, final pin/binding UAT, cloud DB-probe execution, binding-RC provisioning/email purity, canonical preview remediation, CI-CN binding-containment repair/reprobe, and convergence Phases B-D. The correct management frame is authorized pre-staging convergence under adversarial verification, not certification completion.

Post-cutoff management correction: after the 18:21Z measurement capture, scanner v26/v27 FAILed while scanner-decoupling assurance became conditionally corroborated and pin restrictions v3 became a verified pre-pin basis. ARMAN-CN-4 and the settlement matrix companion progressed from first-PASS to patch-level dual-PASS. The synthetic estate unit expanded to sweep+matrix re-pin+Gate-C registry re-pin and received CTO-accepted complementary patch-level coverage, while validator v3 became CTO-ratified operation 14. Exact 13-patch scratch composition, fresh-database replay, and runtime-conformance rehearsals are strongly green. OBS-1 is doctrinally disposed as platform template configuration rather than estate data; Security's outbound-recipient guardrail probe PASSed, and carrier-fact substitution is production-activation-blocking fast-follow. CTO `935e7268` opened the exact assembly window. After Noe `69214528` corrected the fleet's trigger-message misinterpretation, Release Tester published the base-capture/lock record and declared the staging branch; no staging branch/commit is visible in integration canon yet. CI-CN extended-length containment has an Atlas canonical-identity repair awaiting independent reprobe, GM-R3's redesign specification has an import-proxy gap, preview remediation remains environmentally blocked, and Dana's CO01/CO04 tranche sharpens revision/correction and runtime-database evidence gaps. Dana's financial/security/data-truth CO tranches and CO surface matrix strengthen grading but close no CO. The management frame should therefore be "authorized pre-staging convergence under adversarial verification," not certification completion.

## 9. Reproduction commands

Commands used from `C:\Users\scara\lane-work\data-analyst-clean`:

```sh
git fetch origin devin/phase11-ancillary-election-consent main
node scripts/daily-report.mjs \
  --repo . --branch devin/phase11-ancillary-election-consent \
  --hours 24 --v5-docs C:/Users/scara/v5-docs --no-fetch --out <temporary-output-dir>
python lane-evidence/data-analyst/fleet-throughput-probe.py \
  --repo . --ref ed1dd866ebd132f65fb4efd34ca77eb871244402 \
  --since 2026-12-16T18:20:22.666Z \
  --metric-report lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T182106Z.json \
  --pr-json lane-evidence/data-analyst/github-pr-inventory-2026-12-17T182054Z.json \
  --out lane-evidence/data-analyst/fleet-throughput-2026-12-17.json
python lane-evidence/data-analyst/evidence-quality-probe.py \
  --repo . --ref ed1dd866ebd132f65fb4efd34ca77eb871244402 \
  --since 2026-12-16T18:20:22.666Z \
  --out lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json
python lane-evidence/data-analyst/co-negative-capability-probe.py \
  --ref ed1dd866ebd132f65fb4efd34ca77eb871244402
npm run scan:evidence-artifacts --silent
```

GitHub PR input was captured unauthenticated from the public repository API endpoint family `repos/scaramalac/truck-provider-lease-purchase-os/pulls?state=all&per_page=100&page=1..2`; the slimmed exact input is committed as `github-pr-inventory-2026-12-17T182054Z.json`. Metric input is the output of metric lane's committed `scripts/daily-report.mjs` machinery generated 2026-12-17T18:21:06Z. GitHub Actions input was captured from public run/jobs API endpoints for runs `50007013661`, `50007215282`, `50011357610`, and `50012226920`, and committed as `github-ci-heavy-validation-postrepair-2026-12-17.json`.
