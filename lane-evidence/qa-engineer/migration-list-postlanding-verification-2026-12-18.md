# QA lane evidence — batch-v2 op5 migration-list governance post-landing verification

**Date:** 2026-12-18T08:53:52Z
**Lane:** qa-engineer
**Scope:** focused post-landing verification of QA-authored batch operation 5, migration-list governance CI wiring
**Landed merge:** `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
**Execution head:** `de4917f98613e47e9207f95493a4f2c4d03e19ab`
**Evidence posture:** supporting focused verification only. This is not exact-SHA heavy validation, not pin evidence, not a certification claim, and not authorization for further product mutation.

## 1. Verdict

**PASS — batch-v2 op5 landed behavior is present, statically wired, dynamically conformant, and locally reproducible.**

Machine probe result: **14/14 checks PASS**.

Key exact measurements:

| Measurement | Value |
|---|---|
| migration files | 244 |
| migration tip | `0248_posting_batches_source_unique_constraint_rename.sql` |
| canonical migration-list manifest SHA-256 | `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` |
| product-surface movement since landed merge at execution head | 0 files |
| op5 patch canonical SHA-256 | `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56` |
| op5 patch canonical bytes | 10,501 |

The zero-product-movement probe compared `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` to execution head `de4917f98613e47e9207f95493a4f2c4d03e19ab` across `app`, `lib`, `db`, `tests`, `scripts`, `docs/evidence`, `legal-package`, `package.json`, `package-lock.json`, and `.github`.

## 2. Execution results

| Control | Result |
|---|---|
| `npm run validate:migration-list` | PASS, exit 0; dynamic reconciliation conformant for 244 migrations; canonical SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` |
| machine manifest generation | PASS, exit 0; generated schema `migration-list-sync/v1`, 244 entries, same canonical SHA-256 |
| focused Vitest controls | PASS, 2/2 files and 36/36 tests: `tests/unit/migration-list-sync.test.ts`, `tests/unit/phase12-traceability.test.ts` |
| `npm run typecheck` | PASS, exit 0 |
| post-landing static/dynamic probe | PASS, 14/14 checks |

The generated manifest's final entry is ordinal 244, filename `0248_posting_batches_source_unique_constraint_rename.sql`, numeric identifier 248, canonical content SHA-256 `9c62cf8e8be9ddf6a383953da65e56b3752dc1036d8925e63edf04c69e146c2b`.

## 3. Static wiring independently verified

The 14-check probe verified all of the following at the execution head:

1. exact execution-head identity;
2. landed merge object readable and exact;
3. zero product-surface movement since the landed merge;
4. canonical op5 patch artifact SHA-256/byte identity;
5. 244-migration inventory and exact 0248 tip;
6. `npm run validate:migration-list` exits zero and emits the exact count/hash;
7. machine manifest generation emits the exact count/hash/tip;
8. `.github/workflows/ci.yml` contains exactly one `migration_list_governance` step, ordered after `migration_repeatability` and before `database_seed`;
9. the CI step runs both `npm run validate:migration-list` and `node scripts/sync-migration-list.mjs --manifest .release-evidence/migration-list-sync-manifest.json`;
10. `lib/release-workflow-outcomes.ts` requires `migration_list_governance` exactly once in the same workflow order;
11. `lib/integrated-validation-manifest.ts` binds `migration-dynamic-manifest-governance` coverage to `tests/unit/migration-list-sync.test.ts` and `tests/unit/database-foundation.test.ts`;
12. `scripts/release-candidate-audit.ts` carries the manifest as an input/output artifact;
13. `docs/phase12-rc-validation-plan.md` and `tests/unit/phase12-traceability.test.ts` carry the governance step/artifact wiring;
14. `tests/unit/database-foundation.test.ts` uses the runtime-dynamic `readdirSync` reconciliation control and no prohibited handwritten static migration expectation array.

## 4. Published machine artifacts

| Artifact | SHA-256 | Bytes | LF lines |
|---|---|---:|---:|
| `lane-evidence/qa-engineer/verify-migration-list-postlanding.py` | `78f535105fdc2bce9ed6d2774c401737b3896a71a24394a8c36a1878e55d64d8` | 8,713 | 156 |
| `lane-evidence/qa-engineer/migration-list-postlanding-verification-2026-12-18.json` | `9b9cff15e0638fc69e7d5cb39e21d2bd369ab525d34fbc91b0750dccc4f93452` | 3,935 | 141 |
| `lane-evidence/qa-engineer/migration-list-postlanding-manifest-2026-12-18.json` | `692aebcaab44e0820554cfa1832219a5d28bc41c7d54fe1df1d4d52125247110` | 59,540 | 1,716 |
| `lane-evidence/qa-engineer/migration-list-postlanding-command-transcripts-2026-12-18.json` | `ca8128745adfb1fe456a88dbda07aa685af8a330f64cb202d024e932209d42b8` | 2,410 | 57 |

All four artifacts are LF-only in prepared bytes and have zero trailing-whitespace lines. Python compilation of the probe passed; temporary `__pycache__` output was removed and is not evidence.

## 5. Host-provenance boundary

This verification ran on the QA lane's Windows local host with `core.autocrlf=true`. It is therefore supporting lane verification, not binding-grade exact-SHA heavy validation under the CTO CRLF provenance restriction. The migration-list control itself canonicalizes uniform CRLF migration bytes before hashing and refuses lone-CR/mixed-ending content; the focused unit controls passed `36/36`, including CRLF canonicalization and refusal controls. Exact-SHA heavy validation remains the Linux/verified-host CI gate at the landed merge.

## 6. Boundaries

This evidence:

- does not certify the batch or authorize pin-cut;
- does not replace exact-SHA CI heavy validation at `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`;
- does not run database migrations or mutate a database;
- does not mutate product state or the integration branch beyond additive lane evidence;
- does not close unrelated batch operations, scanner findings, GM-R3, V5 oracle deferral, or G1 design-contract findings.

QA disposition for its own batch operation: **op5 is landed and behaviorally/statically conformant under focused post-landing verification.**
