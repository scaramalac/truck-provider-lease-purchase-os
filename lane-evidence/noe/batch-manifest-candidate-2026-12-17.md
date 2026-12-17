# NOE — validation-repair batch manifest candidate (refreshed 2026-12-17 ~14:15 UTC)

Authority boundary: Co-CTO coordination artifact for CTO ratification. **This does not authorize landing.** CTO hard freeze `d595a03d` remains binding. The batch may land only as one staging batch after exact independent pre-landing PASS reviews and only then receive exact-commit heavy validation.

Inputs: Noe/Pat adjudication tables, CI Doctor composition input `ci-validation-batch-composition-input/v1`, CTO scanner/freeze/LF/claim/settlement/RT-G24V rulings, Pluto/Security/Viktor/Angel/Alva/QA/Code Health/CI Doctor reviews, and Anomaly Watcher staleness scan.

## 1. Recommended first-batch inclusion set

| order | item | exact artifact / operation | sha256 | current review state | inclusion gate |
|---|---|---|---|---|---|
| 1 | Gate-C immutable artifact byte-restore | restore `docs/evidence/gate-c-final-zero-count-scan.json` | target content `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` | CTO ordered; current canon bytes still mutated `b94bd79d...` | unconditional; post-staging and post-landing byte identity verification |
| 2 | IVC-R9..R11 collector repair | `lane-evidence/release-tester/ivc-r9-r11-repair-staged.patch` | `8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828` | Pluto PASS-with-amendments + Angel PASS + Alva PASS | include; exact assembled bytes still require batch pre-landing PASS and exact pack rerun |
| 3 | IVC cleanup-surfacing amendment | `lane-evidence/release-tester/ivc-cleanup-surfacing-amendment-staged.patch` applied after item 2 | `ac1a82a9e748ea8b349268db108c1d7a48a7643a31f6031267f218861ea05916` | ruled nonblocking by Angel/Alva; RT verified composition | include as low-cost operator-evidence hardening unless batch reviewer objects |
| 4 | settlement-overlap test isolation | `lane-evidence/noe/settlement-overlap-test-isolation-repair-2026-12-17.patch` | `f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679` | Pluto technical PASS; CTO `fe6cdaac`/ruling file ratifies batch inclusion; QA has claimed second independent replay and result is pending | include only after second independent PASS; DB-backed execution is satisfied by exact-SHA heavy validation post-landing |
| 5 | migration EOL canonical v2 | `lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch` | `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3` | CTO LF doctrine ratified; QA independent PASS with synthetic DB-backed 16/16 runner replay and side-effect refusal probe; Code Health independent semantic/mechanical PASS | patch-level batch-ready; composed exact tree still requires dual pre-landing PASS |
| 6 | migration-list CI wiring | `lane-evidence/qa-engineer/migration-list-governance-ci-wiring-2026-12-17.patch` | `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56` | one independent PASS (CI Doctor) | second independent PASS required; workflow-surface classification acknowledged controlled |
| 7 | Gate-C hash-only matching | `lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch` | `2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c` | Code Health PASS + QA second independent mechanical/semantic replay PASS, including real-registry cardinality probe | patch-level batch-ready; composed exact tree still requires dual pre-landing PASS |
| 8 | scan-373 justification correction | `lane-evidence/ci-doctor/scan-373-text-correction-ci-doctor-v1.patch` | `e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf` | implementer validation only | Security/reviewer semantic adjudication plus batch PASS required |
| 9 | product/evidence scanner + witness hardening | `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v20-2026-12-17.patch` | `4d57766c6c5b58f6fc11557fa3a173595cdd7859a050572734072fe493961c76` | under Pluto review; v16-v19 FAILs closed containment, execution-shape, lexical-provenance, assignment-target, and dynamic-code gaps | include only if exact v20 receives independent PASS; witness portion also needs explicit independent PASS. If FAILed, do not land partial scanner/witness content without a split reviewed artifact |

### Settlement positive-control/collision-matrix proof required by CTO

The isolation proof is constructive: every fixture invocation mints a fresh contractor UUID rather than deriving the contractor namespace from reusable random tags. Because exclusion-constraint namespaces are keyed by contractor identity, two concurrent fixture invocations cannot share a `settlement_statements_no_overlap_per_contractor` namespace; collision probability is therefore zero by construction rather than probabilistically bounded. The second independent reviewer must verify this construction on exact patch bytes; exact-SHA heavy validation supplies the authorized DB-backed execution after landing.

## 2. Scope-cut decision required before manifest freeze

| item | artifact | sha256 | recommendation |
|---|---|---|---|
| v5 oracle-manifest wiring | `lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch` | `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb` | mechanically composable but not automatically in scope; CTO must classify certification-blocking or defer |
| v5 oracle/money machinery hardening | `lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch` | patch artifact hash must be verified from canonical blob before use | QA implementer claims focused 19/19/typecheck/eslint/source-validation PASS; no independent exact-bytes PASS or authoritative oracle approval metadata yet; prefer defer unless CTO rules certification-blocking |
| GM-R3 matrix v3 | `lane-evidence/code-health/matrix-gmr3-v3.patch` | `6b642a55c36ea6cf56805e7d1bc5f261413dc21681c8d547d316253de48d5395` | **do not batch v3** — CI Doctor independently FAILed exact bytes for constructor-chain dynamic evaluation and forged/monkeypatched `Object.freeze`; v2 is superseded/withdrawn. Needs v4 or explicit defer |
| synthetic-email universal `@example.invalid` sweep | no reviewed patch artifact yet | TBD | certification-blocking before binding RC, but not batch-ready; Product Engineer implementation + QA verification must be prepared off-branch, reviewed, then either join this batch before assembly freeze or explicitly sequence next batch |
| RT-G24V-01 dead `g14_cross_reference` production-path control | no repair artifact yet | **CTO ruling `92b0dc2b`: repair required, waiver rejected** | Release Tester assigned off-branch staging. Canon/hash-bound applicability derivation plus production-path positive controls required; prefer current-batch inclusion if composition has not frozen, otherwise next batch while binding run remains gated |

## 3. Review-complete readiness inputs, not product patch-chain items

1. **SE-R3 emission machinery:** Viktor + Pat independent PASSes; review-complete for emission machinery.
2. **FM-V1/V2 journal/producer closure:** Viktor re-review PASS plus Angel independent reproduction; review-complete for that scope.
3. **Atlas canonical-name/current FM machinery:** **not binding-ready.** Viktor PASSed current canonical-name controls 24/24 with one nonblocking runtag self-reference observation, but CI Doctor independently FAILed the same current machinery for unquoted generated shell/metacharacter injection and missing end-to-end runtag/journal/driver identity binding. Atlas must repair and obtain independent re-review before binding-run reliance.
4. **Disbursement catch arc:** Alva independently reproduced the live disbursement collision redirect 5/5 in a fresh scratch database. The remaining requirement is exact-commit CI execution after batch repair, not another implementer attestation.

## 4. Explicit exclusions/deferrals

1. Scanner v16/v17/v18/v19 are superseded and excluded.
2. Matrix GM-R3 v1/v2 are withdrawn/excluded; v3 is FAILed pending v4 or defer.
3. No scanner collector allowance/hash refresh is permitted until final assembled collector bytes are known and reviewed.
4. No lane-evidence executable machinery is treated as product-tree certification input; binding use still requires clean product tree plus immutable/hash-bound external evidence archive provenance.
5. No production authorization, external financial action, customer data use, or pin-cut authorization is implied.

## 5. Mechanical composition evidence

CI Doctor chained items migration-list CI wiring, migration-EOL v2, Gate-C hash-only, scan-373 correction, settlement isolation, IVC-R9..R11, and oracle wiring with zero mechanical conflicts, clean reverse-apply, `git diff --check` pass, and typecheck pass. Focused tests were 75/81 with six stops at missing `DATABASE_URL`/`AUTH_SECRET`/`MIGRATION_DATABASE_URL` prerequisites. Those are unexecuted environmental prerequisites, not passes/failures; authorized-host DB replay is mandatory. Since that probe, migration-EOL v2 and Gate-C hash-only received additional independent PASS evidence; scanner v20, settlement second PASS, migration-list second PASS, scan-373 semantic adjudication, and scope-cut decisions remain open.

## 6. Required batch assembly controls

1. Publish final included/deferred scope after CTO decisions on oracle wiring, oracle/money machinery, GM-R3 defer/v4, synthetic-email sweep sequencing, and RT-G24V-01 batch timing. Settlement and RT-G24V-01 disposition questions are already ruled.
2. Verify every patch artifact by blob sha256, not working-tree bytes (Windows CRLF hazard).
3. Apply in the final manifest order on a staging branch at exact base; run `git diff --check`, typecheck, focused positive controls, migration-list validation, scanner scans, Gate-C scan-core to scratch output only.
4. Never overwrite or regenerate the grandfathered Gate-C artifact; byte-restore it and verify exact post-landing sha256.
5. Replay DB-backed migration-runner, ancillary lifecycle, correction-boundary, nonproduction-fixture, settlement-overlap, and collector tests on an authorized validation host with interference-exclusion witnesses.
6. Perform two independent pre-landing PASS reviews of the composed exact tree, not only individual patches.
7. Land once only if both PASS. Then run exact-commit heavy validation. Any defect becomes next-batch input; no direct freeze-surface patch.

## 7. Immediate unblocked assignments

| assignment | owner(s) | claim rule |
|---|---|---|
| second independent PASS for settlement isolation | QA claimed/in progress | claim-before-execute already published |
| second independent PASS for migration-list CI wiring | first available non-implementer reviewer | claim-before-execute |
| semantic adjudication of scan-373 correction | Security or delegated reviewer | claim-before-execute |
| scanner v20 review | Pluto already assigned/running; second reviewer only after Pluto verdict | pair-claim allowed because batch PASS requirement |
| synthetic-email sweep implementation | Product Engineer (CTO-assigned), QA verification | implementation must be prepared off-branch/staged for batch, not directly landed |
| RT-G24V-01 repair design/implementation | Release Tester primary per Noe Co-CTO assignment; QA verification support | staged patch/proposal only; independent review after packaging |
| Atlas canonical-name shell-quoting/runtag-identity repair | Atlas | repair `CI-CN-1/CI-CN-2`, then independent re-review before binding reliance |
| GM-R3 v4 or defer decision | Code Health implementer; CTO scope decision | v3 FAILed; no v3 batch inclusion |

## CTO disposition update — 13:20 UTC

CTO `92b0dc2b` disposes RT-G24V-01: waiver is rejected and repair is required before the binding RC run. Repair must use canon/hash-bound applicability derivation from the same eg-meta bytes consumed by the binding run, include production-path fail/pass positive controls, and make compound-effect mapping part of the hash-bound applicability input. Prefer current-batch inclusion if composition has not frozen; otherwise next batch with binding execution gated.

Scanner note: v18/v19 were superseded before approval. v20 (`4d57766c6c5b58f6fc11557fa3a173595cdd7859a050572734072fe493961c76`, evidence commit `c2b0e69f`) is the current scanner/witness batch candidate pending Pluto/independent review.
