# NOE — validation-repair batch manifest candidate (refreshed 2026-12-17 ~17:35 UTC)

Authority boundary: Co-CTO coordination artifact for CTO ratification. **This does not authorize landing.** CTO hard freeze `d595a03d` remains binding. The batch may land only as one staging batch after exact independent pre-landing PASS reviews and only then receive exact-commit heavy validation.

Inputs: Noe/Pat adjudication tables, CI Doctor composition input `ci-validation-batch-composition-input/v1`, CTO scanner/freeze/LF/claim/settlement/RT-G24V rulings, Pluto/Security/Viktor/Angel/Alva/QA/Code Health/CI Doctor reviews, and Anomaly Watcher staleness scan.

## 0. Scanner-decoupling and assurance hold update — 18:42 UTC supersedes conflicting scanner/sweep rows

1. Scanner v26 is FAILed and decoupled at Pluto canon `8d875753`; scanner v24/v25/v26 are excluded from the first batch. Scanner v27 (`2281e8eb24f105ecac3b0e366a1d044829bf41ca50b2200102d686e3921889ca`) is evidence-only fast-follow material canonized at `b6c812c6`, not first-batch inclusion material.
2. Management canon `1bec45c9` imposes an absolute precondition: no decoupled batch assembly/staging/final scope freeze/exact pack rerun until Pluto primary assurance and Viktor independent corroboration publish hash-bound evidence naming any restricted/deferred certification claims.
3. Synthetic-email sweep v1 is superseded/incomplete for universality despite Alva's exact-rotation PASS. Sweep v2 (`cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431`) is the current evidence-only candidate; QA claim is active at 18:16 UTC. It remains certification-blocking before binding RC unless QA/CTO evidence establishes otherwise.
4. Patch-level ready rows below retain their prior meaning only where not superseded by this section. Atlas CI-CN repair bytes were updated at `055734cc` and require refreshed independent verification before use.

## 0b. Assurance and binding-path repair update — 18:48 UTC

1. Pluto primary scanner-decoupling assurance is published at `19293a88` with CONDITIONAL PASS: unresolved scanner weakness does not block primary-batch security/financial integrity claims under exact-SHA/hash-binding/independent-validation controls, but the pin record must explicitly defer hardened scanner certification and restrict scanner/product-evidence-surface claims. Viktor independent corroboration remains mandatory before assembly.
2. Viktor ARMAN-CN-4 is batch-included by CTO ruling as binding-path-critical. Noe v1 repair is superseded before review because it still admitted legacy names. The current evidence-only candidate is `lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-2026-12-17.patch`, sha256 `3e51acefefc02e0f38604d4604d5b8e0f2cf89387c90646928cb9e4b6242c3fb`, implementing compositional-only validation exactly as ruled. Exact patched archive: 50/50 rollup tests, typecheck 0, focused eslint 0. It requires dual independent PASS and must not land before the assurance hold clears.
3. Scanner v27 remains fast-follow only and is now under Pluto adversarial review after assurance. It is not first-batch material.

## 0c. GM-R3 v7 independent review state — 18:55 UTC

Noe independently FAILed GM-R3 v7 (`2e6e7907f326ec2caac06e9dfc77f219ffc5fcdb2dda3e3f541f8372b0df5b9f`) for a zero-finding computed-destructuring acquisition probe: `const { [k]: c1 } = []` then `const { [k]: F } = c1` acquires Array constructor then Function constructor while `evaluateParameterMatrix` returns no violations. v7 therefore must not batch. CTO scope decision remains required: defer GM-R3 entirely from this batch or require a v8 closing all computed property-name surfaces in destructuring/binding positions. Do not duplicate review of v7; the exact probe and correction boundary are in `lane-evidence/noe/matrix-gmr3-v7-independent-review-2026-12-17.md`.

## 0d. Synthetic-email validator review state — 19:05 UTC

Noe independently FAILed QA's synthetic-email estate validator (`7a9a3be5cbefd4749824d771c0a2b9b705d90b0ddfc53ab88587d3558722080d`) because a multiline `insert into users` ordinary `@example.com` identity evades the fixed context-window heuristic and the validator still reports pass/0 violations. The validator is not batch/certification-ready in current form. This does not invalidate the narrow matrix re-pin companion itself, but final synthetic-estate verification requires either a corrected validator or independently specified direct scans/database evidence sufficient without it.

## 1. Recommended first-batch inclusion set

| order | item | exact artifact / operation | sha256 | current review state | inclusion gate |
|---|---|---|---|---|---|
| 1 | Gate-C immutable artifact byte-restore | restore `docs/evidence/gate-c-final-zero-count-scan.json` | target content `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` | CTO ordered; current canon bytes still mutated `b94bd79d...` | unconditional; post-staging and post-landing byte identity verification |
| 2 | IVC-R9..R11 collector repair | `lane-evidence/release-tester/ivc-r9-r11-repair-staged.patch` | `8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828` | Pluto PASS-with-amendments + Angel PASS + Alva PASS | include; exact assembled bytes still require batch pre-landing PASS and exact pack rerun |
| 3 | IVC cleanup-surfacing amendment | `lane-evidence/release-tester/ivc-cleanup-surfacing-amendment-staged.patch` applied after item 2 | `ac1a82a9e748ea8b349268db108c1d7a48a7643a31f6031267f218861ea05916` | ruled nonblocking by Angel/Alva; RT verified composition | include as low-cost operator-evidence hardening unless batch reviewer objects |
| 4 | settlement-overlap test isolation + matrix line re-pin companion | `lane-evidence/noe/settlement-overlap-test-isolation-repair-2026-12-17.patch` then `lane-evidence/noe/settlement-matrix-line-repin-companion-2026-12-17.patch` | isolation `f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679`; companion `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292` | isolation patch-level dual-PASS/CTO ratified; composition preflight discovered line-pin drift and companion repairs it mechanically | companion has Pluto first independent PASS `9d94b173` reproducing red-before/green-after exact composition; second independent review remains required before inclusion; DB-backed execution remains exact-SHA heavy validation post-landing |
| 5 | migration EOL canonical v2 | `lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch` | `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3` | CTO LF doctrine ratified; QA independent PASS with synthetic DB-backed 16/16 runner replay and side-effect refusal probe; Code Health independent semantic/mechanical PASS | patch-level batch-ready; composed exact tree still requires dual pre-landing PASS |
| 6 | migration-list CI wiring | `lane-evidence/qa-engineer/migration-list-governance-ci-wiring-2026-12-17.patch` | `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56` | dual patch-level PASS complete: CI Doctor + Pluto `571e34b1` | patch-level batch-ready; composed exact tree, exact-candidate CI execution/artifact inspection, and DB replay still required |
| 7 | Gate-C hash-only matching | `lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch` | `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c` | Code Health PASS + QA second independent mechanical/semantic replay PASS, including real-registry cardinality probe | patch-level batch-ready; composed exact tree still requires dual pre-landing PASS |
| 8 | scan-365/366/373 justification correction | `lane-evidence/ci-doctor/scan-365-366-373-text-correction-ci-doctor-v2.patch` | `f37082d5c26c4f08da725cc7ae7c433c441e6fcf40ba467b40cec560c522ed75` | scan-367/368 approved; scan-365/366 approved-with-correction by Security relay; scan-373-only patch is semantically PASSed but incomplete for the now-required combined correction | combined v2 artifact complete at patch level: Noe independent semantic/mechanical PASS `f37082d5c26c4f08da725cc7ae7c433c441e6fcf40ba467b40cec560c522ed75`; composed exact tree still requires dual pre-landing PASS |
| 9 | product/evidence scanner + witness hardening | **removed from first batch** | scanner v24/v25/v26 FAILed; v27 fast-follow FAILed by Pluto `a588963b` | scanner decoupled under terminal ruling/management assurance | do not include in first batch; fast-follow second batch only after effect/domain-shaped correction and dual PASS |
| 10 | RT-G24V-01 applicability/CLI repair | `lane-evidence/release-tester/rt-g24v-01-repair-staged.patch` | `26d65d1d389a5cfb88d0391be219368992ebbdcd0b867e035193ff0c71e2eefb` | implementer 54/54 verification + Alva independent machinery PASS with 11/11 adversarial probes and byte-exact rederivation + Pluto semantic-primary PASS canon `68a90dd1` accepting 20/37 canon and EG-12/13/20/30 exclusions | patch-level batch-ready subject to composed exact-tree dual PASS; binding run must still identify class-applicable transaction-local probe and exact trigger error |
| 11 | ARMAN-CN-4 rollup compositional database-name repair | `lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-2026-12-17.patch` | `3e51acefefc02e0f38604d4604d5b8e0f2cf89387c90646928cb9e4b6242c3fb` | CTO batch-included/binding-path-critical; Pluto first independent PASS `14488a0f` | second independent exact-bytes PASS required, then composed exact-tree dual PASS; strict compositional-only form, no legacy admission |
| 12 | Gate-C registry synthetic-email hash re-pin companion | `lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch` | `d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6` | required composition repair discovered in scratch: sweep invalidates 9 exact SQL hash pins under hash-only matching; Pluto independent exact-bytes/semantic PASS `6b45107e`; focused composed validation green | patch-level review gate satisfied; final hashes must be reverified on exact staging bytes and composed dual PASS remains required |

### Settlement positive-control/collision-matrix proof required by CTO

The isolation proof is constructive: every fixture invocation mints a fresh contractor UUID rather than deriving the contractor namespace from reusable random tags. Because exclusion-constraint namespaces are keyed by contractor identity, two concurrent fixture invocations cannot share a `settlement_statements_no_overlap_per_contractor` namespace; collision probability is therefore zero by construction rather than probabilistically bounded. The second independent reviewer must verify this construction on exact patch bytes; exact-SHA heavy validation supplies the authorized DB-backed execution after landing.

## 2. Scope-cut decision required before manifest freeze

| item | artifact | sha256 | recommendation |
|---|---|---|---|
| v5 oracle-manifest wiring | `lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch` | `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb` | CTO final ruling ratifies defer as one paired fast-follow item; no primary-pin V5 oracle-derived claims |
| v5 oracle/money machinery hardening | `lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch` | `1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef` | CTO final ruling ratifies paired defer with wiring; lands together or not at all |
| GM-R3 matrix hardening | no primary-batch artifact | v4/v5/v7 all FAILed | **CTO final ruling: defer** with pin restrictions + Pluto final exact-tree compensating audit before landing; not in primary batch |
| synthetic-email universal `@example.invalid` sweep + matrix re-pin + Gate-C registry re-pin | `lane-evidence/noe/synthetic-email-universal-sweep-v2-2026-12-17.patch` then `lane-evidence/noe/synthetic-email-matrix-repin-companion-2026-12-17.patch` then `lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch` | sweep v2 `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431`; matrix companion `f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13`; Gate-C companion `d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6` | Pluto exact-unit PASS `82d79d9d`: mechanical email-only rotation, negative controls sufficient, matrix exact, zero active-surface production-shaped/test domains | certification-blocking before binding RC. PASS is strictly atomic with hash-only Gate-C matching; trio alone is red because comments shift line-pinned auth-control-plane rows. QA/CI second review or explicit CTO substitution plus exact-candidate seed/canary/portal/harness verification remain; scanner/e2e allowance interactions must be checked on final bytes |
| RT-G24V-01 dead `g14_cross_reference` production-path control | `lane-evidence/release-tester/rt-g24v-01-repair-staged.patch` | `26d65d1d389a5cfb88d0391be219368992ebbdcd0b867e035193ff0c71e2eefb` | repair artifact exists and is recommended batch item 10 after machinery+semantic PASS; binding run still needs exact transaction-local probe/trigger evidence |

## 21:38 UTC synthetic-email validator v2 review update

Pluto packaged structural validator v2 patch `d2d633a6b5766679a090ec37f1bbd978c5c3415eabe6f4a084f6c0d76c5fed11`. Noe first independent exact-bytes review is PASS for patch-level batch consideration at `lane-evidence/noe/synthetic-email-estate-validator-v2-independent-review-2026-12-17.md`: focused tests 5/5, tsc/eslint green, static scan nonzero and violation-free, multiline positive control fail-closed, full scratch DB estate inspection green, and committed negative canary green. This does not certify the FAILed v1 and does not substitute for second independent PASS. Batch-scope decision remains: if included, validator v2 is a 14th candidate requiring exact re-preflight; if excluded, final synthetic-estate certification still requires an equivalent full DB estate inspection plus negative canary. Static-only scan output is non-certifying because dynamically assembled emails are outside literal-scan coverage.

## 3. Review-complete readiness inputs, not product patch-chain items

1. **SE-R3 emission machinery:** Viktor + Pat independent PASSes; review-complete for emission machinery.
2. **FM-V1/V2 journal/producer closure:** Viktor re-review PASS plus Angel independent reproduction; review-complete for that scope.
3. **Atlas canonical-name/current FM machinery:** Viktor now PASSes final machinery bytes: freeze journal/member producer/env generator `65caa372`, emission orchestrator `25576e2d`; positive controls 13/13 emission plus end-to-end 5/5. Remaining requirement is second-lane re-verification of the small additive emission-orchestrator delta; Angel already independently verified CI-CN-1 injection closure.
4. **Disbursement catch arc:** Alva independently reproduced the live disbursement collision redirect 5/5 in a fresh scratch database. The remaining requirement is exact-commit CI execution after batch repair, not another implementer attestation.

## 4. Explicit exclusions/deferrals

1. Scanner v16/v17/v18/v19/v20 are superseded and excluded.
2. Matrix GM-R3 v1/v2 are withdrawn/excluded; v3 is FAILed pending v4 or defer.
3. No scanner collector allowance/hash refresh is permitted until final assembled collector bytes are known and reviewed.
4. No lane-evidence executable machinery is treated as product-tree certification input; binding use still requires clean product tree plus immutable/hash-bound external evidence archive provenance.
5. No production authorization, external financial action, customer data use, or pin-cut authorization is implied.

## 5. Mechanical composition evidence

CI Doctor chained items migration-list CI wiring, migration-EOL v2, Gate-C hash-only, scan-373 correction, settlement isolation, IVC-R9..R11, and oracle wiring with zero mechanical conflicts, clean reverse-apply, `git diff --check` pass, and typecheck pass. Focused tests were 75/81 with six stops at missing `DATABASE_URL`/`AUTH_SECRET`/`MIGRATION_DATABASE_URL` prerequisites. Those are unexecuted environmental prerequisites, not passes/failures; authorized-host DB replay is mandatory. Since that probe, migration-EOL v2 and Gate-C hash-only received additional independent PASS evidence; settlement second PASS and scan-373 semantic adjudication are complete; scanner v24 review, migration-list second PASS, emission-delta second verification, combined scan-365/366/373 correction, synthetic-email independent reviews, GM-R3 v5/defer decision, and scope-cut decisions remain open.

## 6. Required batch assembly controls

1. Publish final included/deferred scope after the three remaining review gates (ARMAN-CN-4 second PASS, sweep+companion re-review, settlement matrix companion second PASS). CTO scope rulings for GM-R3/V5 oracle are final; scanner is decoupled/deferred.
2. Verify every patch artifact by blob sha256, not working-tree bytes (Windows CRLF hazard).
3. Apply in the final manifest order on a staging branch at exact base; run `git diff --check`, typecheck, focused positive controls, migration-list validation, scanner scans, Gate-C scan-core to scratch output only.
4. Never overwrite or regenerate the grandfathered Gate-C artifact; byte-restore it and verify exact post-landing sha256.
5. Replay DB-backed migration-runner, ancillary lifecycle, correction-boundary, nonproduction-fixture, settlement-overlap, and collector tests on an authorized validation host with interference-exclusion witnesses.
6. Perform two independent pre-landing PASS reviews of the composed exact tree, not only individual patches.
7. Land once only if both PASS. Then run exact-commit heavy validation. Any defect becomes next-batch input; no direct freeze-surface patch.

## 7. Immediate unblocked assignments

| assignment | owner(s) | claim rule |
|---|---|---|
| settlement second independent PASS | complete: QA PASS `cdfd38e8` | no duplicate review needed |
| second independent PASS for migration-list CI wiring | Angel assigned reviewer | claim-before-execute |
| scan-373 semantic adjudication | complete: Noe independent PASS `691af0c8` | no duplicate review needed |
| scanner v24 review | Pluto claim active/running; second reviewer only after Pluto verdict | pair-claim allowed because batch PASS requirement |
| synthetic-email sweep+companion review/verification | QA claimed pair second review; CI Doctor re-review/update or substitute still required | exact review unit is sweep v2 plus matrix re-pin companion; validator is supporting telemetry only because current validator is FAILed |
| RT-G24V-01 semantic-primary adjudication | complete: Pluto PASS `68a90dd1` | exact binding-run transaction-local probe/trigger evidence remains a post-landing certification execution requirement |
| Atlas CI-CN-1/2 repair re-review | Viktor PASS complete; second-lane emission delta verification remains | small additive delta only; do not duplicate full CI-CN review |
| GM-R3 disposition | v4/v5/v7 FAILed; CTO final ruling ratifies **defer** with pin restrictions + Pluto final exact-tree compensating audit before landing; no current-batch v8 | deferred/fast-follow; not in primary batch |
| combined scan-365/366/373 justification correction | complete patch-level: Noe independent PASS on exact v2 | composed exact-tree review remains |

## CTO disposition update — 13:20 UTC

CTO `92b0dc2b` disposes RT-G24V-01: waiver is rejected and repair is required before the binding RC run. Repair must use canon/hash-bound applicability derivation from the same eg-meta bytes consumed by the binding run, include production-path fail/pass positive controls, and make compound-effect mapping part of the hash-bound applicability input. Prefer current-batch inclusion if composition has not frozen; otherwise next batch with binding execution gated.

Scanner note: v24-v27 are not primary-batch material. Scanner hardening is decoupled/deferred fast-follow; no scanner/witness patch enters the primary batch. If synthetic-email sweep joins the batch, final composed-byte reviewers must verify scanner-allowance interactions on exact assembled bytes even though scanner completeness itself is deferred.

## 18:57 UTC ARMAN-CN-4 first PASS / migration-list reviewer update

Pluto first independent exact-bytes review of ARMAN-CN-4 v2 is PASS for patch-level batch inclusion, canon `14488a0f`: compositional-only database-name validation, exact pin/runtag binding, legacy genuine-prefix rejection, 50/50 baseline plus adversarial probes. It is binding-path-critical but still requires second independent PASS and composed-tree dual-PASS. Migration-list second PASS is reassigned from unclaimed Alva to available Pluto to avoid idle capacity and duplicate review.
