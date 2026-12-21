# Pluto lane — test-isolation repair execution evidence

**Date:** 2026-12-21  
**Lane:** Pluto  
**Status:** implementation candidate complete and validated; published for required independent review  
**Review branch:** `devin/pluto-test-isolation-repair`  
**Validated implementation head:** `d6a33662a8680999ea9ecfeb4965e34594aa9b8d`  
**Validated implementation tree:** `7045931956d483d6bc7d5577ae8831ea6810ef72`  
**Implementation merge-base:** `7d9c3a5543aea21ae0c0d740a44278c6217c158e`  
**Landing posture:** not landed by Pluto; two independent PASS reviews are still required before integration landing

## 1. Executive verdict

The post-certification test-isolation repair is implemented. The repaired suite passed the complete restoration gate at the exact validated head:

- one serial full-suite run: PASS;
- three independent fresh-database `--maxWorkers=4` full-suite runs: PASS;
- three independent fresh-database default-worker full-suite runs: PASS;
- every matrix run used a freshly cloned database and a deleted Vitest results-cache file;
- every full-suite run passed all 161 files, with 1539 passed tests, 13 todo, and 0 failed;
- the demonstrated `rob-validation-guards` inter-file fixture dependency is removed in standalone and shuffled ordering runs;
- the focused collision family passes in parallel at the final exact head.

Mean full-suite wall time recovered from 203 seconds serial to 68.3 seconds at four workers (2.97x; 66.4% wall reduction) and 48.0 seconds at default workers (4.23x; 76.4% wall reduction). These are measured wall-clock results on this 8-core VM, not a guarantee for other hosts.

This evidence does **not** authorize landing by itself. It does not certify product behavior beyond the tested suite, does not independently adjudicate the Gate-C registration, and does not override the two-independent-PASS requirement.

## 2. Implementation chain

The review branch contains seven implementation commits:

| commit | subject |
|---|---|
| `a756b7295db20153f6655be8b56516ef197370f1` | `test(isolation): construct collision-proof validation fixtures` |
| `6ff587e991b37aa628e1c5f6aa3f29e304355cc2` | `test(inventory): re-pin audit fallback line numbers` |
| `b7ce6513f7cbacfd74f1b52c3461111e7d8ad71e` | `test(isolation): sweep transitive lifecycle fixture coupling` |
| `636d9adbf7337fe8274beceab1a21db06e81e719` | `test(isolation): bind oversized webhook evidence by body hash` |
| `b86a29a577c98db25b7c6483021503ed3f006fd6` | `test(isolation): scope legal report fixtures by organization` |
| `08f978a5ff2c92925da7bd4a07fe530f74b187d8` | `test(isolation): privatize immutable legal artifact fixture` |
| `d6a33662a8680999ea9ecfeb4965e34594aa9b8d` | `test(isolation): scope legal corpus assertions to seed organization` |

Diff size at validated head: 22 files changed, 413 insertions, 213 deletions.

Changed surfaces:

- `tests/unit/helpers.ts`;
- fourteen test/fixture files in the canonical isolation collision/lifecycle/signature surface;
- both `rob-validation-guards` fixture arrangements;
- `legal-reports`, `contract-generation`, and `legal-package` falsification repairs;
- `scripts/gate-c-evidence-registry.ts` and `scripts/gate-c-parameter-matrix.ts` for transparent scanner registration and line re-pins.

## 3. Isolation repair actually performed

### 3.1 Collision-proof fixture constructors

`tests/unit/helpers.ts` now provides migration-fixture-lane constructors using collision-proof UUID/hex/tags for private:

- users;
- contractor records;
- equipment units;
- escrow accounts defaulting to `maintenance_reserve`;
- document objects;
- governance controls;
- tax-compliance filings;
- minimal contract arrangements.

`maintenance_reserve` is the deliberate default because new `security_escrow` account creation is prohibited by ratified program canon. Legacy security-escrow rows remain read-only compatibility evidence; no production/security-escrow behavior was changed.

The legacy `firstContractor()` helper name remains for callsite compatibility, but it no longer selects the seeded mutable contractor. It now constructs a fresh private contractor, portal user, contractor-user link, and maintenance-reserve escrow account through the migration-fixture lane. This preserves runtime-role RLS: user insertion is not attempted through `systemDb`.

### 3.2 Mutable-state tests moved to private fixture identity

The lifecycle, document, evidence, signing, legal-workflow, and validation-guard files now construct private rows for state they mutate, terminalize, sign, or read back through latest-state/uniqueness semantics. File-local tags plus random UUID/hex collision-proofing prevent cross-file and cross-run identity collisions.

The repair uses fixture identity isolation. It does not use random shared-row selection, retry loops, weakened assertions, or permanent runner serialization.

### 3.3 `rob-validation-guards` coupling correction

Both validation-guard files now construct their own private arrangement in `beforeAll`:

- session role/user/session-token arrangement;
- private contractor;
- private tax-compliance filing where needed;
- private document object;
- private service catalog / rental equipment / escrow / governance rows as applicable.

Neither file depends on a tax-filing row created by `ancillary-database-controls.test.ts`. The standalone and shuffled-order results in section 6 are the direct regression evidence.

### 3.4 Signature and webhook corrections

The legal-signature fixture now constructs private contractor/equipment/signature state while retaining immutable seeded user/program/config references. The oversized webhook test now locates the intake row by `raw_body_sha256` because oversized bodies are rejected before JSON parsing; a parsed provider event identifier is not available on that path. This is a fixture-key correction, not a product-code change.

## 4. Falsification-driven repairs

The first cacheless full-suite probes exposed three residual coupling mechanisms that the static `limit 1` enumeration did not fully capture. They were repaired before the final matrix:

1. **Legal report export estate amplification** — readiness/audit export iterated the entire shared organization estate. As other private fixtures accumulated in that organization, the export crossed the 20-second test timeout. The tests now construct private report organizations and optionally one private workflow, preserving the export assertions while bounding the estate.
2. **Immutable legal artifact lock coupling** — the contract-generation immutability test selected a shared immutable template/version while another long transaction intentionally mutated the shared template's current-version pointer. The test now constructs a private organization, template, immutable version, and approval. Non-null PDF bytes/hash are inserted so the tested nulling mutation is real and the append-only trigger remains non-vacuous.
3. **Global legal-corpus pollution** — private template fixtures increased an unscoped global template count, causing the canonical 49-template corpus assertion to observe 50. The legal-package corpus and parity queries are now scoped to the canonical seed organization. This does not weaken the corpus assertion: the expected canonical estate remains exactly 49 templates in the seeded organization; it merely excludes unrelated private fixture organizations.

These repairs illustrate why cacheless full-suite verification was necessary: parallel green from a warm/cache-ordered arrangement was not treated as sufficient.

## 5. Mechanical scan reconciliation

Using the same raw lowercase exact-string `limit 1` counting method as the original enumeration, the seventeen canonical files moved from 120 occurrences to 87. The raw count is not itself the correctness metric. Remaining occurrences are intentional in one of these classes:

| file | before | after | remaining classification |
|---|---:|---:|---|
| `database-foundation.test.ts` | 41 | 41 | immutable seed references plus scoped readbacks; mutable contractor ownership now indirect through private `firstContractor()` construction |
| `contract-generation.test.ts` | 19 | 9 | immutable organization/program/config/user references and scoped readbacks; shared-template mutation residual disclosed below |
| `lifecycle.test.ts` | 8 | 8 | immutable seed references plus deliberate seed-corpus/RLS arrangement boundaries |
| `legal-workflow-persistence.test.ts` | 6 | 4 | scoped readbacks of rows created by the same private fixture |
| `legal-signature-fixture.ts` | 6 | 3 | immutable first user/program/config references |
| `performance-pipeline.test.ts` | 6 | 6 | deliberate seed-corpus conformance surface |
| `rob-validation-guards.test.ts` | 5 | 1 | immutable legal-entity reference |
| `rob-validation-guards-hardening.test.ts` | 5 | 1 | immutable legal-entity reference |
| `lifecycle-state-idempotency.test.ts` | 5 | 3 | immutable references/scoped private readbacks |
| `evidence-approval-primitives.test.ts` | 4 | 1 | immutable organization reference/scoped private arrangement |
| `document-upload-idempotency.test.ts` | 3 | 1 | immutable organization reference/scoped private arrangement |
| `financial-scenarios.test.ts` | 3 | 3 | deliberate same-organization concurrency setup and immutable actor references |
| `helpers.ts` | 3 | 3 | immutable first organization/user/program reference helpers |
| `contractor-signing-isolation.test.ts` | 2 | 1 | scoped/private arrangement reference |
| `lifecycle-controls.test.ts` | 2 | 2 | immutable/seed-arrangement references |
| `legal-package.test.ts` | 1 | 0 | corpus now scoped to canonical seed organization |
| `signature-rls.test.ts` | 1 | 0 | mutable selection removed/private arrangement |

Not every `limit 1` is an interference defect. The repair target was shared-row selection coupled to parallel-write sensitivity, not elimination of every limited query.

## 6. Focused final-head verification

All focused runs below used fresh databases cloned from `lease_purchase_os_pluto_template` and deleted the Vitest results-cache file before execution.

| verification | arrangement | result |
|---|---|---|
| `rob-validation-guards` standalone | fresh DB, `--maxWorkers=1` | 1/1 file passed; 12/12 tests passed; 2 seconds |
| rob + ancillary shuffled seed 1 | fresh DB, `--sequence.shuffle --sequence.seed=1 --maxWorkers=2` | 2/2 files passed; 25/25 tests passed; 3 seconds |
| rob + ancillary shuffled seed 999 | fresh DB, `--sequence.shuffle --sequence.seed=999 --maxWorkers=2` | 2/2 files passed; 25/25 tests passed; 2 seconds |
| collision family | fresh DB, eleven lifecycle/legal/signature/document/rob files, default workers | 11/11 files passed; 92/92 tests passed; 13 seconds |

The first attempted ordering command used unsupported bare `--seed`; it failed before tests ran and was not counted. The corrected Vitest options above are `--sequence.shuffle` plus `--sequence.seed`.

## 7. Exact full-suite validation matrix

Validated exact head: `d6a33662a8680999ea9ecfeb4965e34594aa9b8d`  
Validated exact tree: `7045931956d483d6bc7d5577ae8831ea6810ef72`  
Matrix start: `2026-12-21T21:34:58Z`  
Matrix end: `2026-12-21T21:44:10Z`

Each run:

- cloned a fresh database immediately before execution;
- deleted `node_modules/.vite/vitest/da39a3ee5e6b4b0d3255bfef95601890afd80709/results.json` before execution;
- ran sequentially, one full suite at a time, avoiding the VM CPU-contention artifact previously observed when multiple full suites were run concurrently;
- used the same tests, assertions, migrations, and seed corpus; only fixture identity and runner parallelism changed.

| run | workers | outer wall | Vitest duration | files | tests | result |
|---|---:|---:|---:|---:|---:|---|
| `pluto_exact_serial` | 1 | 203s | 200.23s | 161/161 passed | 1539 passed, 13 todo, 0 failed | PASS |
| `pluto_exact_mw4_a` | 4 | 65s | 64.28s | 161/161 passed | 1539 passed, 13 todo, 0 failed | PASS |
| `pluto_exact_mw4_b` | 4 | 71s | 69.97s | 161/161 passed | 1539 passed, 13 todo, 0 failed | PASS |
| `pluto_exact_mw4_c` | 4 | 69s | 67.07s | 161/161 passed | 1539 passed, 13 todo, 0 failed | PASS |
| `pluto_exact_default_a` | default/7 | 48s | 46.88s | 161/161 passed | 1539 passed, 13 todo, 0 failed | PASS |
| `pluto_exact_default_b` | default/7 | 45s | 44.03s | 161/161 passed | 1539 passed, 13 todo, 0 failed | PASS |
| `pluto_exact_default_c` | default/7 | 51s | 49.49s | 161/161 passed | 1539 passed, 13 todo, 0 failed | PASS |

This satisfies the plan's restoration gates: serial green, three maxWorkers=4 green runs, three default-worker green runs, exact commit/database/cache arrangement published, and per-run wall times published.

## 8. Parallel-speedup measurement

Serial JSON instrumentation at the exact head:

- 161 files;
- sum of per-file serial execution spans: 167.2 seconds;
- serial start-to-end span in the JSON report: 199.6 seconds;
- difference is per-file worker startup/import/scheduling overhead;
- slowest serial files: `legal-lifecycle-operations.test.ts` 21.7s, `phase13-environment-validation.test.ts` 20.9s, `contract-generation.test.ts` 17.4s, `contractor-signing-isolation.test.ts` 11.4s, `legal-management-rls.test.ts` 8.6s.

Measured wall-clock speedup:

| mode | walls | mean | mean speedup vs serial | mean wall reduction |
|---|---|---:|---:|---:|
| serial | 203s | 203.0s | 1.00x | — |
| `--maxWorkers=4` | 65s, 71s, 69s | 68.3s | 2.97x | 66.4% |
| default workers (resolved 7 on this VM) | 48s, 45s, 51s | 48.0s | 4.23x | 76.4% |

The ideal no-contention execution-content lower bound is not the measured result: in the default-worker run, per-file durations inflate under CPU/database contention (for example `legal-lifecycle-operations` rose from 21.7s serial to 31.9s parallel). The measured recovery is therefore reported as actual wall-clock recovery, not a linear scaling promise.

Further wall-clock improvement is bounded by long critical-path files and per-file worker startup/import cost. Splitting or optimizing `legal-lifecycle-operations` and `phase13-environment-validation` is a separate follow-up and was not part of this isolation repair.

## 9. Static and build validation at exact head

At `d6a33662a8680999ea9ecfeb4965e34594aa9b8d` the following completed with exit status 0:

- `npm run typecheck`;
- `npm run lint -- --quiet`;
- `npm run validate:migration-list`;
- `npm run scan:evidence-dependencies`;
- `npm run scan:uat-harness` — 19/19 checks clean;
- `npm run scan:gate-c` — zero violations; inventory: 295 exact target rows, 207 migration-fixture callbacks, 3438 query calls, 54 unresolved queries, zero physically unproven target rows;
- `npm run build`.

Focused scanner/inventory tests also passed during implementation after each scanner or line-pin change.

## 10. Gate-C scanner transparency

The scanner changes are implementation-registration and mechanical re-pin changes, not independent adjudication:

- `scan-374` registers the new migration-fixture-lane user insertion in `tests/unit/helpers.ts` with `adjudicationStatus: "implementation registration prepared for required independent review; not independently adjudicated by Pluto"`.
- Inventory line re-pins were mechanical responses to upstream file movement and helper-line movement.
- The Gate-C final scan reports zero violations, but that is a scanner result, not a substitute for independent security review.

Reviewer instruction: inspect `scan-374` and the helper user insertion as a security-sensitive arrangement change. Do not treat Pluto's registration as approval.

## 11. Residual disclosures

The repair does not claim elimination of every theoretical shared-row reference:

1. `ancillary-settlement-cycle.test.ts` still uses seeded contract/purchase-schedule parents as stable arrangement roots while child ancillary rows are unique. Current mutation paths were privatized; strict private-parent cloning remains a possible refinement.
2. `signature-webhook-control-plane.createMatchingEnvelope` still selects the first legal workflow instance and attaches unique signature children. Current workflow mutation paths are private; strict private workflow construction remains a possible refinement.
3. The contract-generation snapshot-preservation test still intentionally mutates/restores a shared `legal_document_templates.current_version_id` inside a transaction to prove snapshot immutability. The cross-file writer that contended with it was privatized, and cacheless full-suite runs pass, but the bounded shared-template lock footprint remains intentional test design.
4. `performance-pipeline.test.ts` remains a deliberate seed-corpus/rollback-isolated conformance surface.
5. `auth-security.test.ts` retains lower-risk immutable organization/user arrangement roots.
6. `createMinimalContractFixture` writes a minimal direct arrangement payload for persistence/workflow fixtures. It is not represented as a full generation-valid transaction input and is not used to bypass generation validation.
7. Raw exact-string `limit 1` occurrences remain where they are immutable references, deliberate corpus assertions, or scoped readbacks of rows created by the same test.

## 12. Branch/integration relationship and exact-byte boundary

The implementation branch was pushed as `devin/pluto-test-isolation-repair` at validated head `d6a33662a8680999ea9ecfeb4965e34594aa9b8d`. Pluto did not land the implementation into the integration branch.

The integration branch advanced while this work executed. At the time this evidence was prepared, upstream movement from the implementation merge-base consisted of lane-evidence plus one documentation traceability update; no overlapping implementation/test-file conflict was observed. That observation is not a substitute for reviewer rebase/landing adjudication.

Any substantive byte change, rebase, base movement, artifact substitution, or integration landing invalidates the exact-byte validation binding above. If reviewers require landing on a new exact integration tree, the validation matrix must be rerun or the reviewers must explicitly adjudicate the byte-level composition as evidence-only/non-overlapping.

## 13. Requested independent review

Requested reviewer verdicts:

1. implementation correctness and non-weakening review;
2. security/Gate-C review of the migration-fixture-lane insertion and scanner registration;
3. exact-byte/landing review determining whether re-validation is required at the final landing base.

Pluto does not claim either independent PASS. Pluto will not merge or direct-land the implementation branch.
