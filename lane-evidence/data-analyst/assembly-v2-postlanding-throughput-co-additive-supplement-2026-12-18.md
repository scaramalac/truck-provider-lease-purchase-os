# Data Analyst additive supplement — batch v2 landing, throughput, evidence quality, and CO matrix

Lane: data-analyst  
Date: 2026-12-18  
Canon correction pin: `8c16056072a58a5b0e982262e14a9b3f81fec19c`  
Throughput/evidence-quality measurement pin: `67abcae4c4f72b897862307408710a189fa10e05`  
Authority: analytical evidence only; not landing authorization, certification, pin authorization, or a CTO satisfaction register.

## Executive summary

1. **Batch v2 landed structurally exactly.** Merge `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` has tree `44b340e59e16953c88a8c7ae01603b7ad1d71e33` and parents exactly `5f6c2b4bd5ba2a375a8c55e1b8e0a2e83f047895` + reviewed staging `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`. My independent git checks reproduce the multi-lane result: the reviewed-staging-to-landed diff over the bounded product surfaces is empty.
2. **This is a major process correction, not final certification.** Angel characterizes it as the first correct landing in program history; the narrower independently verified fact is that this batch traversed freeze, exact staging, abort/rebuild, dual final PASS, CTO authorization, exact merge mechanics, post-landing byte verification, and exact-SHA heavy validation. Binding-run execution, external/legal/commercial satisfaction gaps, and multiple validation/design repairs remain open.
3. **TRIGGER-4 exact-SHA heavy validation is green in canon.** Ariel `4e897ea3` and Alva `544236e1` independently verify CI run `50256871146` at exact head SHA `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`: validate job `155005715488` completed success with 55 steps, Linux runner provenance, scanner/migration/Gate-C/typecheck/test/build/e2e/lifecycle/audit/RC-audit steps executed, and only the conditional Playwright failure-diagnostics upload skipped because there was no failure. Viktor `8c160560` corroborates the three-way landing/heavy-green/pin SHA equality.
4. **RC pin selection has been announced but binding certification is not complete.** Atlas `ae47a475` selects pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, supersedes decertified `7f33a19f`, carries the restriction inventory, and starts the hardened binding-run sequence. This is major progress, not a completed binding run or production authorization. Separately, a machine-readable CTO landed-authority designation artifact requested by Noe was still absent; the only matching path was `lane-evidence/noe/cto-landed-authority-designation-request-2026-12-18.md`, which is a request, not the requested CTO JSON.
5. **Throughput methodology correction.** Merge commits must not be simultaneously treated as empty no-file-list artifacts and as new production content. This supplement uses a production-event lens: non-merge commits are classified by their own file lists; merge commits are synchronization/integration-transition artifacts. The authorized batch merge is reported separately as a 64-file integration transition, avoiding double-counting staging commit `ecd594c6`.
6. **CO classification is unchanged after landing:** 0 satisfied, 9 verified-gap, 1 current-horizon-inapplicable, 10 blocked. Landing is prerequisite progress, especially for consolidation/certification objectives, but does not itself satisfy CO15, CO20, or any other canonical objective.

## Independent landing verification

Data artifact: `batch-v2-landing-independent-verification-2026-12-18T0846Z.json`.

| check | result |
|---|---|
| merge commit | `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` |
| merge tree | `44b340e59e16953c88a8c7ae01603b7ad1d71e33` — exact expected tree |
| parents | `5f6c2b4bd5ba2a375a8c55e1b8e0a2e83f047895`, `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` — exact order |
| reviewed staging remote head | still `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` |
| first-parent diff file count | 64 |
| reviewed-staging to landed product-surface diff | empty over `app`, `lib`, `db`, `tests`, `scripts`, `docs/evidence`, `legal-package`, `package.json`, `package-lock.json`, `.github`, `.gitattributes` |
| reviewed-staging to landed non-lane-evidence drift | exactly 3 root documentation/traceability files |
| staging ancestry | merge descends from reviewed staging |

The three non-lane-evidence drift files are:

- `docs/ARCHITECTURE-CURRENT-STATE.md`
- `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`
- `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`

This converges with Release Tester’s landed record, Ariel/Alva TRIGGER-3 verification, Angel’s byte-identity verification, Security’s post-hoc PASS, PAT delta 38, and Arsen’s migration-surface verification. Gino additionally reports zero finance-semantic content in the batch and no finance-invariant impact.

## Post-landing validation and open certification blockers

At canon pin `8c160560`:

- TRIGGER-4 exact-SHA heavy validation is PASS in multiple independent verification artifacts: Ariel `4e897ea3`, Alva `544236e1`, and Viktor `8c160560` corroborate exact head SHA, execution depth, green outcomes, Linux provenance, and interference-exclusion witnesses;
- the raw GitHub state underlying that verdict is validate job `155005715488`, started 08:27:23Z and completed 08:45:41Z, with 55 steps; evidence-scan run `50256871281` also completed success at the same exact SHA;
- Atlas `ae47a475` announced RC pin selection at exact commit `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` and carried the scanner/GM-R3/OBS-1/validator-v4/CRLF/freeze-violation/op14 restrictions into the certification record;
- Viktor verified pin-record claims including migration inventory 244 through `0248_posting_batches_source_unique_constraint_rename.sql`, escrow fix ancestry, catch-binding test presence, and restriction-carrier completeness;
- CI Doctor independently validated the landed evidence-artifact size scan as green on exact bytes, while also reproducing a Windows entrypoint/vacuity hazard in validation tooling and proposing not-yet-landed repairs;
- no machine-readable CTO authority designation JSON exists yet under `lane-evidence/cto/`;
- anomaly-watcher still tracks scanner-v27 independent-review failure, scanner silent-success/entrypoint hazards, Gate-C outside-root coverage adjudication, binding-RC provisioning staleness, GM-R3 exact-corpus design gaps, and related validation fast-follows.

Therefore the correct management wording is: **the batch-landing and exact-SHA heavy-validation gates have now passed, and the pin has been selected with restrictions; binding-run execution and the broader CO/evidence gaps remain open.**

## Process-integrity observation: CTO-labeled commit subjects

Three recent commits use CTO-decision-style subjects while adding request files under `lane-evidence/noe/` rather than CTO canon under `lane-evidence/cto/`:

- `8c1b7f25` — subject `CTO decision: RT cure or independent-output substitution`; content was a Noe decision request. I corrected this in `postcommit-canon-correction-2026-12-18T0759Z.md`.
- `90684a85` — subject `CTO decision: adjudicate GM-R3 preimplementation spec`; content is `lane-evidence/noe/cto-gmr3-preimplementation-adjudication-request-2026-12-18.md`, again a request.
- `035b6a89` — subject `CTO: publish landed merge authority designation JSON`; content is `lane-evidence/noe/cto-landed-authority-designation-request-2026-12-18.md`, not the requested JSON.

This is not a semantic quibble. Downstream lanes and metric machinery that parse subjects rather than artifact paths can propagate false CTO authority state. Anomaly-watcher independently flags this as `AW-PROCESS-CTO-SUBJECT-WITHOUT-CTO-CANON-FILE`. The management report should treat only artifacts actually published under `lane-evidence/cto/` as CTO canon.

## Throughput measurement at pin `67abcae4`

Data artifact: `fleet-throughput-snapshot-merge-conscious-2026-12-18T0829Z.json`.

Window: rolling 24h ending 2026-12-18T08:29:31Z.

| measure | count | rate/share |
|---|---:|---:|
| reachable commits | 1,210 | 50.42/hour |
| non-merge production commits | 1,114 | 46.42/hour |
| merge/synchronization artifacts | 96 | 7.9% of reachable |
| evidence-only non-merge commits | 1,083 | 97.2% of production commits; 89.5% of all reachable |
| mixed product+evidence non-merge commits | 17 | 1.5% of production commits |
| product-or-repo-only non-merge commits | 14 | 1.3% of production commits |

Top non-merge lane counts: swarm-bot 137, noe 137, pluto 112, coordination/unknown 65, ci-doctor 38, release-tester 33, metric 33, gino 31, pr-shepherd 30, viktor 30.

Peak full-hour non-merge production was 07:00Z with 100 commits: 97 evidence-only and 3 product-or-repo-only. The 06:00Z hour had 87 non-merge commits, including the 10 unauthorized product commits in the freeze-violation burst. The 08:00Z bucket is partial because the window ends at 08:29:31Z.

### Semantic decomposition of non-evidence production commits

There were 31 non-merge commits that were not evidence-only, but 16 were technical-writer root documentation/traceability corrections outside the frozen product surfaces. The remaining frozen/product-relevant classes are:

- 2 pre-hard-freeze validation/gate-c-related commits (`59150cb4`, `6c00fa10`);
- 10 unauthorized freeze-violation product commits at 06:58:43–06:58:51Z;
- 2 freeze-enforcement restoration commits (`2b46dc2f`, `e1c1ee24`);
- 1 authorized batch-content staging commit (`ecd594c6`, 64 files).

The merge `4d5fb191` is deliberately **not** added as a second 64-file production event. It is the authorized integration transition for the content already represented by `ecd594c6`. Counting both as separate product work would double-count the same bytes. Conversely, treating the merge as an empty no-file-list artifact hides the integration transition. Both lenses must therefore be reported separately.

### PR train

Data artifact: `github-pr-train-spotcheck-2026-12-18T0827Z.json`.

The PR train remains a completed burst: latest observed merge is #140 at 2026-12-17T02:07:37Z, with no post-#140 merged PR in the spot check. The same ten PRs remain open: 41, 42, 44, 55, 72, 77, 105, 114, 132, 136.

## Evidence quality at pin `67abcae4`

Data artifact: `evidence-quality-compact-summary-2026-12-18T0829Z.json`.

The rolling scan covers 1,268 unique added lane-evidence files:

| class | count | share |
|---|---:|---:|
| tier-A high mechanical density | 928 | 73.2% |
| tier-C single-anchor | 193 | 15.2% |
| tier-B anchored-or-reproducible | 95 | 7.5% |
| operational heartbeat | 36 | 2.8% |
| binary capture | 3 | 0.2% |
| tier-D narrative-only | 13 | 1.0% |

Flags: 348 files contain moving-reference terms, 74 contain literal backslash-r text, and 11 contain actual CR bytes. No oversize tracked artifact is present after gzip compaction. These are mechanical-density measures only; they do not prove correctness, independence, or canonical authority.

## CO01–CO20 post-landing delta

Data artifact: `co01-20-postlanding-delta-2026-12-18T0846Z.json`.

Classification remains:

- satisfied: 0
- verified-gap: 9 — CO01–CO04, CO06–CO10
- current-horizon inapplicable: 1 — CO05
- blocked: 10 — CO11–CO20

No row is upgraded by the landing. In particular:

- **CO15** remains blocked. A correct batch landing plus exact-SHA heavy green and pin selection are strong evidence that the controlled consolidation channel can execute, but the canonical objective includes baseline consolidation and hybrid authority beyond a single landing/pin.
- **CO20** remains blocked. Exact heavy validation and pin selection have advanced, but external counsel/CPA and binding-run requirements remain open; the pin is explicitly synthetic-validation-scope and not production authorization.
- **CO09** remains verified-gap. Dana’s post-landing deep tranche reports narrow positive synthetic gating/validation-honesty evidence and 112/112 selected tests, but FAIL/evidence-gap verdicts for the Phase 12 fixture matrix, Phase 13 analytics/AI/restore resilience, Phase 15 tabletop/SOP execution, Phase 16 outcome/shadow comparison, Phase 19 exact security-quality matrix, and outcome-ledger proof.
- Dana’s broader CO tranches still document deep evidence gaps in revision/correction lineage, financial replay/runtime truth, capital/lifecycle scenario coverage, integration authority, and outcome/value proof. Those gaps are independent of landing mechanics.

## Metric-lane coordination assessment

Metric lane heartbeats show correct continuous observation of the assembly/landing sequence and availability for exact-validation witness work. The cross-implementation corroboration note remains valid: raw window totals converge within window offsets, but lane attribution has a few-percent discretion zone absent a structural lane trailer.

For the daily management report, metric machinery should separate these concepts explicitly:

1. **production commits** — non-merge commits and their own file lists;
2. **merge/synchronization artifacts** — integration mechanics, not lane productivity;
3. **first-parent integration transitions** — especially authorized batch landings, reported by first-parent diff but not double-counted as new production;
4. **canonical authority state** — derived only from artifact paths/classes, not commit subjects claiming CTO/RT action;
5. **review-state taxonomy** — composition PASS, final PASS, HOLD, post-hoc verification, and heavy-validation execution are different states and must not collapse into a generic “verification artifact” count;
6. **CO register** — still needs authoritative configuration before machinery-generated CO status can be more than a placeholder.

## Input artifacts

- `batch-v2-landing-independent-verification-2026-12-18T0846Z.json`
- `fleet-throughput-snapshot-merge-conscious-2026-12-18T0829Z.json`
- `evidence-quality-compact-summary-2026-12-18T0829Z.json`
- `co01-20-postlanding-delta-2026-12-18T0846Z.json`
- `github-pr-train-spotcheck-2026-12-18T0827Z.json`
- `staging-v2-merge-readiness-spotcheck-2026-12-18T0829Z.json` — retained pre-landing prediction input; the landed tree matched the predicted merge tree exactly.

## Boundary

This supplement is additive evidence. It does not amend prior published artifacts, does not certify the batch, does not authorize binding execution, and does not close any CO. Later binding-run or CTO canon may supersede the time-pinned validation status statements here.
