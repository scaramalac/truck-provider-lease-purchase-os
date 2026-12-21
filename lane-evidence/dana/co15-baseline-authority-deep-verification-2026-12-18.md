# CO15 Deep Verification — Baseline Consolidation & Hybrid Authority

**Lane:** dana  
**Date:** 2026-12-18  
**Branch:** `devin/phase11-ancillary-election-consent`  
**Verification head at probe execution:** `e602aacf82495f3126085b1987b3f0ff49cfb16d`  
**Reference implementation pin examined:** `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`  
**Verification scope:** CO15 baseline inventory/consolidation posture, exact baseline migration evidence, legacy 77/70 regression preservation, effective-dated hybrid-domain extension, independent three-model/worker fixtures, Illinois legal-register use, single-modular-monolith/no-duplicate-system boundary, hybrid authority, and related activation/non-writeback boundaries.

## Executive verdict

**CO15 overall verdict: FAIL — canonical baseline-consolidation execution, independent three-model/worker fixtures, and hybrid authority implementation are absent.**

The strongest positive finding is narrow but real: the existing LP baseline is preserved and independently exercised. The finance engine still implements the exact legacy 77/77/77/70 contractor-share family and associated trailer-rent baselines; exact golden profitability regressions pass; legal applicability resolves all four legacy LP programs deterministically while execution remains counsel-blocked; legal document rendering preserves the selected legacy program; and the driver-facing legal package retains the legacy A/B/C/D trailer-program disclosure.

A second positive finding is evidence consistency, not new certification: the exact-pin migration artifacts from the ratified RC pin are internally consistent and independently recomputable. The provisioning transcript records 244 ordered migration applications ending at `0248`, its bytes hash exactly to the recorded transcript hash, the migration database rows have no missing/unexpected/mismatched entries, and every one of the 244 recorded migration hashes still matches the LF-canonical bytes in the current tree. Moreover, `app/`, `lib/`, `db/`, `tests/`, and `scripts/` have zero file-level diffs from the ratified pin to the verification head. Only three documentation files changed. This supports continuity of the existing implementation baseline; it does **not** constitute a CO15 consolidation execution, because CO15 has no approved implementation candidate, no dependency-chain inventory artifact, no independent three-model/worker fixture matrix, and no hybrid authority resolver.

The canonical implementation remains absent:

- no baseline-consolidation execution artifact with inventory of prior submissions, dependency chains, approved gap list, owned paths, exact baseline/candidate SHA pair, and rollback plan;
- no canonical hybrid authority model or `SourceAuthorityRegistry` implementation;
- no independent LP/managed-owner-operator/company-fleet fixture matrix;
- no W-2/observed-1099/unknown worker fixture matrix;
- no dimension snapshot resolver/projections, operating arrangements, worker engagements, asset arrangements, classification reviews, or program enrollments;
- no six logical engine implementation surface for Connect/Data Fabric, Truth/Financial, Opportunity/Portfolio, Autonomous Control/Risk, Outcome/Value, and Decision/AI;
- no autonomous recipe/approval/outcome runtime satisfying the controlling V5 execution and value contracts.

Adjacent controls are real and passed narrow verification: single modular monolith architecture documentation, mock-only/no-writeback integration boundaries, source-envelope identity/revision/hash controls, CSV control totals, fail-closed validation, exact-candidate validation machinery, dynamic migration-list governance, Illinois legal research/addendum inventory, Indiana-relocation-not-used controls, and immutable/effective-dated legacy configuration machinery. These are compatibility foundations, not CO15 completion.

Under the CTO Linux-pivot ruling, this Windows-produced evidence is development/fast-follow evidence only and is **non-certifying for binding reliance**.

## Canon and posture observed

- CTO canon was refreshed before the tranche. Newly observed canon included `linux-feasibility-demonstration-2026-12-18.md`, plus the binding host-Linux pivot and v6 sequencing rulings.
- Product surfaces remain frozen. This tranche created no product migration, application code, library code, database schema, test, script, or product documentation changes outside `lane-evidence/dana/`.
- The host-local confidential V4/V5 oracle files were used only for hash/structure/count validation. Confidential expected values are not copied into this report or repository.
- Local `DATABASE_URL`, `MIGRATION_DATABASE_URL`, and `AUTH_SECRET` remain unavailable. Live DB behavior is therefore inconclusive, not failed as a product defect.
- Static zero-hit scans are evidence gaps rather than mathematical proof that no differently named capability exists. The positive probe independently checked canonical table names, module paths, resolver vocabulary, test vocabulary, and baseline/hybrid implementation vocabulary.
- `scripts/daily-report.mjs` contains G0 reporting machinery. Its references to inventory, dependency graph, migration replay, independent CI, and blocker register are **status-report compilation machinery**, not evidence that CO15 baseline consolidation was executed.

## Evidence artifacts

| Artifact | SHA-256 | Bytes | Result |
|---|---:|---:|---|
| `lane-evidence/dana/probe-co15-baseline-authority-positive.mts` | `62b07f47ada1bb0ca6aa764867bc8b95ce57efb9b2895004c4afaf1d95ed7800` | 25,609 | executed, PASS |
| `lane-evidence/dana/probe-output/co15-baseline-authority-positive.json` | `39a7d2d5d0d0eaf3dcf8df115a6b7c3ede7b4cb72dbffd0dd9aa912ff87a2f40` | 6,195 | PASS, 6 groups / 70 controls |
| `lane-evidence/dana/probe-co15-baseline-authority-static.mjs` | `1f930b23f594e06b598e4f56d10bff94d3b6f1aae911cafee6c3b4219e7bc359` | 16,211 | executed, PASS as scanner-internal control |
| `lane-evidence/dana/probe-output/co15-baseline-authority-static.json` | `ae5323c0bf4cf92a40ca53cb6d0189923498745dc3dc717ac0402c52c1bb65db` | 65,262 | 805 implementation/legal files + 93 docs files scanned |
| `lane-evidence/dana/vitest-co15-pure-output.txt` | `0508ad057952734fe675b1cd1230a99676131c250bfef1de8584817987b762ab` | 12,492 | 4/4 files, 71/71 tests passed |
| `lane-evidence/dana/typecheck-co15-output.txt` | `facc8715c324be6b844c7ce6f212b9a9a094b6e16ba947faf8356f192f01471e` | 68 | TypeScript typecheck PASS |
| `lane-evidence/dana/migration-list-validation-co15.txt` | `2fb61fe011986da9a514d8d392f6629419bfb9bd09b30c79ebdf1e62c3ad760f` | 184 | PASS, 244 migrations synchronized |
| `lane-evidence/dana/integration-contract-validation-co15.txt` | `655dd3779632be72aded321b2453cf85435ae523d5c1ebf14277e3c975458b59` | 7,081 | PASS, synthetic/mock-only integration contract validation |
| `lane-evidence/dana/v5-reference-fixture-validation-co15.txt` | `1aa88e77742c20baa785dd274fc8cd0b4af4792ac8867a777ad58ed95627a62b` | 1,162 | host fixture validation PASS, 12/12 V5 cases + 12/12 V4 items |
| `lane-evidence/dana/vitest-co15-db-attempt-output.txt` | `5e635f9c0d77019f15f8f54ac63147be896f1b5dbaeb9031c8b72c86fa34c746` | 47,288 | 41 tests env-failed before DB assertions / 1 passed; INCONCLUSIVE locally |

### Reproduction commands

```bash
npx tsx lane-evidence/dana/probe-co15-baseline-authority-positive.mts
node lane-evidence/dana/probe-co15-baseline-authority-static.mjs
npx vitest run tests/unit/financial-engine.test.ts tests/unit/contract-rendering.test.ts tests/unit/legal-workflow-rules.test.ts tests/unit/integrated-validation-gate.test.ts --reporter=verbose
npm run typecheck
node scripts/sync-migration-list.mjs --check
npm run validate:integration-contracts
npx vitest run tests/unit/database-foundation.test.ts
```

Fixture validation command used in the bash host shell:

```bash
V5_REFERENCE_FIXTURES_PATH='C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json' \
V4_GOLDEN_FIXTURE_SPEC_PATH='C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md' \
npm run validate:v5-reference-fixtures
```

The `.txt` extension is deliberate because `*.log` is ignored by repository configuration.

## Executed positive-control results

### 1. Baseline migration evidence adjacency — PASS, artifact-consistency scope only

The positive probe independently recomputed and cross-checked the exact-pin migration evidence:

- artifact commit is exactly `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`;
- manifest row count is exactly 244 and head migration is `0248_posting_batches_source_unique_constraint_rename.sql`;
- migration comparison arrays contain no missing applied migrations, unexpected applied migrations, or mismatched hashes;
- migration transcript bytes recompute exactly to the recorded transcript SHA-256 and byte length;
- the transcript contains exactly 244 `applying` lines, from `0001_foundation.sql` through `0248_posting_batches_source_unique_constraint_rename.sql`;
- completion lines for runtime privilege alignment and migration completion are present;
- seed transcript bytes recompute exactly to the recorded hash and include synthetic seed completion;
- all 244 artifact row hashes match the current LF-canonical migration file bytes;
- `app/`, `lib/`, `db/`, `tests/`, and `scripts/` have zero file diffs from the exact pin to the verification head;
- documentation drift since the pin is transparently limited to `docs/ARCHITECTURE-CURRENT-STATE.md`, `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`, and `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`;
- the same RC rollup validation artifact has overall verdict `fail`, and the probe preserves that fact rather than laundering the migration subset into a release PASS.

This is strong evidence of migration-artifact continuity. It is not a fresh local migration execution, not Linux-host certification, and not a CO15 candidate acceptance run.

### 2. Legacy LP regression adjacency — PASS, narrow pure/static scope

The probe independently executed finance and legal-rule behavior:

- exactly four internal finance-program keys exist;
- contractor shares are exactly 77/77/77/70 across the legacy family;
- contractor plus economic-share percentages sum exactly to 100 for every program;
- trailer-rent baselines are exactly 0/350/400/0 dollars per week in the internal model;
- exact per-program profitability regression values match the accepted baselines;
- exact 5/5/5 fleet separation baselines match;
- the all-inclusive seven-point comparison and fixed rental amounts match exactly;
- foundation schema constrains the four contract/program codes and enforces percentage complementarity;
- legal package text retains the A/B/C/D trailer-program disclosure;
- the legal rules engine resolves all four legacy programs deterministically;
- legal execution remains activation-blocked pending counsel controls.

This is direct positive evidence for the CO15 requirement to preserve legacy 77/70 regressions. It is limited to the existing LP baseline and does not extend to managed owner-operator or company-fleet models.

### 3. Illinois legal-register and relocation adjacency — PASS, narrow legal/infrastructure scope

The probe independently executed rendering and finance behavior and statically checked the legal package:

- rendering a 77% Option B selection preserves the exact selected program and percentage;
- rendering the program option preserves `B_STANDARD — Standard`;
- governing-law rendering carries mandatory federal leasing, safety, worker-classification, tax, equipment-finance, and non-waivable-protection limits and preserves counsel review of choice-of-law validity;
- the Illinois structural addendum exists in the controlled inventory;
- the addendum remains counsel-review-required and not-for-signature;
- the Illinois legal research register includes Illinois ELT and 820 ILCS 405/212.1 research rows and unresolved worker-classification questions;
- even with the Indiana scenario input enabled, relocation economics remain zeroed and status remains not-used because Illinois is permanent;
- management action paths block Indiana relocation reactivation/activation.

This is useful adjacency for the requirement to apply the Illinois legal register. It is not legal approval, not counsel review, and not proof that the entire v4 Illinois register has been correctly operationalized.

### 4. No-duplicate-external-system and integration adjacency — PASS, narrow boundary scope

The probe verified:

- current architecture documentation describes a synthetic-data Next.js/PostgreSQL modular monolith, not independent microservices;
- the same architecture states there is no live Datatruck API connection, write-back, production accounting integration, bank feed, or real e-signature provider connection;
- integration envelopes carry external record ID, revision identifier, and payload hash;
- integration identity keys are entity/revision sensitive;
- payload hash is deterministic across object insertion order;
- control totals calculate exact row counts and integer-cent totals;
- payroll-register input is rejected closed by the current CSV validator because payroll is outside the supported entity enum;
- mock providers are explicitly mock-only with production activation/writeback disabled;
- no API route path for dispatch, payroll, repair-shop, lending, or ELD writeback exists;
- integration contracts do not contain canonical payroll/worker/operating-arrangement/asset-arrangement entities.

This supports the no-live-writeback/no-external-system-duplication boundary. It does not prove the broader CO15 “no duplicate systems” requirement across all future six-engine boundaries, because those canonical boundaries are not implemented.

### 5. Baseline validation machinery adjacency — PASS, narrow machinery scope

The probe verified:

- daily-report G0 metadata includes inventory/dependency/migration-replay/independent-CI/blocker-register fields;
- migration-list governance rejects replacement handwritten static arrays and uses runtime-dynamic reconciliation;
- migration-list tooling validates duplicate numeric IDs and documented legacy z-pair exceptions;
- database-foundation tests use runtime-dynamic migration-list reconciliation;
- integrated validation enforces exact candidate SHA and exact candidate tree hash;
- authority designation input hashes are independently recomputed;
- an empty/malformed validation pack fails closed;
- artifact bundle containment accepts legitimate artifact paths and rejects traversal/outside paths;
- architecture inventory reports the same 244-migration count observed in the working tree.

This is validation infrastructure. It can support a future CO15 consolidation gate but does not itself satisfy CO15 execution acceptance.

### 6. Canonical acceptance absence — PASS as scanner/absence verification

The probe and static scan found:

- no canonical hybrid tables in migrations;
- no canonical hybrid/dimension modules;
- no `DimensionSnapshotResolver` or `SourceAuthorityRegistry` implementation vocabulary in `lib/` or migrations;
- no managed-owner-operator implementation vocabulary in `lib/` or migrations;
- no test vocabulary for `managed_owner_operator`, `company_fleet`, or `observed_1099` worker/model fixtures;
- no 85–90 managed-owner-operator terms implementation;
- no baseline-consolidation/hybrid-authority/canonical-authority implementation vocabulary in `lib/` or migrations;
- no six-engine runtime module vocabulary in `lib/` or migrations;
- hybrid design documents remain explicitly design-only and non-authorizing;
- the implementation plan requires decision-gated implementation and independent validation before any G1 exit claim.

This absence evidence is consistent across direct file existence checks, literal scans, regex co-occurrence scans, and test-corpus scans.

## Additional executed validation

- Pure Vitest: **4/4 files, 71/71 tests passed** across:
  - `tests/unit/financial-engine.test.ts` — legacy financial regressions;
  - `tests/unit/contract-rendering.test.ts` — deterministic rendering and controlled-term consistency;
  - `tests/unit/legal-workflow-rules.test.ts` — deterministic legal applicability/blocking;
  - `tests/unit/integrated-validation-gate.test.ts` — exact-candidate, artifact-hash, provenance, non-vacuity, and fail-closed validation controls.
- TypeScript typecheck: **PASS**.
- Migration-list validation: **PASS**, dynamic reconciliation conformant for 244 migrations; manifest SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- Integration-contract validation: **PASS** in synthetic/mock-only mode; no provider connectivity or production writeback.
- Host fixture validation: **PASS**, 12/12 ordered V5 reference cases and 12/12 ordered V4 golden items. Host fixture hashes remained:
  - V5 reference fixture `706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c`, 3,024 bytes;
  - V4 golden fixture spec `535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3`, 3,451 bytes.
- DB-backed database-foundation attempt: **1 passed / 41 failed before DB assertions**. Failures are environment setup failures from missing `DATABASE_URL`, `MIGRATION_DATABASE_URL`, and/or `AUTH_SECRET`; they are not product assertions. Local live migration/database behavior remains INCONCLUSIVE.

## Static scan results

The static scan covered:

- **805 implementation and legal-package files**;
- **93 documentation files**.

Canonical/CO15 acceptance literal hits in implementation were only **7** total and decompose as follows:

- `inventory submissions/PRs/migrations`, `dependency graph`, `migration replay`, `independent CI`, and `blocker register` each hit only `scripts/daily-report.mjs` — reporting machinery, not CO15 execution;
- `integrated baseline` hit `scripts/daily-report.mjs` and an incidental comment in migration `0222` — neither is a baseline-consolidation implementation.

Regex co-occurrence results after classifying daily-report correctly:

- canonical hybrid authority implementation: **0 files**;
- canonical dimension snapshot implementation: **0 files**;
- independent three-model/worker fixture implementation: **0 files**;
- baseline-consolidation execution implementation: **0 files**;
- baseline reporting machinery surface: **1 file** (`scripts/daily-report.mjs`).

Adjacent implementation surfaces were present:

- legacy LP program vocabulary surface: 17 files;
- legacy finance program vocabulary surface: 8 files;
- exact legacy financial regression surface: 1 file;
- integration source-envelope surface: 5 files;
- integration mock-only boundary surface: 3 files;
- migration dynamic-validation surface: 1 file;
- exact-candidate validation surface: 1 file;
- Illinois legal-control surface: 8 files;
- relocation-not-used surface: 2 files.

Documentation hits are concentrated in the hybrid domain contract and implementation plan. They establish design intent only. The scan pass means all expected adjacent/design surfaces were present with zero missing expected needles; it does not mean CO15 passes.

## CO15 requirement disposition

| CO15 control area | Verdict | Basis |
|---|---|---|
| Inventory actual prior submissions and dependency chains | **FAIL** | Only daily-report compilation metadata exists; no CO15 execution inventory, approved gap list, owned-path map, or dependency-chain artifact exists. |
| Consolidate to one approved baseline/candidate | **FAIL** | No coordinator-approved CO15 execution candidate, exact baseline/candidate SHA pair, rollback plan, or landed consolidation exists. |
| Preserve legacy 77/70 regressions | **PASS — narrow existing-LP scope** | Exact finance regressions, legal rule determinism, program vocabulary, legal-package text, and rendering behavior passed. |
| Extend effective-dated domain and shared finance/Truth interfaces | **FAIL canonical / PASS adjacent** | Effective-dated legacy/config/ancillary machinery exists; canonical hybrid arrangements, dimension snapshots, and Truth interfaces do not. |
| Apply v4 Illinois legal register/addenda | **PARTIAL / PASS narrow adjacency** | Illinois addendum, research register, counsel gates, and relocation-not-used controls exist; legal correctness/complete operationalization remains counsel-unresolved. |
| Preserve internal lease-purchase, escrow, title, financial/legal safeguards | **PASS adjacent** | Existing immutable/versioned/counsel-gated safeguards remain present; not a full CO15 regression replay. |
| Keep six logical engines in one modular monolith | **FAIL canonical / PASS physical-topology adjacency** | Current implementation is a modular monolith, but the six V5 logical engine interfaces are not implemented. |
| Support independent hybrid dimensions | **FAIL** | Design exists; no schema/resolver/service implementation exists. |
| Preserve observed W-2/1099/unknown separately from classification | **FAIL canonical / PASS design** | Design vocabulary exists; no implementation or fixture behavior exists. |
| Managed OO 85–90 as configurable proposal, not approved terms | **PASS absence boundary / FAIL capability** | No unauthorized 85–90 implementation exists; no configurable managed-OO terms capability exists either. |
| Company-truck observed-1099 analysis but activation blocked | **FAIL canonical / PASS absence-only boundary** | No activation path or implementation exists, but there is no positive canonical observed-1099 analysis/blocking control. |
| No global 1099 default/backfill | **PASS design/absence adjacency** | Design prohibits it and no canonical backfill implementation was found; absence is not a positive migration control. |
| No rebuild of dispatch/payroll/GL/repair/lending/ELD or live writeback | **PASS narrow boundary** | No relevant API writeback routes or provider activation/writeback exist; integration remains mock/offline-oriented. |
| Autonomy contract and bounded execution architecture | **FAIL** | No canonical recipe registry, durable execution state machine, approval-digest binding, kill switch, outbox/lease machinery, or autonomous runtime exists; consistent with prior CO20 deep verification. |
| Value contract / measured outcome separation | **FAIL** | No canonical outcome/value ledger or customer-net-value implementation exists; consistent with prior CO19 deep verification. |
| Clean baseline migration | **PARTIAL / INCONCLUSIVE for CO15** | Exact-pin migration artifacts are internally consistent and recomputed; implementation files are unchanged since pin. But this was not a CO15 candidate run, the RC rollup overall failed, Windows evidence is non-certifying, and local DB execution is unavailable. |
| Prior tests | **INCONCLUSIVE / acceptance FAIL** | Targeted pure tests pass 71/71 and typecheck passes, but DB-backed tests cannot run locally and the binding rollup artifact is not an overall PASS. |
| Independent three-model/worker fixtures and evidence | **FAIL** | No independent LP/managed-OO/company-fleet or W-2/observed-1099/unknown implementation fixture matrix exists. |
| No duplicate systems | **PARTIAL / PASS narrow boundary** | Current physical architecture and mock-only integrations support the boundary; absence of canonical six-engine contracts prevents full CO15 acceptance. |

## Latent limitations and non-claims

1. The migration transcript evidence is an independent recomputation of existing atlas artifacts, not a Dana-executed migration. Dana does not claim live database migration execution.
2. The exact-pin implementation continuity check is file-level evidence. It does not certify runtime behavior and does not overcome the failed RC rollup.
3. The three documentation files changed after the pin mean the full repository tree is not byte-identical to the pin even though implementation surfaces are unchanged in the checked paths.
4. The pure tests are synthetic/pure tests. They do not prove tenant isolation, migration execution, browser behavior, live payroll behavior, settlement posting, or legal activation.
5. Static absence scans cannot prove a differently named implementation does not exist. The verdict rests on the convergence of canonical vocabulary absence, file-path absence, schema absence, test-vocabulary absence, and design documents explicitly stating that implementation is not authorized.
6. This report does not certify legal compliance, worker classification, payroll treatment, production activation, external provider integration, financial correctness at database runtime, or customer value.

## Conclusion

CO15 is **not canon compliant**. The existing LP baseline is real, deterministic, and narrow-scope regression evidence is strong. Migration-evidence continuity at the ratified pin is also strong as artifact consistency. But the CO15 object is a consolidation and hybrid-authority implementation gate, not merely preservation of the old LP baseline. No approved consolidation execution artifact, independent three-model/worker evidence, hybrid authority implementation, six-engine interface implementation, or complete prior-test/migration acceptance exists. Accordingly:

**CO15 overall verdict: FAIL — implementation absent / acceptance evidence absent.**

Dana recommends no G0/G1 consolidation exit claim until a coordinator-approved implementation window lands the canonical baseline and hybrid-authority surfaces, followed by Linux-host exact-SHA validation with live database migration replay, independent three-model/worker fixtures, full prior-test regression, negative tenant/classification tests, and independent review.
