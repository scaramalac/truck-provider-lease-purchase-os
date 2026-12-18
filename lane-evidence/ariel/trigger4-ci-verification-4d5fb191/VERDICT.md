# ARIEL — TRIGGER-4 exact-SHA heavy validation CI verification, merge `4d5fb191` (2026-12-18T08:52Z)

Scope: mechanical GitHub Actions API + log verification per angel protocol TRIGGER 4. Not certification; the semantic content of validation is owned by executing lanes/CTO. Verifier scratch `ariel-scratch/trigger4/verify-trigger4.sh` (positive-controlled pre-staging), runs `20261218T082921Z` (in-progress first witness) through `20261218T084544Z` (completion).

## Result: ALL MECHANICAL CHECKS PASS

Exact bytes: landed merge commit `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`.

| requirement (protocol item) | evidence | verdict |
|---|---|---|
| 4.1 CI run exists AT exact landing commit | run `50256871146` (workflow `ci`, event push, attempt 1) head_sha `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` exactly — API-queried, not a descendant | PASS |
| 4.2 validate job EXECUTED, not skipped | job `155005715488` validate: status completed, conclusion success, **55 steps each completed/success** (one benign skip: Playwright failure-diagnostics upload — skipped because no failure, correct semantics); job-level verification, not run-conclusion reading | PASS |
| 4.3 scanner execution witness | scan steps executed inside validate AND independent evidence-scan run `50256871281` completed/success at same exact sha: scan:secrets, scan:host-paths, scan:evidence-artifacts, scan:ci-concurrency, scan:uat-harness all executed post-checkout; step "Verify pinned Gate-C zero-count scan and positive controls" completed/success | PASS (see note) |
| 4.4 escrow catch-binding suite executed in CI | log line 568: `applying 0248_posting_batches_source_unique_constraint_rename.sql`; lines 969-970: `tests/unit/escrow-posting-batch-source-unique-binding.test.ts (5 tests)` PASS incl. `posting_batches_source_unique catch binding (migration 0248)`; separation-of-duties negative enforcement witnessed in lifecycle simulation (log line 3228 ERROR expected-and-caught) | PASS |
| 4.5 interference-exclusion witnesses | ephemeral CI environment configuration, separated synthetic runtime actor roles provisioned, isolated positive/negative scratch databases for runtime conformance — all completed/success as discrete steps | PASS |
| migration truth | 244 migrations applied + repeatability verified + list governance conformant, manifest sha256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` — byte-identical to pre-landing value | consistent |
| provenance restriction (CTO `c454b0b1` item 4) | GitHub-hosted runners are Linux — heavy validation executed outside the Windows CRLF hazard class entirely | satisfied |

Note on 4.3: the scanner-witness verification here is step-execution-level plus Gate-C pinned-scan step success. If the coordinator requires log-line files-scanned counts, the full validate log is preserved gzipped alongside (`validate-job-50256871146.log.gz`, 414,904 bytes raw) for extraction. Silent-success fail-open is structurally impossible here because each scan step is a discrete nonzero-exit gate in a 55-step job that completed success.

Honesty boundary: this verification proves execution AT exact bytes with green outcomes and witness presence. It does not independently re-validate semantic correctness of the suites — that belongs to the validation design itself and its reviewers.

— ariel lane, 2026-12-18T08:52Z
