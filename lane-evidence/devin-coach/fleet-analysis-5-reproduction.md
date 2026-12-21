# Devin Coach fleet analysis 5 — mechanical reproduction appendix

This appendix preserves compact command/output evidence for `fleet-analysis-5.md`. All git commands were read-only. GitHub API queries were unauthenticated read-only REST requests with a `User-Agent` header. Mutable API state is timestamped; exact queue/PR state is not expected to remain stable.

## 1. Observation anchors

Command shape:

```bash
python - <<'PY'
import subprocess,datetime,hashlib,os
print('measurement_time_utc',datetime.datetime.now(datetime.timezone.utc).isoformat())
print('integration_head',subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip())
print('integration_head_subject',subprocess.check_output(['git','log','-1','--format=%h %cI %s','HEAD'],text=True).strip())
print('main_head',subprocess.check_output(['git','rev-parse','origin/main'],text=True).strip())
print('main_head_subject',subprocess.check_output(['git','log','-1','--format=%h %cI %s','origin/main'],text=True).strip())
PY
```

Recorded output at the first measurement point:

```text
measurement_time_utc 2026-12-17T00:31:51.836251+00:00
integration_head 0b222060440e9cca587d269f1009fa0f92032b60
integration_head_subject 0b22206 2026-12-16T16:21:48-08:00 lane-evidence(compliance): publish canon remediation specification
main_head 707dd0a5bc1b85ce8741334ca5dad0614f054961
main_head_subject 707dd0a 2026-12-17T00:04:31Z Merge pull request #9 from scaramalac/devin/phase9-final-validation
```

After the resume continuation and first canon fast-forward, the intermediate analysis anchor was `8ce1c72` at `2026-12-17T02:22:58Z`, with API measurement time `2026-12-17T02:25:50.512318+00:00` and main head `f1ee1337501dbfedb87116c0111a8ea04c7d33d0` (#140). A second fast-forward to `e09bd51` captured the migration-adjudication/product-main doctrine round. After a third fast-forward, the final analysis anchor became:

```text
integration_head 633e128 (lane-evidence(qa): close seed and v5 fixture validation)
integration_commit_time_git 2026-12-16T19:37:58-08:00
integration_commit_time_utc 2026-12-17T03:37:58Z
workflow_measurement_time_utc 2026-12-17T03:44:15.931540+00:00
open_pr_measurement_time_utc 2026-12-17T03:46:22.809160+00:00
api_main_head f1ee1337501dbfedb87116c0111a8ea04c7d33d0
api_main_subject Merge pull request #140 from scaramalac/devin/consolidate-36-40-integration
```

## 2. Merge-train first-parent timeline

Command shape:

```bash
git fetch origin +refs/heads/main:refs/remotes/origin/main
git log --first-parent --format='%H%x01%cI%x01%s' origin/main --since=2026-12-16T23:50:00Z
```

Compact normalized output (committer timestamps are shown as emitted by git; `-08:00` values equal the next UTC hour/minute shown in parentheses in the analysis):

```text
2   2026-12-17T00:00:49Z       deac482 Merge pull request #2
3   2026-12-17T00:01:48Z       31cc4d5 Merge pull request #3
5   2026-12-17T00:02:17Z       4e59d8e Merge pull request #5
6   2026-12-17T00:03:05Z       7c7557e Merge pull request #6
7   2026-12-17T00:03:31Z       5357603 Merge pull request #7
8   2026-12-17T00:04:08Z       c8e1d06 Merge pull request #8
9   2026-12-17T00:04:31Z       707dd0a Merge pull request #9
10  2026-12-16T16:25:21-08:00  b665a90 Merge pull request #10
11  2026-12-16T16:26:55-08:00  8146dda Merge pull request #11
12  2026-12-16T16:27:58-08:00  6da7073 Merge pull request #12
13  2026-12-16T16:28:45-08:00  e080601 Merge pull request #13
14  2026-12-16T16:30:08-08:00  b5a0a87 Merge pull request #14
15  2026-12-16T16:31:10-08:00  bc9afe7 Merge pull request #15
16  2026-12-16T16:32:00-08:00  2bba3c2 Merge pull request #16
17  2026-12-16T16:32:34-08:00  9913af9 Merge pull request #17
18  2026-12-16T16:33:15-08:00  ae3e9b3 Merge pull request #18
19  2026-12-16T16:33:58-08:00  27ac00b Merge pull request #19
20  2026-12-16T16:35:13-08:00  2b79fbc Merge pull request #20
21  2026-12-16T16:35:43-08:00  6ad5b7b Merge pull request #21
22  2026-12-16T16:36:11-08:00  3e7670b Merge pull request #22
23  2026-12-16T16:36:39-08:00  370b386 Merge pull request #23
24  2026-12-16T16:36:59-08:00  111487e Merge pull request #24
25  2026-12-16T16:37:18-08:00  0602b1e Merge pull request #25
26  2026-12-16T16:37:35-08:00  91876f7 Merge pull request #26
27  2026-12-16T17:10:24-08:00  d10e10f Merge pull request #27
28  2026-12-16T17:22:03-08:00  b8c1d1d Merge pull request #28
29  2026-12-16T17:32:20-08:00  f9a4de7 Merge pull request #29
30  2026-12-16T17:32:38-08:00  8c883d0 Merge pull request #30
31  2026-12-16T17:32:53-08:00  bfb8429 Merge pull request #31
32  2026-12-16T17:33:10-08:00  8b1b2e4 Merge pull request #32
33  2026-12-16T17:33:25-08:00  b7eda4a Merge pull request #33
34  2026-12-16T17:33:40-08:00  9cc70e2 Merge pull request #34
140 2026-12-17T02:07:36Z       f1ee133 Merge pull request #140
```

Count and span calculation:

```text
merge_count_since_2350 33
first #2 at 2026-12-17T00:00:49Z
last #140 at 2026-12-17T02:07:36Z
span_minutes 126.78333333333333
```

Read-only PR API base/merge-state spot check:

```text
2 state closed merged_at 2026-12-17T00:00:50Z base main head devin/phase9-design-foundation merge_commit deac482
34 state closed merged_at 2026-12-17T01:33:40Z base main head devin/phase11-output-download-hardening merge_commit 9cc70e2
35 state closed merged_at 2026-12-17T01:31:34Z base devin/phase11-output-download-hardening head devin/phase11-signature-concurrency-hardening merge_commit 2474969
36 state closed merged_at None base devin/phase11-signature-concurrency-hardening head devin/phase11-mutation-idempotency-identity merge_commit 8b5ea3a
37 state closed merged_at None base devin/phase11-mutation-idempotency-identity head devin/phase11-mutation-idempotency-payments merge_commit 5c3f610
38 state closed merged_at None base devin/phase11-mutation-idempotency-payments head devin/phase11-legal-generation-immutability merge_commit f876c15
39 state closed merged_at None base devin/phase11-legal-generation-immutability head devin/phase11-document-upload-idempotency merge_commit d64192d
40 state closed merged_at None base devin/phase11-document-upload-idempotency head devin/phase11-evidence-approval-primitives merge_commit a168738
140 state closed merged_at 2026-12-17T02:07:37Z base main head devin/consolidate-36-40-integration merge_commit f1ee133
```

This is why the report distinguishes first-parent `main` merge events (#2–#34 and #140) from cascade-internal PR state (#35 merged into a chained base; #36–#40 closed unmerged after consolidation).

## 3. Main-content throughput

Command shape:

```bash
git diff --shortstat 025e2d2cd1f778920527187398831e55b19dff47 origin/main
git diff --numstat 025e2d2cd1f778920527187398831e55b19dff47 origin/main
git rev-list --count 025e2d2cd1f778920527187398831e55b19dff47..origin/main
```

Recorded output:

```text
main_train_diff_shortstat 378 files changed, 28203 insertions(+), 871 deletions(-)
db files 62 adds 5291 dels 0
docs files 128 adds 1383 dels 1
other files 8 adds 4721 dels 16
product-code files 127 adds 10468 dels 793
scripts files 6 adds 1285 dels 17
tests files 47 adds 5055 dels 44
rev_list_count 192
```

The category totals are derived from `--numstat`; `product-code` was defined as `app/`, `components/`, and `lib/` paths for this process measurement.

## 4. Workflow-cost measurement

Command shape:

```python
# Read-only GitHub REST pagination over:
# /repos/scaramalac/truck-provider-lease-purchase-os/actions/runs
#   ?created=2026-12-17T00:00:00Z..2026-12-17T03:40:00Z&per_page=100&page=N
# Then aggregate event/name/conclusion/branch and created->updated elapsed time.
```

Recorded output for the expanded final window `2026-12-17T00:00:00Z..2026-12-17T03:40:00Z`:

```text
page 1 got 100 remaining 47
page 2 got 100 remaining 46
page 3 got 100 remaining 45
page 4 got 100 remaining 44
page 5 got 100 remaining 43
page 6 got 88 remaining 42
measurement_time_utc 2026-12-17T03:44:15.931540+00:00
total_count 588 fetched 588
by_event {'push': 467, 'pull_request': 121}
by_name {'ci': 469, 'evidence-scan': 119}
by_event_conclusion {('push', 'success'): 422, ('push', 'failure'): 22, ('pull_request', 'failure'): 6, ('pull_request', 'success'): 115, ('push', 'cancelled'): 23}
by_branch_top10 [('devin/phase11-ancillary-election-consent', 240), ('main', 33), ('devin/phase11-signature-rls-proof', 28), ('devin/phase11-security-identity-hardening', 26), ('devin/phase11-lifecycle-operations', 24), ('devin/phase11-legal-exports', 21), ('devin/phase11-signing-ui', 20), ('devin/phase11-signature-lifecycle', 19), ('devin/phase11-execution-gates', 15), ('devin/phase11-legal-rules', 15)]
main_runs 33
integration_runs 240
pr_event_runs 121
push_event_nonmain_nonintegration 194
completed_ci_runs 469 created_to_updated_minutes_total 8696.8 mean 18.54
main_ci_failures [('f1ee133', '2026-12-17T02:07:40Z', 'failure'), ('9cc70e2', '2026-12-17T01:33:43Z', 'failure')]
```

Earlier `00:00–02:30` subtotal retained for comparison: 472 total runs, 410 `ci`, 62 `evidence-scan`, 125 integration-branch runs, 409 completed `ci` runs, 8,599.6 created-to-updated minutes, mean 21.03.

Important interpretation limit: `created_to_updated_minutes_total` is wall-clock elapsed time including queue wait, not metered runner compute minutes.

## 5. Exact main failure job evidence

Command shape:

```python
# GET /actions/runs/49956592017/jobs?per_page=20
# GET /actions/runs/49951668898/jobs?per_page=20
```

Recorded output:

```text
run 49956592017
validate completed failure 2026-12-17T02:07:43Z 2026-12-17T02:11:30Z
 failed_step 21 Run npm run test 2026-12-17T02:10:55Z 2026-12-17T02:11:27Z
run 49951668898
validate completed failure 2026-12-17T01:33:46Z 2026-12-17T01:37:03Z
 failed_step 21 Run npm run test 2026-12-17T01:36:33Z 2026-12-17T01:37:01Z
```

## 6. Open PR state at measurement time

Command shape:

```python
# GET /pulls?state=open&per_page=100
```

Recorded output at `2026-12-17T02:25:50Z`, `2026-12-17T03:12:42Z`, and `2026-12-17T03:46:22Z`:

```text
open_pr_count 10
numbers [136, 132, 114, 105, 77, 72, 55, 44, 42, 41]
```

The initial Noe inventory at `2026-12-17T00:05:00Z` contained 48 PRs: #2, #3, #5–#42, #44, #55, #72, #77, #105, #114, #132, and #136.

## 7. Migration inventory and main/integration divergence

Command shape:

```bash
git ls-tree -r --name-only origin/main db/migrations
git ls-tree -r --name-only HEAD db/migrations
git diff --shortstat origin/main HEAD
git diff --numstat origin/main HEAD
```

Recorded summary:

```text
main migration_count 159 max 158 duplicates {136: ['0136_legal_audit_export_event_index.sql', '0136_signature_envelope_document_immutability.sql'], 158: ['0158_approval_evidence_type_relevance.sql', '0158z_approval_keying_lineage_bounds.sql']}
main contains legal0136 True contains sig0136 True has0248 False
integration migration_count 242 max 248 duplicates {158: ['0158_approval_evidence_type_relevance.sql', '0158z_approval_keying_lineage_bounds.sql'], 181: ['0181_legacy_nonindependent_verification_sweep.sql', '0181z_legacy_quarantine_transition.sql'], 204: ['0204_exact_reversal_journal_lineage.sql', '0204z_financial_approval_role_bootstrap.sql']}
integration contains legal0136 False contains sig0136 False has0248 True
tree_diff_shortstat 1550 files changed, 622438 insertions(+), 3524 deletions(-)
```

Category aggregation from direct tree `git diff --numstat origin/main HEAD` at `633e128`:

```text
lane-evidence files 872 adds 482262 dels 0
docs/evidence files 4 adds 44487 dels 42
db files 90 adds 17866 dels 144
docs files 58 adds 7587 dels 34
product-code files 154 adds 13374 dels 1720
tests files 179 adds 33954 dels 760
scripts files 45 adds 19150 dels 332
other files 148 adds 3758 dels 492
```

## 8. Integration evidence/coordination cost

Command shape:

```python
# git log --format='%H%x01%cI%x01%s' 7f33a19..HEAD
# classify subjects and inspect diff-tree paths for non-lane-evidence commits
# git diff --shortstat 7f33a19 HEAD
```

Recorded output:

```text
commits_since_full_silence 135
window_first_last 2026-12-16T23:36:36Z 2026-12-16T19:37:58-08:00
window_first_last_utc 2026-12-16T23:36:36Z 2026-12-17T03:37:58Z
laneish_counts {'qa': 1, 'pluto': 21, 'noe': 54, 'test(qa)': 2, 'gino': 4, 'atlas': 4, 'arsen': 2, 'test(security)': 1, 'chore(gate-c)': 1, 'fix(escrow)': 1, 'pat': 2, 'fix(metric)': 2, 'code-health': 3, 'validation': 2, 'metric': 1, 'angel': 4, 'compliance': 2, 'release-tester': 2, 'cto': 13, 'docs': 1, 'portal': 1, 'feat(gate-c)': 1, 'alva': 6, 'docs(strata)': 1, 'feat(metric)': 1, 'viktor': 2}
nonpure_evidence_commits 15
diffstat_since_silence 160 files changed, 15133 insertions(+), 29 deletions(-)
non_lane_diff_files ['app/portal/agreements/page.tsx', 'db/migrations/0248_posting_batches_source_unique_constraint_rename.sql', 'docs/future-strata-core-readiness-register.md', 'lib/integrated-validation-gate.ts', 'lib/integrated-validation-manifest.ts', 'package.json', 'scripts/daily-report.mjs', 'scripts/gate-c-evidence-registry.ts', 'scripts/gate-c-parameter-matrix-scan.ts', 'scripts/gate-c-parameter-matrix.ts', 'scripts/validate-v5-reference-fixtures.ts', 'tests/e2e/contractor-portal.spec.ts', 'tests/helpers/v5-golden-fixtures.ts', 'tests/seed/freeze-seed-readiness.test.ts', 'tests/unit/escrow-posting-batch-source-unique-binding.test.ts', 'tests/unit/gate-c-parameter-matrix.test.ts', 'tests/unit/integrated-validation-gate.test.ts', 'tests/unit/secdef-controlled-export-rate-count.test.ts', 'tests/unit/v5-golden-fixture-harness.test.ts']
```

Nonpure commit subjects in reverse chronological order:

```text
6005bce test(qa): add v5 golden fixture harness
5fd682f test(qa): enforce minimum consent-clean seed population
65d5210 test(security): formal SECDEF probe suite for controlled_export_rate_count_scoped (CTO directive)
d19720d chore(gate-c): register 0248 probe fixture arrangements scan-365..368
9df44c7 fix(escrow): name posting_batches source unique constraint — restore dead 23505 catch binding (migration 0248)
554cb41 fix(metric): clamp future-dated heartbeat timestamps in utilization
e82da0a validation: close integrated gate evidence fail-opens
8b3182b validation: register migration hash lineage probe
51df60b release-tester: integrated exact-commit validation machinery — manifest + fail-closed evaluator (increment 1)
bc16d13 docs: update strata readiness register through hardening chain
4303c9e portal: fix agreements completion-progress numerator denominator mismatch
a198788 feat(gate-c): arrangement-helper parameter/call-site matrix — closes scanner blind spot pinned in Pluto scan-318..336/349..359 adjudications
4b0105f fix(metric): remove host-specific v5 docs default
9edf302 docs(strata): update readiness register at merge train milestone
8cb85ad feat(metric): daily-report measurement machinery — CTO backbone
```

Stricter `00:00–03:37` commit-count measurement:

```text
integration_commits_since_0000 125
{'qa': 1, 'pluto': 20, 'noe': 54, 'test(qa)': 2, 'gino': 4, 'atlas': 4, 'arsen': 2, 'test(security)': 1, 'chore(gate-c)': 1, 'fix(escrow)': 1, 'pat': 2, 'fix(metric)': 2, 'code-health': 3, 'validation': 2, 'metric': 1, 'angel': 3, 'compliance': 2, 'release-tester': 2, 'cto': 10, 'docs': 1, 'portal': 1, 'feat(gate-c)': 1, 'alva': 3, 'docs(strata)': 1, 'feat(metric)': 1}
```

## 9. Escrow/migration critical-path state at integration head

Command shape:

```bash
git grep -n posting_batches_source_unique HEAD -- db/
git grep -n posting_batches_source_unique HEAD -- lib/actions/escrow.ts
git ls-tree -r --name-only HEAD db/migrations | grep '/0248'
```

Recorded output:

```text
db_constraint_literal_hits
HEAD:db/migrations/0248_posting_batches_source_unique_constraint_rename.sql:10:-- literal 'posting_batches_source_unique' — a catch that can never fire while
HEAD:db/migrations/0248_posting_batches_source_unique_constraint_rename.sql:26:     where c.conname = 'posting_batches_source_unique'
HEAD:db/migrations/0248_posting_batches_source_unique_constraint_rename.sql:45:      to posting_batches_source_unique;
escrow_constraint_literal_hits
HEAD:lib/actions/escrow.ts:304:    if (pgError.code === '23505' && pgError.constraint === 'posting_batches_source_unique') redirect('/escrow-reserves?error=interest-payment-idempotency-conflict');
HEAD:lib/actions/escrow.ts:533:    if (pgError.code === '23505' && pgError.constraint === 'posting_batches_source_unique') redirect('/escrow-reserves?error=maintenance-disbursement-idempotency-conflict');
migration0248 files integration ['db/migrations/0248_posting_batches_source_unique_constraint_rename.sql']
integration_migration_count 242
```

Interpretation update: at the earlier `e09bd51` anchor `0248` was absent and the literal had zero `db/` hits. By `633e128`, `0248` exists and the repair is independently verified on integration; final-candidate validation residuals remain as described in the analysis.

## 10. Historical branch-rewrite spot check

This measurement was taken at the earlier observation point before the CTO train doctrine ruling. It corroborated Noe/Pluto's rewrite finding mechanically.

Command shape:

```bash
git fetch origin refs/pull/10/head:refs/remotes/pr/10
git merge-base --is-ancestor a6e7edcffb4064d34cc98318f53bcc5ce01070f7 refs/remotes/pr/10
git rev-parse refs/remotes/pr/10^ origin/main
```

Recorded output:

```text
old a6e7edcffb4064d34cc98318f53bcc5ce01070f7
new c01b750c830a1f3fa40d2ce080f2207ef7fd5b3f
main 707dd0a5bc1b85ce8741334ca5dad0614f054961
old_ancestor_of_new False
new_parent_main True
old_in_integration True
new_in_integration False
new_files ['db/migrations/0098_performance_intelligence_foundation.sql', 'db/migrations/0099_performance_schema_refinements.sql', 'docs/PHASE10_ARCHITECTURE.md', 'docs/PHASE10_DATA_DICTIONARY.md', 'docs/PHASE10_LEGAL_PRIVACY_REGISTER.md', 'docs/PHASE10_REQUIREMENTS_TRACEABILITY.md', 'lib/performance/engine.ts', 'lib/performance/scoring.ts', 'tests/unit/database-foundation.test.ts', 'tests/unit/performance-schema.test.ts', 'tests/unit/performance-scoring.test.ts']
```

The separate API comparison against Noe's `00:05` inventory found all 17 then-open PRs #10–#26 had different current head SHAs. This is historical evidence of the rewrite mechanism, not a claim about current doctrine legality after CTO's explicit ruling.

## 11. New-canon closure/debt spot checks at `633e128`

Command shape:

```bash
git log --reverse --format='%h %cI %s' 8ce1c72..HEAD
git grep -n -i -E 'pr27|#27' HEAD -- lane-evidence/angel
```

Compact relevant output:

```text
de43694 angel: orphan-PR adjudication verified PASS — 68/68 mechanical, semantic residuals spot-checked, dispositions sound
dcc3c8d lane-evidence(cto): collapse authorization ruling — canon-visible record + forward rule
f26297b lane-evidence(cto): 0136 adjudication — retain both, renumber signature-envelope forward
4e754af angel: pin-defect resolution addendum — decertification + 0248 repair doctrine verified consistent
70727c4 lane-evidence(cto): main is product-only surface — convergence shape ruled
32cc1f1 lane-evidence(atlas): freeze-execution resource blocker - host saturation prevents attestation/driver fidelity
4303c9e portal: fix agreements completion-progress numerator denominator mismatch
88d16ce lane-evidence(cto): heavy validation executes on cloud sessions — host saturation ruling
51df60b release-tester: integrated exact-commit validation machinery — manifest + fail-closed evaluator (increment 1)
8b3182b validation: register migration hash lineage probe
e82da0a validation: close integrated gate evidence fail-opens
51618db lane-evidence(atlas): scriptEvidence integration gap finding - freeze-critical harness contract work identified
9df44c7 fix(escrow): name posting_batches source unique constraint — restore dead 23505 catch binding (migration 0248)
37aa859 lane-evidence(arsen): 0248 catch-binding repair evidence
23b3259 lane-evidence(atlas): chain transformer - G04-G10/G13 scriptEvidence with defect-faithful verdicts
491a378 lane-evidence(gino): regression-watch item 1 CLOSED — 0248 escrow binding repair verified PASS
fac7707 lane-evidence(noe): verify 0248 on fresh migration chain
8fac227 lane-evidence(pluto): review escrow 0248 repair methodology
633e128 lane-evidence(qa): close seed and v5 fixture validation
angel_pr27_grep_output <none>
```

Interpretation bound: absence of `pr27`/`#27` text under `lane-evidence/angel` at `633e128` supports the narrow open-debt claim; it is not proof that no local Angel work exists.

## 12. Mission-file identity

Command shape:

```python
from pathlib import Path
import hashlib,datetime,os
p=Path(r'C:/Users/scara/lane-missions/devin-coach.txt')
b=p.read_bytes()
print(hashlib.sha256(b).hexdigest(), datetime.datetime.fromtimestamp(os.path.getmtime(p), datetime.timezone.utc).isoformat(), len(b))
```

Recorded output:

```text
mission_sha256 ced80b359e681d928680b3b5295997e632b5eb49481d8f21ffc0310cd7d6dd98
mtime_utc 2026-12-16T05:10:31.117422+00:00
bytes 2518
```

## 13. Publication-window update measurements

Commands were run after fetching `origin/devin/phase11-ancillary-election-consent` at `90f90a3`, during validation/rebase of this report. Commit timestamps are mixed UTC/local because they record committer timestamps exactly as git prints them.

Command shape:

```bash
git log --reverse --oneline 633e128..origin/devin/phase11-ancillary-election-consent --format='%h %ad %s' --date=iso-strict
git grep -i -E 'pr27|pr #27' origin/devin/phase11-ancillary-election-consent -- lane-evidence/angel
```

Recorded output:

```text
publication_window_commits 28
c07e9b8 2026-12-17T03:38:53Z lane-evidence(noe): narrow escrow 0248 proof scope
6bfb797 2026-12-16T19:37:08-08:00 release-tester: integrated-validation convergence delta — canon class, inconclusive semantics, drift guard
19517ea 2026-12-17T03:41:58Z test(escrow): bind exact 0248 constraint shape and catch sites
ba81880 2026-12-17T03:43:19Z lane-evidence(noe): flag drift-check main surface defect
24d7859 2026-12-17T03:43:20Z lane-evidence(pluto): flag validation evidence dependency residual
3042c75 2026-12-17T03:44:09Z lane-evidence(noe): bind evidence dependency surface rule
57c3601 2026-12-16T19:43:47-08:00 lane-evidence(arsen): escrow regression corroboration green 8/8+11/11
b0d1b12 2026-12-17T03:45:32Z lane-evidence(noe): refresh post-0248 merger shape and renumber packet
c4bf761 2026-12-17T03:45:41Z lane-evidence(pluto): close 0248 hardening residuals
618e6ce 2026-12-16T19:44:19-08:00 feat(gate-c): extend parameter matrix to full createSessionUser arrangement family — 19 helpers, const-resolution, approved-dynamic exceptions
d921122 2026-12-17T03:46:52Z lane-evidence(noe): tighten renumber preservation acceptance
a90c191 2026-12-17T03:48:09Z lane-evidence(noe): require external candidate identity binding
b626d13 2026-12-17T03:48:49Z lane-evidence(noe): reconcile migration manifest generator doctrine
e286af9 2026-12-17T03:49:22Z lane-evidence(pluto): reprobe gate-c scanner residuals
688e9dd 2026-12-17T03:49:51Z lane-evidence(noe): publish pre-convergence critical path register
8c1797b 2026-12-17T03:50:10Z lane-evidence(noe): widen gate-c scanner residual closure
b17486e 2026-12-16T19:49:03-08:00 angel: migration 0248 independently live-verified — rename/idempotency/fail-loud fired on scratch clone
4b2fb7b 2026-12-17T03:51:54Z lane-evidence(noe): record angel 0248 verification
cdc1e11 2026-12-16T19:50:40-08:00 lane-evidence(code-health): scan-hardening extension evidence + arrangement inventory + typecheck corroboration
c1bcb60 2026-12-17T03:52:54Z test(validation): remove lane-evidence dependency from product tests
f10b6c7 2026-12-16T19:52:02-08:00 lane-evidence(alva): ci-red diagnosis — gate-c portal-spec pin drift, not the 0248 repair; repair independently verified PASS
5522f10 2026-12-17T03:54:29Z lane-evidence(pluto): broaden evidence surface dependency scan
36ebfa2 2026-12-17T03:56:15Z test(validation): bind packs to external candidate identity
a38c700 2026-12-16T19:54:13-08:00 lane-evidence(pat): V5 conformance delta 2 — 0248 repair verified, 45 landings CONFORMANT
6609d9e 2026-12-16T19:42:30-08:00 lane-evidence(metric): heartbeat — seed in snapshot phase
77a1905 2026-12-16T19:55:31-08:00 lane-evidence(metric): METRIC-EDGE-1 mechanical verdict — trailing-window synthesis confirmed
f7e0562 2026-12-17T03:59:54Z lane-evidence(pluto): external candidate binding residual review
90f90a3 2026-12-17T04:00:00Z test(evidence): enforce product evidence dependency boundary
tip 90f90a3
angel_pr27_matches <none>
angel_pr27_grep_exit 1
```

A read-only GitHub API page queried at approximately `2026-12-17T04:03Z` contained the 100 most recent workflow runs. Recorded summary:

```text
now 2026-12-17T04:03:01.949844+00:00
api returned 100
created range 2026-12-17T03:19:18+00:00..2026-12-17T04:02:48+00:00
workflow counts ci=51 evidence-scan=49
integration-branch ci runs in page 50
ci conclusions in page success=40 failure=8 in_progress_or_unfinished=3
```

This page is not comparable to the full `00:00–03:40` aggregate because GitHub's first page only covered the latest high-frequency window. It is used only as evidence that the event cadence continued during publication.

## 14. Second publication-window fetch (`90f90a3..6d74b8c`)

A second fetch/rebase occurred before push. Command shape:

```bash
git log --reverse --oneline 90f90a3..origin/devin/phase11-ancillary-election-consent --format='%h %ad %s' --date=iso-strict
```

Recorded output:

```text
ea67139 2026-12-17T04:00:57Z lane-evidence(noe): record candidate binding residuals
f023975 2026-12-16T20:01:29-08:00 lane-evidence(avatar): portal binder verification + e2e validation green
ba31a7d 2026-12-16T20:02:25-08:00 lane-evidence(gino): G1 golden-fixture harness verification PASS — anti-vacuity properties confirmed
91d1370 2026-12-16T20:02:36-08:00 lane-evidence(metric): EDGE-1 contract/test coverage analysis — gap reported, no implementation per assignment
3149411 2026-12-17T04:03:43Z lane-evidence(pluto): product evidence boundary residual review
a02af48 2026-12-16T20:03:26-08:00 lane-evidence(atlas): scriptEvidence emitter non-vacuity repair + full driver coverage
95a40e7 2026-12-17T04:04:37Z test(gate-c): reanchor portal and escrow fixture registrations
e5ca0d5 2026-12-17T04:05:20Z lane-evidence(noe): record evidence scanner residuals
ee9e9d5 2026-12-16T20:05:05-08:00 fix(gate-c): close matrix evasion classes — unresolved inputs fail closed, alias detection, bound dynamic exceptions (pluto residual review)
6d74b8c 2026-12-17T04:07:50Z lane-evidence(pluto): reprobe scriptevidence emitter repair
```

Interpretation bound: these ten commits are why the analysis publication update uses `6d74b8c`, not `90f90a3`, as its final canon anchor. They include the Gate-C reanchor, Gate-C matrix repair, product/evidence scanner residual review, and scriptEvidence re-probe. They do not yet contain an independent Pluto closure verdict for the Gate-C matrix repair.

## 15. Third publication-window fetch (`6d74b8c..c72b234`)

A third fetch/rebase occurred before push. Command shape:

```bash
git log --reverse --oneline 6d74b8c..origin/devin/phase11-ancillary-election-consent --format='%h %ad %s' --date=iso-strict
```

Recorded output:

```text
06d8d5a 2026-12-17T04:08:52Z lane-evidence(atlas): close script evidence hidden-doc and g14 holes
4ba04ff 2026-12-16T20:09:02-08:00 lane-evidence(metric): heartbeat — EDGE-1 verdict pushed, scale seed in progress
00c99b3 2026-12-17T04:09:42Z lane-evidence(noe): refresh gate-c scanner closure status
29b0792 2026-12-16T20:09:56-08:00 fix(gate-c): re-pin drifted fixture registrations and register portal agreements callbacks — restore zero-count scan
8b26a1a 2026-12-17T04:11:56Z lane-evidence(pluto): reprobe gate-c matrix closure
c72b234 2026-12-17T04:12:24Z lane-evidence(pluto): close scriptevidence transformer residuals
```

Interpretation bound: the final report text uses `c72b234` as its publication anchor. Pluto's Gate-C re-probe confirms the original IIFE/factory/alias classes fail closed but records mutable-module-const and dynamic-evaluation residuals; Pluto's scriptEvidence re-probe closes transformer-level residuals while leaving SE-R3 assembler/validator execution open.

## 16. Gate-C registry duplicate-collision measurement

Command shape:

```python
import re
s=open('scripts/gate-c-evidence-registry.ts',encoding='utf-8').read()
for x in ['scan-297','scan-298','scan-368','scan-369','scan-370']:
    print(x,len(re.findall(r'id: "'+x+r'"',s)))
```

Recorded output at publication anchor `c72b234`:

```text
scan-297 1
scan-298 1
scan-368 1
scan-369 2
scan-370 2
```

Line locations recorded with a second Python scan:

```text
id scan-369 lines [7105, 7142]
id scan-370 lines [7123, 7160]
validateGateCRegistry line [7180]
```

Interpretation bound: the two `scan-369` entries and two `scan-370` entries bind the same file/line/hash callbacks but carry different owner/approval/justification provenance. `validateGateCRegistry` at the anchor checks migrationDb select-only eligibility only; it does not enforce id uniqueness. This measurement substantiates the duplicate-work collision finding without modifying product code.

## 17. Validation of this appendix

No secrets were used or printed. API outputs above contain only public repository metadata: run IDs, branch names, SHAs, timestamps, statuses, workflow names, and PR numbers. No database, server, browser, build, destructive git operation, or application mutation was run for this process report.
