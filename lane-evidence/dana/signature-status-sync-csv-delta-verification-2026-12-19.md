# Dana Verification — Signature Status Synchronization CSV Dedup/Repair Delta (P11-021)

**Date:** 2026-12-19
**Lane:** dana
**Docs commit under review:** `e1ff9e80 docs(technical-writer): repair signature status sync CSV dedup`
**Writer artifact:** `lane-evidence/technical-writer/signature-status-sync-dedup-repair-2026-12-19.md`
**Requirement:** P11-021 Signature status synchronization
**Scope discipline:** additive verification evidence only; no product, migration, test, script, legal-source, generated legal-document, or documentation-canon mutation authorized or performed.

## Executive verdict

**Substantially corroborated in bounded static/pure scope, with two precision defects/ambiguities that prevent an unqualified full corroboration.**

The central CSV repair is accurate:

- pre-repair P11-021 col6 duplicated col7 verbatim and both dropped the matrix's backticks around `` `requiresDirectProviderReconciliation` ``;
- post-repair col7 now matches the matrix evidence cell verbatim, including backticks;
- post-repair col6 names the actual five-file test inventory rather than duplicating the verification narrative;
- all 37 P11 implementation/evidence/status cells match the Phase 11 matrix verbatim under exact comparison;
- the writer's exact residual queue of 25 P11 rows whose col6 still equals col7 is accurate;
- the implementation-drift statements are substantially accurate: the original lifecycle/generation batch migration files were removed by freeze commit `2b46dc2f`, the current tree has 244 migrations, and no lifecycle-trigger generation wiring is present in the current product tree.

The verdict is not unqualified because:

1. the surviving migration shorthand `0118-0123 webhook/reconciliation hardening` is compressed/misleading if read as an inclusive webhook-only inventory: `0121_manual_execution_independent_review.sql` is inside that numeric range and is unrelated to signature webhooks/reconciliation. The exact signature-specific migrations are `0118`, `0119`, `0120`, `0122`, and `0123`; and
2. the writer artifact's bare phrase "migrations 0248-0251" omits that migration number `0248` currently exists again as the unrelated `0248_posting_batches_source_unique_constraint_rename.sql`. The historical batch files named `0248`–`0251` were indeed deleted by the freeze commit, but the bare number range is ambiguous without filenames or reuse qualification.

These are documentation-precision defects, not evidence that the CSV repair failed. Runtime webhook database behavior remains **INCONCLUSIVE** on this Windows host because the local DB/auth environment is absent. This report is development/fast-follow evidence only and is non-certifying under the CTO Linux/evidence-semantics posture.

## Canon and fleet context read

Read before/while verifying:

- latest CTO artifacts visible in the lane include the negative-evidence/process-history decision-package addendum, management certification package, CICN alias adjudication, VPK pin/probe adjudications, and supplementation chronology ruling;
- the newest compliance artifact observed during verification is `supporting-controls-dana-concordance-assessment-2026-12-19.md`, which adopts Dana's additive typed-evidence findings as TE-DOC-R2 and records full approval-event concordance under AE-DOC-R1;
- none of those artifacts directly changes P11-021 signature webhook facts;
- no corrective approval-event/typed-evidence documentation row had landed at scan time;
- non-lane product/docs/test/migration diff count since `e1ff9e80` through the fetched integration head was **0**.

## Object identities

Measured in the current working tree before local evidence commit:

| object | canonical-LF SHA-256 / identity | bytes / count |
|---|---:|---:|
| writer artifact | `73953cb2879444b50129a75b4b0da0031f99e1351c145e766ee9abaf8635080b` | 3,925 canonical bytes |
| `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `31ed0f2bc098e7748aea1b8d5a501f2dd637cbe4ce1ebab1d7a152dfc3570478` | 183,554 canonical bytes |
| `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `3bb4294d0b20a17894224647bab2622f95ac822e17e0ffc64c2502063e94fe94` | 66,118 canonical bytes |
| P11-021 CSV logical row | `2c8c72cb6df9a625af2d4541fad068acf8f4fd1117c75d2236d000fceffd495d` | 2,222 bytes |

The CSV file is uniform CRLF in the working tree (176 CRLF line endings, zero lone LF/CR, zero trailing whitespace). Canonical-LF hashes above normalize CRLF to LF.

## Positive static probe

Probe artifacts:

- implementation: `lane-evidence/dana/probe-signature-sync-csv-delta-positive.mjs`
- machine output: `lane-evidence/dana/probe-signature-sync-csv-delta-positive-output.json`
- console run: `lane-evidence/dana/probe-signature-sync-csv-delta-positive-run.txt`

Result: **PASS — 10/10 groups, 64/64 controls.**

Probe groups:

1. traceability consistency;
2. structural audit claims;
3. writer artifact/test inventory;
4. migration surface;
5. route surface;
6. test-inventory truthfulness;
7. missing-scope honesty;
8. implementation-drift state;
9. documentation-imprecision detection;
10. precision boundaries.

Important probe outputs:

- P11 rows: 37;
- matrix/CSV mismatches: zero for implementation, evidence, and status cells;
- duplicated P11 inventory rows remaining: exactly `P11-001` through `P11-020`, `P11-022` through `P11-025`, and `P11-032` — 25 rows;
- all 48 P10 rows still carry the col6==col7 artifact class, consistent with the writer's out-of-scope completeness note;
- matrix bounded duplication scan: zero exact repeated sentences within rows and zero shared 12-word shingles across rows;
- production call sites invoking `reconcileSignatureEnvelope`: none outside the service primitive/tests.

Probe PASS is evidence that the probe's static consistency controls passed; it is not independent proof of runtime database behavior and is not certification evidence.

## Traceability repair verification

### Commit scope

`git show --name-only e1ff9e80` contains exactly:

- `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`
- `lane-evidence/technical-writer/signature-status-sync-dedup-repair-2026-12-19.md`

The Phase 11 matrix file was not changed by the repair commit. The CSV diff is confined to the P11-021 logical row.

### Pre/post state

The parent CSV row had:

- col6 exactly equal to col7;
- no backticks around `requiresDirectProviderReconciliation` in either cell.

The current row has:

- col6 exactly equal to the declared test inventory:
  - `tests/unit/signature-webhook-control-plane.test.ts`
  - `tests/unit/signature-webhook-hardening.test.ts`
  - `tests/unit/signature-webhook-route-cutover-contract.test.ts`
  - `tests/unit/signature-service.test.ts`
  - `tests/unit/legal-lifecycle-operations.test.ts`
- col7 exactly equal to the matrix evidence cell, including `` `requiresDirectProviderReconciliation` ``;
- classification unchanged at `Partially implemented`;
- the direct-provider-reconciliation caveat retained in the implementation gap/risk cells.

This corroborates the writer artifact's central repair claims.

## Implementation-surface verification

Static inspection corroborated the row's narrow implementation claims in migration `0227` and the route:

- sensitive webhook headers are redacted before persistence using the authorization/cookie/secret/token/api-key/signature/webhook-endpoint exclusion pattern;
- request body size is bounded;
- synthetic HMAC validation is database-reproduced, fixed-length compared, and rotation-overlap bounded;
- webhook timestamps are freshness bounded;
- verified matching-envelope events retain parsed full payload JSON;
- quarantined/nonmatching/nonverified events retain metadata-only redacted evidence with hash/byte counts;
- provider event identifiers deduplicate through organization/provider/event conflict handling;
- signature events, processing events, and webhook-confirmation reconciliation rows are written;
- watermark and terminal-state logic uses `ignored_existing_terminal`, `ignored_stale_event`, `terminal_applied`, and `ignored_nonprogressing_event` outcomes and avoids terminal regression;
- accepted webhook output/evidence is explicitly marked as requiring direct provider reconciliation;
- the route keeps non-synthetic providers closed, uses anonymous governed control-plane functions, binds exact endpoint identity, resolves only server-side environment-derived secret material, and returns `requiresDirectProviderReconciliation`.

The exact relevant migrations `0112`, `0113`, `0118`, `0119`, `0120`, `0122`, `0123`, and `0227` exist. As noted above, the range shorthand in the row is compressed because `0121` is unrelated manual-execution-review machinery.

## Test-inventory truthfulness

Static inspection corroborates the five-file inventory and its relevance:

- `signature-webhook-control-plane.test.ts` covers atomic evidence write, invalid signatures/stale timestamps/malformed bodies, dedupe, quarantine caps, prehashed rate-limit consumption, approved exact-endpoint configuration, oversized-body nonretention, cross-tenant denial, and terminal/watermark progression;
- `signature-webhook-hardening.test.ts` covers redacted quarantined payloads, service-level body/rate caps, endpoint identity, governed-route dedupe, non-synthetic closure, unresolved secrets, configuration binding, freshness, quarantine retention, trusted-proxy mode, and derived-secret rotation overlap;
- `signature-webhook-route-cutover-contract.test.ts` ratchets the exact governed-function route boundary;
- `signature-service.test.ts` line 113 observes `accepted.requiresDirectProviderReconciliation === true`;
- `legal-lifecycle-operations.test.ts` covers direct-provider reconciliation not regressing a terminal envelope and completing reconciliation evidence.

No committed test was found that treats webhook reconciliation as satisfying a legal-execution gate. The matrix's caution on that point is accurate in the bounded static search.

## Missing-scope honesty

The row's missing-scope statements are consistent with the current tree in bounded static scope:

- `reconcileSignatureEnvelope` exists as a service primitive and is exercised by tests, but no automated production route/scheduler/script invoker was found;
- webhook secret resolution is environment-reference-derived (`secret:env:` plus process environment access), not managed secret ownership;
- non-synthetic providers remain closed pending sandbox credentials, management authorization, and vendor/security review;
- the row retains the automated real-provider polling/reconciliation, managed-secret-ownership, and edge/WAF caveats.

Absence scans are exact-needle/static bounded; they are not proof that no future or indirect implementation exists outside the searched current tree.

## Implementation-drift check

The probe corroborated:

- current migration count: **244**;
- freeze commit subject: `freeze enforcement: byte-exact restoration of product surfaces to pre-violation state`;
- original batch migration files `0248_reference_only_legal_manifest_eligibility.sql`, `0249_walkaway_transaction_input_nullable_economics.sql`, `0250_generated_document_presentation_approvals.sql`, and `0251_contract_transaction_input_36_month_term.sql` are deleted in `2b46dc2f` and absent now;
- no lifecycle-trigger generation wiring was found in the current `app/`/`lib/` product tree under the bounded needle scan;
- the writer's 22:58 batch timing corresponds to the lifecycle-wiring commit's committer hour/minute, even though related individual product commits have earlier author timestamps.

Precision ambiguity: because `0248_posting_batches_source_unique_constraint_rename.sql` exists now, the artifact should have named the deleted files rather than relying on bare migration numbers `0248-0251`.

## Validation evidence

| validation | result | evidence artifact |
|---|---|---|
| positive static probe | PASS, 10/10 groups, 64/64 controls | `probe-signature-sync-csv-delta-positive-output.json` / `-run.txt` |
| targeted pure Vitest: route-cutover + Phase 11/12 traceability files | PASS, 3 files, 34 passed, 1 todo | `signature-sync-pure-vitest.txt` |
| exact writer traceability Vitest command | PASS, 2 files, 31/31 tests | `signature-sync-traceability-vitest.txt` |
| DB-backed signature/lifecycle test attempt | **INCONCLUSIVE** — 4 files failed before assertions; 32 tests environment-failed, 1 passed; missing `DATABASE_URL`/`AUTH_SECRET` | `signature-sync-db-attempt.txt` |
| TypeScript typecheck | PASS, exit 0 | `signature-sync-typecheck.txt` |
| migration-list validation | PASS, 244 migrations, manifest hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` | `signature-sync-structural-validation.txt` |
| Phase 12 structural validation | PASS, 175 requirements | `signature-sync-structural-validation.txt` |
| legal validation | PASS, 49 documents / 185 decision rows, with execution blockers retained | `signature-sync-legal-validation.txt` |
| integration-contract validation | PASS, synthetic/mock-only | `signature-sync-integration-contract-validation.txt` |

The DB-backed failures are environmental: local `DATABASE_URL` and `AUTH_SECRET` are absent, so tests fail during environment/database setup before product assertions. They are not product failures, but they also mean governed webhook runtime behavior is **not verified here**.

## Residual defects and required interpretation

1. **Compressed migration range.** `0118-0123` includes unrelated `0121_manual_execution_independent_review.sql`. The exact signature-webhook sequence in that interval is non-contiguous. This is a surviving row/artifact precision defect, though not one introduced by the CSV dedup repair.
2. **Ambiguous reverted-migration numbering.** The writer artifact should qualify that the deleted 2026-12-17 batch files used numbers `0248`–`0251`, because `0248` is now occupied by an unrelated posting-batch migration. The historical substance is correct; the identifier shorthand is ambiguous.
3. **Duplication-audit wording is under-specified.** The writer says zero cross-row shared long fragments without defining the algorithm. Dana independently corroborated zero exact repeated sentences within rows and zero shared 12-word shingles across rows, but cannot certify every possible meaning of "long fragments."
4. **Runtime remains inconclusive.** No local DB-backed proof exists for the governed webhook ingestion path. Static and pure test evidence only.
5. **Narrow documentation repair.** This delta repairs CSV traceability text. It does not implement automated real-provider reconciliation, managed secrets, edge/WAF controls, production signature activation, or any CO01–CO20 control objective.

## CO01–CO20 impact

**None.** This is a Phase 11/12 traceability documentation repair. It does not alter the final consolidated CO01–CO20 posture, does not satisfy CO20, and does not change any matrix verdict.

## Lane-conduct attestation

All Dana changes are confined to `lane-evidence/dana/`. `build/legal-validation.json` was dirtied by the legal validator as expected and was not staged or committed. No force-push, product mutation, migration mutation, test mutation, or documentation-canon mutation was performed.
