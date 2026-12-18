# CO11 Deep Verification — Hybrid Fleet Domain & Policy Migration

**Lane:** dana  
**Date:** 2026-12-18  
**Branch:** `devin/phase11-ancillary-election-consent`  
**Local verification head at execution:** `dcbb31340fdea8f607d3aa164a7c1533722a7ebc`  
**Verification scope:** CO11 inventory of the current LP model/contracts; canonical dated program assignments; separation of operating authority, worker relationship, equipment ownership/control, and compensation; backward-compatible hybrid schema and service catalog; synthetic-first migration; ambiguous records; mixed-fleet and two-tenant negative tests; historical settlement preservation; migration/rollback/effective-date/classification evidence; non-activation boundaries.

## Executive verdict

**CO11 overall verdict: FAIL — canonical hybrid-domain implementation, migration evidence, fixture execution, and rollback evidence are absent.**

A substantial design contract exists and is unusually explicit. `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` correctly separates operating model, observed worker relationship, classification review, compensation method/channel, asset ownership/control, operating authority, payer, jurisdiction, and time. The implementation plan correctly requires a decision gate, additive migration, no blanket backfill, tenant negatives, replay probes, effective-dated split evidence, and independent review. However, both documents are explicitly non-authorizing/design-only. No `domain_parties`, `operating_arrangements`, `worker_engagements`, `classification_reviews`, `asset_arrangements`, `program_enrollments`, dimension-snapshot schema, resolver module, or hybrid domain service implementation exists.

Adjacent legacy LP machinery is real and passed narrow verification: immutable effective-dated LP configuration versions, overlap prevention, deterministic legal-document applicability rules, missing-fact blocking, contradictory equipment-fact blocking, counsel/execution gates, effective-dated ancillary price versions, equipment assignment overlap constraints, settlement correction lineage, tenant-scoped keys, integer-cent lifecycle arithmetic, source-envelope identity/revision/hash controls, and mock-only integration boundaries. These are compatibility foundations, not the CO11 hybrid implementation.

Under the CTO Linux-pivot ruling, this Windows-produced evidence is development/fast-follow evidence only and is **non-certifying for binding reliance**.

## Canon and posture observed

- Product surfaces remain frozen. This tranche created no product migration, code, test, or documentation changes outside `lane-evidence/dana/`.
- The host-local confidential V4/V5 oracle files were used only for hash/structure/key validation. Confidential expected values are not copied into this report or repository.
- Local `DATABASE_URL`/`AUTH_SECRET` remain unavailable. Live DB behavior is therefore inconclusive, not failed as a product defect.
- Static zero-hit scans are evidence gaps rather than mathematical proof that no differently named capability exists. The positive probe independently checked canonical table names, module paths, route paths, integration entity vocabulary, fixture execution references, and output/schema boundaries.

## Evidence artifacts

| Artifact | SHA-256 | Bytes | Result |
|---|---:|---:|---|
| `lane-evidence/dana/probe-co11-hybrid-domain-positive.mts` | `464689b02fef4a018ecb1bf605845ad8a64687b165bd3b867052a803935a37e3` | 21,775 | executed, PASS |
| `lane-evidence/dana/probe-output/co11-hybrid-domain-positive.json` | `845fa3c414ab7bf207e02b3171180af77ed984fc8ab7f159a64656511b5a7cbf` | 6,259 | PASS, 7 groups / 77 controls |
| `lane-evidence/dana/probe-co11-hybrid-domain-static.mjs` | `e2249a3b39e08580b5b1771ba9282b3c78ba3915dde8d8880f86919a380f89eb` | 18,132 | executed, PASS as scanner-internal control |
| `lane-evidence/dana/probe-output/co11-hybrid-domain-static.json` | `978693582b82e6cc3ae72fd301db4c4c23bbd9c3201085002cfc33bd9afc1b04` | 47,768 | 805 implementation/legal files + 93 docs files scanned |
| `lane-evidence/dana/vitest-co11-pure-output.txt` | `26c75184d7ec23ccbaf7766716aa6ba1db2b93caceb597d9cab44da0d45b94a2` | 10,922 | 5/5 files, 55/55 tests passed |
| `lane-evidence/dana/vitest-co11-lifecycle-pure-output.txt` | `20c89cf4d7b7739b24e305b3ff4f41da9231f805a3462381fac95a59929a9e12` | 1,762 | 5 passed, 6 DB tests skipped by filter |
| `lane-evidence/dana/vitest-co11-db-attempt-output.txt` | `7f88b2d331919d5f2f1f2c94c36f95f55440442625be36a6fe2c52785bc62fe7` | 11,219 | 3 static wiring pins passed; 3 live DB tests env-failed before assertions |
| `lane-evidence/dana/v5-reference-fixture-validation-co11.txt` | `1aa88e77742c20baa785dd274fc8cd0b4af4792ac8867a777ad58ed95627a62b` | 1,162 | host fixture validation PASS, 12/12 V5 cases + 12/12 V4 items |
| `lane-evidence/dana/migration-list-validation-co11.txt` | `332b4549da04eae867bf66aecbf7627d3db442304480cdbf013accb801d04131` | 298 | PASS, 244 migrations synchronized |
| `lane-evidence/dana/integration-contract-validation-co11.txt` | `655dd3779632be72aded321b2453cf85435ae523d5c1ebf14277e3c975458b59` | 7,081 | PASS, synthetic/mock-only integration contract validation |

### Reproduction commands

```powershell
npx tsx lane-evidence/dana/probe-co11-hybrid-domain-positive.mts
node lane-evidence/dana/probe-co11-hybrid-domain-static.mjs
npx vitest run tests/unit/financial-engine.test.ts tests/unit/legal-workflow-rules.test.ts tests/unit/contract-rendering.test.ts tests/unit/financial-assurance-golden.test.ts tests/unit/v5-golden-fixture-harness.test.ts --reporter=verbose
npx vitest run tests/unit/lifecycle.test.ts -t 'allocates level installments|rejects internally inconsistent|computes remaining purchase|excludes voided installments|locks newer-trailer eligibility' --reporter=verbose
npm run validate:migration-list
npm run validate:integration-contracts
```

Fixture validation command used in the bash host shell:

```bash
V5_REFERENCE_FIXTURES_PATH='C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json' \
V4_GOLDEN_FIXTURE_SPEC_PATH='C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md' \
npm run validate:v5-reference-fixtures
```

The `.txt` extension is deliberate because `*.log` is ignored by repository configuration.

## Executed positive-control results

### 1. Canonical hybrid implementation absence — PASS as absence verification

The probe verified all ten absence/boundary controls:

- none of the canonical logical tables from the implementation plan exists as a migration table: `domain_parties`, party links, `operating_arrangements`, `worker_engagements`, `classification_reviews`, `asset_arrangements`, `program_enrollments`, or dimension-snapshot projections;
- no `lib/domain` directory or hybrid/dimension resolver module exists;
- no hybrid-domain/operating-arrangement route exists;
- integration contracts and the CSV entity enum contain no payroll-register, worker-engagement, operating-arrangement, or asset-arrangement entity types;
- the hybrid domain contract is explicitly design-only and authorizes no schema migration;
- the implementation plan authorizes no implementation by itself and requires CTO/architect decision-gate disposition;
- G1 exit requires independent review rather than mere schema existence.

This is strong evidence that the canonical CO11 implementation surface is absent in the checked tree.

### 2. Design-contract completeness — PASS, design-only

The probe verified fifteen static design controls. The design contract:

- separates LP, managed owner-operator, and company-fleet operating model families;
- distinguishes observed W-2/1099/unknown worker evidence from legal classification conclusions;
- declares independent dimensions for operating model, worker evidence, review status, compensation method/channel, asset control, authority, payer, jurisdiction, and time;
- prohibits inference of one dimension solely from another;
- preserves LP exactly and prohibits global 1099/default backfills;
- states W-2 percentage pay is wages and must never be contractor-settlement machinery;
- blocks company-truck observed-1099 activation pending qualified review;
- defines dimension snapshots with completeness/conflict/lineage states;
- separates valid, observation, and source-event time;
- requires ambiguous mappings to remain unresolved;
- defines canonical service boundaries including arrangement/worker/asset registries and snapshot resolution;
- requires two-tenant independence and duplicate replay controls;
- lists non-goals for payroll execution, settlement posting changes, classification engines, and live write-back;
- leaves migration numbering and physical modeling decisions for explicit disposition.

This is high-quality architecture evidence, but it remains design-only and cannot satisfy implementation acceptance.

### 3. Legacy LP compatibility adjacency — PASS, narrow pure/static scope

The probe independently executed deterministic legal-rule behavior and statically inspected foundation schema:

- finance engine retains exactly four internal LP program keys with contractor/economic shares summing to 100%;
- migration schema retains exactly four contract/program option codes;
- the legal rules engine resolves all four approved program codes;
- identical facts produce identical resolution hashes and changed authoritative facts change the hash;
- missing facts produce `awaiting_information` and activation blocking rather than guesses;
- contradictory equipment facts produce `awaiting_information` rather than bypassing population restrictions;
- execution remains blocked pending counsel/activation controls;
- settlement statements remain contractor artifacts linked to contractors/contracts;
- production contract execution is gated without counsel approval.

Important compatibility observation: the repository uses two legacy vocabularies — finance-program keys such as `contractor_owned`/`standard_rental` and contract/database codes such as `A_OWNER`/`B_STANDARD`. Both are preserved and individually deterministic, but there is no canonical hybrid `ProgramEnrollment` abstraction unifying them. That absence is consistent with the design plan; it must not be overread as hybrid implementation.

### 4. Effective-dating and version adjacency — PASS, narrow scope

The probe independently executed lifecycle arithmetic and statically inspected schema controls:

- newer-trailer eligibility locks to the contract effective year and is not retroactively downgraded;
- older equipment is ineligible at the same contract date;
- level-payment allocation sums exactly to principal and financing charge without drift;
- purchase progress is contractual progress only, not vested ownership equity;
- business configuration terms are immutable and must be superseded rather than edited;
- overlapping approved/active configuration periods are blocked by trigger and exclusion constraint;
- overlapping active equipment assignments are blocked by an exclusion constraint;
- ancillary service price versions are effective-dated and hash-bound;
- performance driver-to-contractor assignments are effective-dated.

These are relevant compatibility primitives for CO11 effective-dated migration. They do not implement effective-dated hybrid arrangements, dimension snapshots, or canonical valid-time resolution.

### 5. Historical settlement and tenant adjacency — PASS, narrow static scope

The probe verified:

- settlement correction lineage field exists;
- reversal/correction machinery preserves original history as evidence;
- posted journal lines have mutation protection;
- contractors, equipment, and settlement relationships use tenant-aware organization scoping/composite foreign keys;
- `performance_drivers.driver_type` is a legacy operational label, not canonical classification;
- settlement artifacts must not become W-2 payroll records under the design contract;
- contractor/equipment RLS hardening migrations exist.

This supports preservation of historical LP settlement behavior. It does not prove a hybrid migration preserves historical settlements because no such migration exists.

### 6. Source identity, replay, and non-activation adjacency — PASS, narrow pure/synthetic scope

The probe independently executed integration CSV/envelope primitives:

- valid contractor CSV rows parse and validate;
- payroll-register input is rejected closed because it is outside the current entity enum;
- incomplete equipment assignments reject missing truck/contractor references;
- identity keys are entity- and revision-sensitive;
- payload hash is deterministic across object insertion order;
- control totals calculate exact row counts and integer-cent totals;
- integration envelopes carry external record ID, revision identifier, and payload hash;
- mock providers remain mock-only with production activation/writeback disabled.

This is a useful data-fabric foundation. It is not the CO11 hybrid source fabric because payroll, worker engagement, asset arrangement, operating authority, and arrangement entities are absent.

### 7. Host fixture and harness boundary — PASS, with execution absent

The host V5 reference fixture and V4 golden specification validate exactly:

- host V5 reference fixture SHA-256: `706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c`, 3,024 bytes;
- host V4 golden specification SHA-256: `535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3`, 3,451 bytes;
- validation output confirms 12/12 ordered V5 cases and 12/12 ordered V4 items;
- hybrid-domain-relevant case IDs V5-F09 and V5-F11 are present and their expected keys can be internally projected without copying confidential values;
- the V4 effective-dated split item exists;
- the hybrid docs do not copy the checked confidential fixture example value.

The repository fixture harness remains fail-closed, but no domain execution adapter exists in `app/`, `lib/`, or `db/`. Therefore oracle infrastructure exists while canonical hybrid execution evidence is absent.

## Additional executed validation

- Core pure Vitest: **5/5 files, 55/55 tests passed** across financial engine, legal workflow rules, contract rendering, financial assurance golden vectors, and the V5 fixture harness.
- Lifecycle pure filtered Vitest: **5 passed / 6 DB tests skipped by filter**. The five executed tests cover exact allocation, inconsistent-schedule rejection, remaining balance arithmetic, voided-installment handling, and contract-year eligibility locking.
- Equipment assignment concurrency attempt: **3 static wiring pins passed / 3 live-database tests failed before assertions** because `DATABASE_URL` and `AUTH_SECRET` are absent. This is environmental inconclusiveness, not a product failure.
- Migration-list validation: **PASS**, 244 migrations synchronized; manifest SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- Integration-contract validation: **PASS** in synthetic/mock-only mode; no provider connectivity or production writeback.

## Static scan results

The static scan covered:

- **805 implementation and legal-package files**;
- **93 documentation files**.

Canonical acceptance literal hits:

- implementation total: **1**, and the sole hit was unrelated `rollback evidence` wording in an operations-pilot test;
- docs total: **26**, concentrated in the hybrid domain contract and implementation plan.

Regex co-occurrence results:

- canonical hybrid schema implementation: **0 files**;
- dimension snapshot implementation: **0 files**;
- program enrollment implementation: **0 files**;
- mixed-fleet fixture implementation: **0 files**;
- two-tenant hybrid negative implementation: **0 files**;
- hybrid migration/rollback evidence: **0 files**.

Some broad regex candidates exist for classification review and effective-dated arrangement language, but reviewed hits are incidental ancillary, correction-action, relocation, seed, or legal-document surfaces. They do not implement the CO11 canonical hybrid model. The static JSON records the scanner limitation.

Expected adjacent surfaces were present with zero missing expected needles. That means the scan verified the legacy/design surfaces it was designed to inspect; it does not mean CO11 passes.

## CO11 requirement disposition

| CO11 control area | Verdict | Basis |
|---|---|---|
| Inventory current model and approved LP contracts | **PARTIAL / PASS narrow** | Legacy schema, legal rules, finance vocabularies, and compatibility surfaces inspected and exercised; no independent exhaustive inventory artifact beyond this verification. |
| Canonical dated program assignments | **FAIL** | No `program_enrollments`, operating-arrangement registry, or valid-time assignment implementation. |
| Separation of authority, worker, equipment owner/control, compensation | **FAIL canonical / PASS design** | Design contract separates dimensions correctly; no schema/resolver implementation exists. Legacy surfaces separately represent fragments. |
| Backward-compatible schema and service catalog | **FAIL** | No additive hybrid migration or canonical domain service catalog implementation exists. |
| No destructive migration | **PASS adjacent / canonical not executable** | Existing doctrine and immutable/versioned surfaces support additive compatibility, but no CO11 migration exists to evaluate. |
| Synthetic fixtures first | **FAIL** | Host oracle validates structurally; no hybrid fixture adapter or mixed-fleet implementation fixtures exist. |
| Ambiguous records stay unresolved | **PASS design / FAIL canonical execution** | Design requires unresolved ambiguity; integration validation rejects invalid/incomplete rows narrowly, but no hybrid resolver/ambiguous-record behavior exists. |
| Mixed-fleet demonstration | **FAIL** | No mixed-fleet implementation or test matrix. |
| Two-tenant negative tests | **FAIL canonical / PASS adjacent static** | Tenant-aware legacy keys/RLS exist; no canonical hybrid two-tenant external-ID negative test exists. |
| Preserve historical settlements | **PASS adjacent / canonical not executable** | Correction lineage and immutable journal/settlement controls exist; no hybrid migration to test against them. |
| Migration evidence | **FAIL** | Migration-list baseline validates 244 existing migrations, but no CO11 hybrid migration exists. |
| Rollback evidence | **FAIL** | No CO11 rollback path or evidence exists. |
| Effective-date evidence | **PASS adjacent / FAIL canonical** | Legacy configuration/lifecycle/ancillary/version effective-date controls pass narrowly; no canonical arrangement valid-time resolver exists. |
| Classification evidence | **FAIL** | Design prohibits automated classification/default backfill; no classification review register or migration evidence exists. |
| No deployment/external write/payment/visibility/signed-contract change | **PASS narrow boundary** | Mock-only, synthetic, counsel/launch-gate, and no-production-writeback boundaries verified. |
| Independently derived expected versus actual | **FAIL canonical / PASS adjacent** | Financial/legal/lifecycle golden and pure tests pass, but no canonical hybrid expected-versus-actual execution exists. |

## Bottom line

CO11 is **not canon compliant**. The design contract is strong and the existing LP compatibility substrate is real, but the canonical hybrid fleet domain and policy migration have not been implemented. The correct next step is the explicitly gated G1-DOM sequence: architecture decision signoff, pure domain contract types/invariant evaluator, additive migration-steward-numbered schema, dimension snapshot resolver, legacy LP adapter, read-only source contracts, tenant-negative/replay/ambiguity/effective-date probes, and only then independent verification. No activation, payroll execution, worker classification, contract execution, settlement posting, money movement, external write, or production reliance is claimed.
