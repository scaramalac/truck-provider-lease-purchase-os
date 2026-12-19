# DANA — CO20 final-restrictions traceability delta verification (2026-12-19)

**Lane:** Dana  
**Repository/branch:** `scaramalac/truck-provider-lease-purchase-os`, `devin/phase11-ancillary-election-consent`  
**Evidence HEAD at verification:** `dad7d75b2070956453f01418cdf5bbdf769868fe`  
**Canon refresh:** read `vpk-pin-override-transport-instruction-2026-12-19.md`, `vpk-probefile-lf-identity-adjudication-2026-12-19.md`, `vpk-pin-target-correctness-adjudication-2026-12-19.md`, and `vpk-v3-delta-specification-2026-12-19.md`. These are VPK probe-pack/transport rulings; they do not change this row-level documentation verification or Dana's freeze posture. Canonical-LF artifact hashing is used.  
**Evidence posture:** additive lane evidence only; no product files modified or committed by Dana  
**Result:** expanded P11-037 is **substantially corroborated in bounded static/pure scope, but not fully corroborated as written**. The launch-gate/legal hard-block surface, migration `0225` production-authentication isolation machinery, reset absent-delivery-channel behavior, mock-only provider posture, PRODUCTION_READINESS prohibitions, eight-file test inventory, and central data-classification gap are corroborated within declared bounds. The principal documentation-truth defect is the UAT sentence: the row claims per-step `no real … authorized` expectations, but only 3 of 20 step `expected` fields contain that literal boundary. Smaller precision defects concern the exact preview-bypass throw actor, provider-writeback attribution, and the exact synthetic-name SQL pattern. Runtime database and browser enforcement remain locally **INCONCLUSIVE**. This is traceability verification only and causes **no CO01–CO20 matrix upgrade**; CO20 remains **blocked / canon incomplete**.  
**Binding-use boundary:** Windows-produced Dana evidence is development/fast-follow evidence only and is non-certifying under the CTO Linux pivot.

## 1. Purpose and scope

This tranche verifies the expanded `Final restrictions` traceability row (`P11-037`) written by the technical-writer lane in docs commit `a695c2d0`. It does not certify production security, does not execute a production workflow, and does not re-open the full CO20 assurance tranche. The verification question is whether the row's implementation, validation, caveat, and absence claims accurately describe the repository surface.

The exact verified rows at evidence HEAD were:

- `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` final-restrictions row: 2,785 canonical-LF bytes, row SHA-256 `26290e1373a7cbde58f426a6f7c59e0bb7ab8ae58fbd5ba7a69037c10fc906c6`
- `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` row `P11-037`: 4,011 canonical-LF bytes, row SHA-256 `3d692d9751e01ea0c6326549a711ceed243a1dd5875605743f918c310f585a29`

The matrix and CSV implementation, verification-evidence, and current-status cells are byte-for-byte equal after parsing. The CSV row has 17 fields. Classification remains `Implemented but not independently verified`; `release_candidate_blocker` is `no`; external review remains `yes` / `licensed counsel and applicable security/privacy review`.

## 2. Evidence-semantics controls applied

- **Static probe PASS** means only exact enumerated source/test-content controls passed.
- **Zero-hit absence scan** means zero hits under enumerated exact needles across the declared corpus; it is bounded evidence, not mathematical proof of absence under every synonym.
- **Pure Vitest PASS** means pure/static scope only.
- **DB environment failure** is **INCONCLUSIVE**, not a product failure, because tests failed before assertions for missing local environment.
- **Traceability corroboration** is not implementation certification and not production authorization.
- One probe control deliberately measures the UAT wording discrepancy; probe PASS therefore does not mean every row sentence is precisely true.

## 3. Executed evidence

| Evidence item | Result | Scope boundary |
|---|---|---|
| Positive/static probe `probe-co20-final-restrictions-delta-positive.mjs` | **PASS — 9/9 groups, 44/44 boolean controls** | Static development evidence only. Covers row consistency, launch-gate/legal hard-block source, migration `0225`/login/session/startup wiring, reset absent-channel behavior, mock-provider restrictions, UAT boundary evidence, PRODUCTION_READINESS prohibitions, eight-file test-inventory truthfulness, and bounded absence scans. |
| Static/pure Vitest: integration provider contracts + scrub inventory scanner | **PASS — 2/2 files, 63/63 tests** | Pure/static scope only: mock-only capabilities, production fail-closed adapter behavior, sensitive-content scanner rules/normalization/extraction. |
| Broader static/pure corpus adding `nonproduction-fixture-db` | **79 passed / 1 environment-failed before assertions** | The single failure is `MIGRATION_DATABASE_URL is required` in the live migration-owner execution test. This is local-estate INCONCLUSIVE, not a product assertion failure. |
| `auth-production-isolation` Vitest | **2 passed / 3 environment-failed before assertions** | Static/pure preview and source-pin tests passed. DB-invoking assertions failed on missing `DATABASE_URL`/`AUTH_SECRET`; live DB behavior remains INCONCLUSIVE. |
| Direct preview-bypass behavior probe with synthetic env | **PASS as scoped** | Machine output: `previewBypassReturn false`; `assertionThrow production authentication fail-closed: preview demo MFA bypass is enabled`. Confirms the boolean helper does not itself throw, while the production isolation assertion does throw before any DB query when the bypass is enabled in production. |
| DB-backed corpus: `auth-control-plane-foundation`, `database-foundation`, `legal-execution-gates` | **1 passed / 54 environment-failed before assertions** | Local `DATABASE_URL`/`AUTH_SECRET`/`MIGRATION_DATABASE_URL` estate absent. Failures are Zod env validation, invalid empty URL construction, or missing migration URL before product assertions. DB enforcement is INCONCLUSIVE, not failed. |
| Traceability Vitest: `phase11-legal-manifest` + `phase12-traceability` | **PASS — 2/2 files, 31/31 tests** | Static/legal-manifest/traceability validation scope only. |
| TypeScript typecheck | **PASS**, rc=0 | Compile/type surface only. |
| `sync-migration-list --check` | **PASS — 244 migrations synchronized** | Migration-list synchronization only; manifest SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`. |
| `validate-phase12-traceability` | **PASS structurally — 175 requirements** | Structural validation only; does not certify implementation truth. Totals unchanged: 84 implemented-not-independently-verified, 54 partially implemented, 5 missing. |
| `validate:legal` | **PASS with execution blockers — 49 documents, 185 decision rows** | Legal package structural validation only. Generated `build/legal-validation.json` was not committed. |
| UAT browser spec `tests/e2e/uat.spec.ts` | **not executed locally** | Statically inventoried and probe-corroborated. Browser/DB execution requires a compliant estate and remains INCONCLUSIVE. |

## 4. Corroborated implementation surfaces

### 4.1 Launch-gate and legal hard-block machinery

Static source corroborates the row's core production-consequence restrictions:

- migration `0007` raises `production contractor activation blocked by launch gate`;
- migration `0008` raises production contract-execution and settlement-posting launch-gate exceptions, including counsel/executable-package gating;
- migration `0009` defines required approval domains for contract execution, settlement posting, escrow contributions/disbursements, bank payments, title transfer, and production enrollment;
- migration `0106` defaults legal workflow definitions/instances to blocked states and hard-checks unauthorized production activation/activation-blocked state;
- migration `0114` blocks contractor activation, equipment activation, settlement posting/deductions, and title transfer until legal execution lifecycle requirements are verified, and blocks production title transfer through the launch gate.

These are static migration-semantics corroborations. Live database enforcement remains INCONCLUSIVE in this lane.

### 4.2 Migration `0225` production authentication isolation

Migration `0225` statically corroborates `auth_assert_production_isolation()` as a SECURITY DEFINER function with pinned `search_path = pg_catalog, public`. It raises `production authentication isolation check failed` when any `active` user has an email matching `%@example.invalid` or a lowercase full name matching `synthetic %`.

Application wiring is corroborated:

- `lib/auth/production-isolation.ts` returns immediately outside production, delegates the synthetic-identity check to `select auth_assert_production_isolation()`, and throws before querying if `ALLOW_PREVIEW_DEMO_MFA_BYPASS=true` in production;
- `loginAction` invokes the assertion;
- `getSessionUser` invokes the assertion;
- `instrumentation.ts` invokes it as a Node server startup dependency;
- `auth-production-isolation.test.ts` pins preview rejection, synthetic seed-user rejection, startup registration, and governed-function delegation;
- `auth-control-plane-foundation.test.ts` contains positive/negative probe semantics for production-shaped and synthetic-shaped identities.

The row's substance is therefore corroborated. Live DB execution is INCONCLUSIVE locally.

### 4.3 Reset absent-delivery-channel behavior

`lib/actions/admin-users.ts` corroborates the precise reset-path distinction:

- reset URL exposure is conditional on `APP_ENV !== 'production'`;
- the production response omits `resetUrl` and returns only a generic configured-channel message;
- public reset is deliberately non-creating/non-revoking until authenticated email delivery exists;
- bounded scan found reset URL construction/exposure only in `lib/actions/admin-users.ts`;
- bounded scan found no outbound email implementation in `app/` or `lib/` under exact needles for common mailer/provider invocation shapes.

This corroborates fail-closed-by-absent-channel in static application scope. It does not prove operational email deliverability or user-visible recovery behavior in a real deployment.

### 4.4 Mock-only integration providers and writeback restrictions

Static and pure-test evidence corroborates:

- integration capabilities are typed as `mockOnly: true`, `productionActivated: false`, and `productionWritebackEnabled: false`;
- all seven mock providers declare those values;
- non-development requests fail with `production_activation_disabled` and production health is disabled;
- migration `0060` hard-checks `production_writeback_enabled = false` on integration connections;
- integration actions target development connections with writeback false;
- the integrations page disclaims production activation/writeback/live synchronization;
- bounded scan found no `productionActivated: true`, `productionWritebackEnabled: true`, SQL writeback-true assignment, or production-provider-activation identifier in `app/`/`lib/`;
- provider contract tests pass in pure scope.

### 4.5 UAT synthetic boundary and PRODUCTION_READINESS

The UAT page has 20 steps, each with a `syntheticExample` and `expected` field. The page banner says `Synthetic management UAT — no production activation`; role instructions omit credentials, prohibit real contractor credentials/personal data, and state that all records are synthetic with no real financing, equipment purchase, contract execution, permit/insurance/title action, settlement payment, or production integration authorized. Representative step expectations explicitly prohibit real contractor enrollment, real financing activation, and real title-transfer action.

`docs/PRODUCTION_READINESS.md` corroborates the hard-blocked list and exact non-activation statement: no real contractor enrollment, contract execution, financial movement, title transfer, filing, permit issuance, insurance purchase, or production Datatruck write-back is authorized by the checklist.

`tests/e2e/uat.spec.ts` statically covers credential-source instructions, absence of secret-path leakage, synthetic fixture download/content, and synthetic UAT record creation. It was not executed locally.

### 4.6 Test inventory truthfulness

The exact eight-file associated-test inventory is present in the CSV and statically corroborated:

- `scrub-inventory-scan.test.ts` covers AWS-shaped keys, private-key blocks, non-local connection strings, sensitive filenames, unicode folding, normalization lanes, extraction, and suppression behavior;
- `auth-production-isolation.test.ts` covers preview exception rejection, synthetic seed-user detection, startup registration, delegation, and development allowance;
- `auth-control-plane-foundation.test.ts` covers positive/negative production-isolation probes;
- `database-foundation.test.ts` and `legal-execution-gates.test.ts` cover activation/execution gate denial and synthetic enforcement-flag boundaries;
- `integration-provider-contracts.test.ts` covers mock-only/no-writeback capabilities and production fail-closed behavior;
- `nonproduction-fixture-db.test.ts` rejects production fixture-database use and runtime-role reuse;
- `tests/e2e/uat.spec.ts` covers credential instructions and secret-leakage absence in UAT surfaces.

### 4.7 Comprehensive real-data classification absence

The row's central gap is corroborated, not contradicted:

- bounded implementation scan found no `data_classification`/data-classification control, real-data classifier, personal-data detector, PII detector, or real-data-entry prevention identifier in `app/`, `lib/`, `db/`, or `scripts/`;
- `docs/PHASE12_RELEASE_AUDIT.md` expressly treats immutable typed data classification as an unimplemented dependency blocked until Phase 11 closure;
- the CSV defect text itself says real-data exclusion is not comprehensively enforced.

This is bounded evidence of absence under declared needles, not a mathematical proof that no indirect partial control exists. The row already correctly frames real-data exclusion as policy plus partial technical controls.

## 5. Precision findings

### 5.1 UAT per-step `no real … authorized` claim is not fully corroborated

The row states that UAT instructions restrict every fixture "with per-step 'no real … authorized' expectations." Measured source facts:

- 20/20 steps have a `syntheticExample` field;
- 20/20 steps have an `expected` field;
- only 3/20 step `expected` fields contain literal `no real` boundary text;
- there are 5 total literal `no real` occurrences in the page, including the global boundary and a synthetic-input note;
- the page does contain a strong global synthetic/no-production boundary that applies to the walkthrough as a whole.

Thus the substance of synthetic restriction is corroborated, but the literal **per-step** claim is overbroad. A precise row would say that every step has synthetic-example/expected text and the page has a global no-real boundary, with representative step-specific no-real expectations. Alternatively, implementation could add explicit no-real authorization boundaries to every step expectation.

### 5.2 Preview-bypass throw wording is compressed

The row says "the preview-demo MFA bypass throws in production." Exact behavior is narrower and more precise:

- `previewDemoMfaBypassEnabled(...)` is a boolean helper and returns `false` in production;
- `assertProductionAuthenticationIsolation()` throws `production authentication fail-closed: preview demo MFA bypass is enabled` when the bypass environment flag is enabled in production.

The security substance is corroborated and fail-closed; the sentence misattributes the throw to the bypass helper rather than the assertion. Direct synthetic-env output is preserved in `final-restrictions-preview-bypass-behavior-run.txt`.

### 5.3 Provider writeback attribution is imprecise

The first row sentence lumps provider write-back with restrictions "through the launch-gate/legal hard-block machinery (migrations `0007`-`0009`, `0106`, `0114`)." Those migrations do not define a provider-writeback launch-gate domain or writeback trigger. The actual provider-writeback restriction is separately corroborated through the integration contract layer, mock adapters, integration actions/page, and migration `0060`'s hard `production_writeback_enabled = false` check. The next clause of the row correctly describes that provider-layer mechanism, so this is an attribution-precision issue rather than a missing-control finding.

### 5.4 Synthetic full-name pattern is slightly narrower than plain English

The row says ``synthetic` full-name prefix`. The exact SQL predicate is `lower(users.full_name) like 'synthetic %'`, which requires `synthetic` followed by a space. It does not match every string merely beginning with the letters `synthetic` (for example, `syntheticops`). This is likely the intended synthetic-word prefix, but the row is not byte-exact.

### 5.5 Reset production response wording is not itself evidence of delivery

The production admin-reset response says instructions have been sent through the configured email channel even though no outbound email implementation was found. Because no reset URL is exposed and public reset is non-creating, the fail-closed security property remains corroborated. The message is a user-experience/operational honesty boundary, not a contradiction of the row's absent-channel claim.

## 6. Remaining gaps and non-upgrades

The corroborated row does **not** close CO20 or establish production readiness:

- live database enforcement of migration `0225`, launch gates, legal execution gates, RLS/privilege boundaries, and reset-token behavior remains locally INCONCLUSIVE;
- browser UAT behavior remains unexecuted locally;
- no comprehensive technical control detects or prevents real contractor/company data entry;
- synthetic restrictions are partly dependent on accurate synthetic labeling and environment configuration;
- production email delivery is absent rather than implemented;
- external counsel/security/privacy review remains required;
- Windows evidence is non-certifying under the CTO Linux pivot.

## 7. Impact on the CO01–CO20 final matrix

**No matrix impact.**

The final consolidated classification remains:

- **0 satisfied**
- **9 verified-gap:** CO01–CO04, CO06–CO10
- **1 current-horizon-inapplicable:** CO05
- **10 blocked:** CO11–CO20

CO20 remains **blocked / canon incomplete**. This delta corroborates important final-restriction implementation surfaces and honest absence boundaries, while identifying documentation precision defects. It does not upgrade any control objective.

## 8. Canonical-LF artifact index

Hashes below are SHA-256 over artifact bytes after CRLF-to-LF normalization. They are content hashes, not claims of certification. The report itself is not included in this table to avoid self-reference; its post-push canonical hash is recorded in Dana heartbeat evidence.

| Artifact | Canonical-LF SHA-256 | Bytes |
|---|---:|---:|
| `lane-evidence/dana/probe-co20-final-restrictions-delta-positive.mjs` | `585e6a75dbe99b0b156d3705db8e6304e8da7233e24505d50db7233f4ed639b7` | 19681 |
| `lane-evidence/dana/probe-co20-final-restrictions-delta-positive-output.json` | `65d5852e42d75f9ac9d157d1b857ff3e8c748f3768998c729cd78adcf6ef6712` | 5554 |
| `lane-evidence/dana/probe-co20-final-restrictions-delta-positive-run.txt` | `1b49563c289b109574daedb590b92005ce566281ace37bc322c75ee6407b9c6f` | 1814 |
| `lane-evidence/dana/final-restrictions-static-pure-vitest-run.txt` | `f6238676af9f96c81b9a9e840d5e49bd8d62128c374a6479b09f6a46419951b5` | 192 |
| `lane-evidence/dana/final-restrictions-pure-vitest-run.txt` | `88ea4f9212884daaaff7ead90c78830c380ce9bd3b6d2f450dfca0d506b06ea7` | 1433 |
| `lane-evidence/dana/final-restrictions-auth-isolation-vitest-run.txt` | `e205a5bb51026792adfb35bae51013318800b5e0d5d8e7bd06ef5042c8020e6a` | 5869 |
| `lane-evidence/dana/final-restrictions-preview-bypass-behavior-run.txt` | `ceb7c6a7573e16ec96cdb9b5c9964e123beae72a672a34388c7625ce5619d50e` | 115 |
| `lane-evidence/dana/final-restrictions-db-attempt-vitest-run.txt` | `d38688979803cf9b95620a2d07ca1deaaaaffce6c8c2bd2d09c3cfabc4e4ed30` | 62314 |
| `lane-evidence/dana/final-restrictions-traceability-vitest-run.txt` | `0dcc93c820b8a2be93f193e9ed92b7dc9aa86fa9b1c3ab16bc29c3a9d09e128e` | 192 |
| `lane-evidence/dana/final-restrictions-typecheck-run.txt` | `facc8715c324be6b844c7ce6f212b9a9a094b6e16ba947faf8356f192f01471e` | 68 |
| `lane-evidence/dana/final-restrictions-migration-list-run.txt` | `2fb61fe011986da9a514d8d392f6629419bfb9bd09b30c79ebdf1e62c3ad760f` | 184 |
| `lane-evidence/dana/final-restrictions-phase12-validation-run.txt` | `d855384b092d1d83d1dc0fb77c493f81234ea339a8070c3d1f5b4a23f14109ba` | 262 |
| `lane-evidence/dana/final-restrictions-legal-validation-run.txt` | `f5ec837128755ee1019a1686889727d7ed9c2213116f37ec5ff5c2421013a45f` | 187 |
| `lane-evidence/dana/final-restrictions-delta-artifact-hashes-canonical-lf.json` | `d2b25e1891424bfd5e760e4adf8cdd76c1eff74de4fe2bb7f312d86d58ca37ec` | 3046 |

## 9. Final verdict

**P11-037 expanded traceability row: SUBSTANTIALLY CORROBORATED in bounded static/pure scope, but NOT FULLY CORROBORATED AS WRITTEN.**

Dana records:

- **launch-gate/legal hard-block implementation surface:** PASS in bounded static migration scope; DB runtime INCONCLUSIVE;
- **migration `0225` production-authentication isolation wiring:** PASS in bounded static scope; DB runtime INCONCLUSIVE;
- **preview-bypass production fail-closed substance:** PASS in scoped synthetic-env execution; exact throw attribution wording imprecise;
- **reset absent-delivery-channel distinction:** PASS in bounded static application scope;
- **mock-only/no-writeback provider restrictions:** PASS in bounded static + pure Vitest scope;
- **UAT synthetic restriction substance:** PASS at page/global/representative-step scope; literal per-step no-real claim FAIL/precision defect;
- **PRODUCTION_READINESS prohibitions:** PASS in documentation-source scope;
- **eight-file test inventory truthfulness:** PASS in bounded static scope; partial pure execution PASS; DB/browser portions INCONCLUSIVE;
- **comprehensive real-data classification absence:** corroborated under bounded scan and explicitly preserved as a gap;
- **CO20 matrix classification:** unchanged — **blocked**.
