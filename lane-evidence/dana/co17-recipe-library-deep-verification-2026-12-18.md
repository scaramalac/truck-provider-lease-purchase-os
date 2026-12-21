# Dana CO17 recipe library & builder deep verification — 2026-12-18

**Lane:** Dana  
**Repository/branch:** `scaramalac/truck-provider-lease-purchase-os`, `devin/phase11-ancillary-election-consent`  
**Verification host:** Windows development host, `C:\Users\scara\lane-work\dana`  
**CO17 source:** confidential coordinator-owned change-order document; not republished verbatim here  
**Canonical verdict:** **FAIL — canon acceptance evidence absent / implementation incomplete**  
**Evidence posture:** development/fast-follow evidence only; **non-certifying for binding reliance** under the CTO Linux-host pivot and binding-operator assignment rulings.  
**Post-rebase evidence head:** `81841a732bfdf335fba9c63b4807f673f089d11f`

## 1. Executive conclusion

CO17 requires a registry-driven recipe library and builder: a canonical versioned recipe registry; the first twenty registry-driven recipes; template activation and dry run in a Control workspace; linkage to opportunity/financial APIs, ownership, and evidence; per-recipe positive/negative/replay acceptance; authorized-action and outcome evidence; and permission enforcement that cannot be bypassed by UI-only checks. The change order also carries forward the autonomous-control execution architecture and the outcome/value measurement contract that overlap CO16 and CO19.

The canonical implementing surface is absent. Deep static co-occurrence scanning over **805 implementation/legal files** and **93 docs files** found **zero implementation files** for:

- a canonical versioned recipe registry;
- first-twenty registry-driven recipe definitions;
- recipe template activation or dry-run implementation;
- a Control workspace recipe surface;
- recipe positive/negative/replay acceptance machinery;
- authorized-action/outcome evidence bound to recipes;
- recipe linkage to opportunity/financial APIs;
- a canonical opportunity/portfolio engine with stable benefit/opportunity identity;
- an outcome/value ledger.

There is exactly one implementation-tree literal hit for the first-twenty recipe phrase, in `scripts/daily-report.mjs`; that file is reporting/gate-description machinery, not a recipe implementation. The hybrid operating-model design document discusses opportunity/control/outcome concepts, but it is design-only and explicitly not executed implementation evidence.

Strong adjacent primitives do exist and passed narrow positive verification:

- ancillary economics separates unapproved opportunities from approved earnings, excludes government/premium pass-through amounts from commercial profit, prevents legacy duplicate/double-counting, and labels unapproved amounts as modeling opportunities rather than approved or actual earnings;
- pilot-control machinery has deterministic occurrences, evidence-gated completion, exception blocking, stop-work blocking, monotonic time controls, and occurrence isolation;
- synthetic rollout/rollback machinery requires evidence in dependency order and blocks incomplete rollback drills;
- wave-promotion machinery enforces evidence, population caps, clean-reconciliation prerequisites, readiness approvals, explicit management decisions, and mandatory stop-work blocking;
- legal execution remains activation-blocked pending counsel/production authorization;
- all seven integration adapters remain explicitly mock-only, non-production-activated, and production-writeback-disabled.

Those primitives are real, but they are pilot/evidence/financial/legal/provider-boundary controls. They are not a recipe registry, recipe builder, Control workspace, autonomous recipe executor, or outcome/value ledger. Accordingly, **CO17 overall FAIL**.

## 2. Canon/rulings applied

Before final publication Dana fetched and rebased. Remote advanced only in `lane-evidence`; product files were unchanged between the pre-fetch execution base and post-rebase head. Positive and static probes were re-executed after the rebase and record head `81841a732bfdf335fba9c63b4807f673f089d11f`.

Relevant CTO canon includes:

- `binding-host-linux-pivot-ruling-2026-12-18.md` — Windows-produced evidence is development/fast-follow evidence, non-certifying for binding reliance.
- `linux-feasibility-demonstration-2026-12-18.md` — Linux feasibility demonstrated at the ratified RC pin.
- `binding-operator-assignment-2026-12-18.md` — security-reviewer is binding run-2 operator on its Linux host; Dana is not the binding operator.
- `operator-liveness-escalation-2026-12-18.md` — witness-git-trust repair and operator-liveness directives; no change to Dana's freeze posture.
- Prior pin-ratification, GM-R3/CIG-004, staging, CRLF, and freeze-violation rulings remain part of canon.

No product files were modified. All writes are confined to `lane-evidence/dana/`.

## 3. Executed evidence inventory

Artifact hashes below are canonical-LF blob hashes (`git show HEAD:<path> | sha256sum` semantics), not hashes of any CRLF-mutated Windows working-tree copy. This follows the CTO CRLF evidence-substitution ruling.

| Evidence artifact | Canonical-LF SHA-256 | Result |
|---|---:|---|
| `lane-evidence/dana/probe-co17-recipe-library-positive.mts` | `45089a74c4edecb88e0a247fa695ca030e1618e524c479851c9ce940e254c76f` | positive probe source |
| `lane-evidence/dana/probe-co17-recipe-library-positive-output.json` | `a958e4d5ee862ec6fa31a3e62441a36e14c56fb8d60caa28beaea6f9549863e0` | **PASS**, 6/6 groups, 41/41 boolean controls |
| `lane-evidence/dana/probe-co17-recipe-library-positive-output.txt` | `5354cf29946368cb144435e6f8131fa791699995a51118d1a3bf7f6e2a76cf31` | console transcript, rc=0 |
| `lane-evidence/dana/probe-co17-recipe-library-static.mjs` | `01fc9ad26d2fc3f1f0180a7f22fdbff6c2309a7214229532de38ad2797c081a1` | static scanner source |
| `lane-evidence/dana/probe-output/co17-recipe-library-static.json` | `54f9bae5891a3b610c159ab7f70cb38cfdd8c5681b00a6dfd2dd5782846ce0a5` | **PASS as scanner-internal control**, zero missing expected adjacent needles |
| `lane-evidence/dana/probe-co17-recipe-library-static-output.txt` | `bf891a6054781ac1309c37666f8e91dd3b8718539984821fdc1477ad04e3542f` | scanner transcript, rc=0 |
| `lane-evidence/dana/vitest-co17-pure-output.txt` | `43d00f633f63f8d04f85dce8ddef87c535ba7a1152c363a124f3172bbdb8a3e8` | **PASS**, 6/6 files, 107/107 tests |
| `lane-evidence/dana/vitest-co17-ancillary-pure-output.txt` | `6e3246a729107bb303401e1ebf702079b404956fa30c441fa12735d25f0e5dff` | **PASS**, 4/4 files, 26/26 tests |
| `lane-evidence/dana/vitest-co17-db-attempt-output.txt` | `8c3899267114e93988325fffbda84df0580c8b9a5f58d5ebc1403341498ea138` | **INCONCLUSIVE**, 25/25 DB-backed tests failed before assertions on missing local DB/auth environment |
| `lane-evidence/dana/typecheck-co17-output.txt` | `facc8715c324be6b844c7ce6f212b9a9a094b6e16ba947faf8356f192f01471e` | **PASS** |
| `lane-evidence/dana/validate-migration-list-co17-output.txt` | `332b4549da04eae867bf66aecbf7627d3db442304480cdbf013accb801d04131` | **PASS**, 244 migrations synchronized |
| `lane-evidence/dana/validate-integration-contracts-co17-output.txt` | `655dd3779632be72aded321b2453cf85435ae523d5c1ebf14277e3c975458b59` | **PASS**, synthetic/mock-only integration validation |
| `lane-evidence/dana/operational-readiness-co17-output.txt` | `d11a15a913d7e47e84cf598d93a4e253317d8510e2edf82a80767397a974078a` | **PASS**, validator reports 85 checks when invoked through available `python` executable |
| `lane-evidence/dana/vitest-co17-phase13-host-attempt-output.txt` | `ab7ea9c5de53ebd7098708ea76563b0fba27e621f3b90adbe9a24e41f278a10a` | **HOST-INCONCLUSIVE**, 13/13 wrapper tests fail because they invoke unavailable Windows `python3` alias, not because policy assertions failed |

## 4. Positive probe results

The positive probe intentionally tests adjacent primitives rather than claiming that they satisfy CO17. It passed **6/6 groups and 41/41 boolean controls**.

### 4.1 Opportunity/financial boundary — PASS, narrow pure scope

Executed controls demonstrated:

- government fees and premium reimbursements are pass-through amounts and are excluded from commercial revenue/profit;
- unapproved ancillary opportunity contribution is separated from approved contribution;
- disabled services and services already represented in the legacy model are excluded from headline portfolio contribution;
- unapproved catalog services are labeled as modeling opportunities and expressly not approved or actual earnings;
- the shared financial engine exposes approved and unapproved annual amounts separately.

This is strong evidence for conservative financial labeling around ancillary opportunities. It is **not** a canonical CO17 opportunity/portfolio API, stable benefit/opportunity-ID system, recipe linkage layer, or outcome/value ledger.

### 4.2 Evidence-bound pilot-control state machine — PASS, synthetic scope

Executed controls demonstrated:

- premature completion is rejected;
- completion enters `evidence_required` until every required evidence item is recorded;
- unknown evidence IDs fail closed;
- backward-moving event chronology is rejected;
- open exceptions keep completion blocked;
- stop-work blocks evidence recording/execution;
- one occurrence cannot satisfy another occurrence;
- the activation boundary expressly says the controls are synthetic drills and not operational approval.

This is adjacent evidence/state machinery only. It is not the CO17 durable recipe execution state machine or Control workspace activation flow.

### 4.3 Synthetic rollout/rollback evidence controls — PASS, synthetic scope

Executed controls demonstrated:

- wave-one rollout exercise construction is deterministic;
- rollout steps execute in the exact dependency order;
- missing evidence blocks downstream rollout steps;
- written authorization and rollback decision evidence are required;
- complete evidence yields only a synthetic `ready` state, not pilot authorization;
- rollback drills require enrollment pause, scoped settlement pause, financial-position capture, evidence preservation, corrective-action opening, and an explicit management decision;
- missing rollback actions block completion;
- a continue decision is blocked while mandatory stop-work criteria are active.

This is strong synthetic operational-gating machinery. It is not a recipe builder, template activation system, autonomous rollback executor, or production rollback proof.

### 4.4 Wave-promotion evidence and cap controls — PASS, synthetic scope

Executed controls demonstrated:

- wave 1 to wave 2 promotion is eligible only with complete evidence, clean reconciliations, approvals, stable controls, feedback review, and an explicit continue decision;
- missing evidence returns `evidence_required` rather than activating;
- fewer than four consecutive clean weekly reconciliations blocks wave-one promotion;
- population expansion beyond the target cap is blocked;
- mandatory stop-work blocks promotion;
- missing management UAT blocks readiness-wave entry;
- the activation boundary expressly says the result is not pilot launch approval.

Again, this is adjacent controlled-pilot gating, not a CO17 recipe rollout governance system.

### 4.5 Activation/legal/provider boundary — PASS, narrow boundary scope

Executed controls demonstrated:

- legal-resolution activation is blocked pending required authorization;
- generated legal document execution states remain blocked;
- legal resolution is deterministic;
- all seven integration providers declare `mockOnly: true`;
- none is production activated;
- none has production writeback enabled;
- all require idempotency.

This supports the current non-activation posture. It does not implement CO17 mock/CSV/sandbox/live capability transitions or bounded recipe action adapters.

### 4.6 Canonical recipe-library absence scan — PASS as evidence-scan control

The positive probe verified that the absence scan was non-vacuous: the implementation corpus exceeded 500 files and contained expected adjacent markers. Within that corpus:

- all canonical recipe needles had zero hits;
- no implementation path matched recipe/control-workspace/opportunity-engine/outcome-ledger/value-ledger patterns;
- no `app` route matched control/recipe/opportunity/outcome route patterns.

This pass means the absence scan executed correctly. It is **not** a product pass.

## 5. Static scan results

Static scan population:

- **805 implementation/legal files** total;
- **687 code files** plus **118 legal-package text assets**;
- **804 implementation files** in co-occurrence scanning, with the legal-package aggregate excluded to avoid distorted all-in-one hits;
- **93 docs files**;
- scanner-internal pass because every expected adjacent surface needle was present.

### 5.1 Acceptance-literal hits

Implementation acceptance-literal total hits: **1**.

- `first 20 recipes` appears once in `scripts/daily-report.mjs` as reporting/gate-description text. It is not a recipe registry, builder, execution engine, activation workflow, or acceptance test.

Docs acceptance-literal total hits: **2**, both in `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` for stable benefit/opportunity-ID vocabulary. These are overlapping needles in design documentation, not implementation evidence.

### 5.2 Canonical implementation co-occurrence counts

All zero:

- canonical recipe registry implementation: **0**
- first-twenty recipe implementation: **0**
- recipe template activation implementation: **0**
- Control workspace implementation: **0**
- recipe positive/negative/replay test implementation: **0**
- recipe outcome-evidence implementation: **0**
- recipe opportunity/financial API implementation: **0**
- opportunity/portfolio engine implementation: **0**
- outcome/value-ledger implementation: **0**

One reporting-machinery surface exists:

- `scripts/daily-report.mjs`: **1**

That file's first-twenty wording is reporting/status text only and was explicitly excluded from the recipe outcome/API implementation counts to avoid a false positive.

### 5.3 Adjacent implementation surface counts

- pilot-control evidence state-machine surface: **2** (`lib/operations/pilot-operations.ts`, `tests/unit/operations-pilot-operations.test.ts`)
- rollout/rollback evidence surface: **2** (`lib/operations/pilot-rollout.ts`, `tests/unit/operations-pilot-rollout.test.ts`)
- wave-promotion gating surface: **2** (`lib/operations/pilot-operations.ts`, `tests/unit/operations-pilot-operations.test.ts`)
- financial opportunity-boundary surface: **1** (`lib/finance/engine.ts`)
- legal activation-boundary surface: **1** (`lib/legal-workflow/rules-engine.ts`)
- mock-only provider boundary surface: **3** (`lib/integrations/contracts.ts`, `lib/integrations/mock-providers.ts`, `tests/unit/integration-provider-contracts.test.ts`)

Adjacent literal scan totals corroborate those surfaces: implementation adjacent-literal hits **134**; docs adjacent-literal hits **28**. These hits do not close CO17.

### 5.4 Design-only hybrid hits

The hybrid operating-model design document contains opportunity/portfolio, control/risk, and outcome/value-ledger concepts. It is one docs file and remains design evidence only. The readiness register also states that automation recipes live outside generic framework logic and are not yet present as universal engines. Those statements corroborate the implementation gap rather than closing it.

## 6. Executed test and validation evidence

### 6.1 Pure operational/financial/provider tests — PASS

Targeted Vitest execution passed **6/6 files, 107/107 tests**:

- `tests/unit/operations-pilot-operations.test.ts`
- `tests/unit/operations-pilot-rollout.test.ts`
- `tests/unit/operations-business-systems.test.ts`
- `tests/unit/financial-reconciliation.test.ts`
- `tests/unit/financial-engine.test.ts`
- `tests/unit/integration-provider-contracts.test.ts`

These tests corroborate deterministic pilot controls, evidence-gated rollout/rollback, operational readiness workflow boundaries, synthetic pilot constraints, conservative capacity modeling, exact financial engine regressions, ancillary/pass-through separation, entity separation, and mock-only provider behavior.

### 6.2 Pure ancillary/opportunity tests — PASS

Targeted Vitest execution passed **4/4 files, 26/26 tests**:

- `tests/unit/ancillary-terms.test.ts`
- `tests/unit/ancillary-catalog-scenario.test.ts`
- `tests/unit/rob-ancillary-default-exclude.test.ts`
- `tests/unit/rob-ancillary-scope-totals.test.ts`

These tests corroborate exact affirmative-consent disclosure canonicalization/hashing, exact catalog-to-scenario transformation boundaries, conservative default exclusion when legal status is absent, approved-versus-unapproved headline separation, legacy bucket separation, no double counting, and no profitability lift from pending-approval catalog services.

### 6.3 Validation commands — PASS within stated scope

- TypeScript typecheck: **PASS**
- Migration-list validation: **PASS**, 244 migrations synchronized
- Integration-contract validation: **PASS**, synthetic-only, production false, seven providers checked
- Operational-readiness validator invoked through available `python` executable: **PASS**, 85 checks

The Phase 13 Vitest wrapper is host-inconclusive on Windows because the test invokes `python3`; this host has `python` but no working `python3` executable alias. The wrapper's 13 failures are command-availability failures with exit status 9009 before policy assertions. The validator itself passed when invoked with the available executable. No product failure is inferred from the wrapper failure, and no wrapper portability defect is adjudicated in this CO17 tranche.

### 6.4 DB-backed behavior — INCONCLUSIVE locally

The targeted DB-backed attempt failed **25/25 tests before assertions** because local `DATABASE_URL`, `AUTH_SECRET`, and/or `MIGRATION_DATABASE_URL` are absent. Covered files included ancillary database controls, ancillary settlement-cycle controls, ancillary charge-permission boundaries, and typed evidence/approval primitives. These are environmental failures, not product failures. Consequently:

- DB-backed activation permission enforcement is locally inconclusive;
- RLS/tenant isolation runtime behavior is locally inconclusive;
- approval/evidence persistence and append-only database behavior are locally inconclusive;
- any future Control workspace backend authorization behavior is both unimplemented at the recipe layer and untestable locally.

## 7. Requirement-by-requirement verdicts

| CO17 requirement area | Verdict | Evidence assessment |
|---|---|---|
| L0 observe / L1 notify / L2 recommend-draft / L3 approve-and-execute / L4 bounded execution model | **FAIL** | No autonomy matrix, recipe class ceilings, or enforcement surface found; overlaps CO16 gap. |
| Recipe-specific maximum autonomy and L4 gate limits | **FAIL** | No recipe registry or permitted-mode machinery. |
| Exact approval binding and reapproval on material change | **FAIL** | Generic approval/evidence substrate exists, but exact recipe/action payload/source/policy binding is absent. |
| Customer ability to lower autonomy; entitlement grants availability only, never authorization | **FAIL** | No entitlement/autonomy authorization boundary implementation found. |
| Internal safety alerts/mandatory controls not subscription-gated | **FAIL — evidence absent** | No implementing registry/policy surface found. |
| Canonical versioned recipe registry with trigger, condition, capability, risk, mode, entitlement, owner, budget, approval, evidence, outcome method | **FAIL** | Zero implementation co-occurrence hits. |
| Persisted event envelope with tenant/entity/source/version/time/lineage/dedup identity | **FAIL** | No CO17 autonomous event envelope implementation; adjacent integration envelopes are narrower. |
| Durable recipe execution state machine through outcome measurement | **FAIL** | Zero implementation co-occurrence hits. |
| Immutable attempts/receipts, separate business-effect identity, stable idempotency keys | **FAIL/PARTIAL adjacent** | Integration idempotency primitives exist; recipe execution attempt/receipt/business-effect machinery absent. |
| Transactional outbox/worker leases, safe retries, timeout/crash recovery | **FAIL** | No implementing surface; overlaps CO16 gap. |
| Unknown external result resolved through authoritative query/manual reconciliation rather than blind retry | **FAIL** | No implementing surface. |
| Provider rate limits/backoff | **PARTIAL adjacent** | Bounded synthetic retry exists; no recipe/provider rate-limit registry. |
| Dry run does not mutate | **PARTIAL by non-activation / FAIL canon** | Mock-only adapters cannot mutate production, but no recipe dry-run implementation or verification exists. |
| Independent verification through provider receipt/read-back or manual evidence | **FAIL** | No recipe execution verification surface. |
| Reversible-action compensation planning; irreversible actions excluded | **FAIL** | No recipe action/reversibility registry. |
| Organization and recipe kill switch, credential revocation, queued-work stop, in-flight reconciliation | **FAIL** | No implementing surface. |
| Record policy/recipe/approval versions, redacted inputs/outputs, source evidence, actor | **FAIL/PARTIAL adjacent** | Generic evidence substrate exists; recipe-specific versioned execution records absent. |
| No credentials in logs or prompts | **INCONCLUSIVE** | Not executed as a dedicated secret/log/prompt audit in this tranche. |
| Explicit mock/CSV/sandbox/live capability states | **PARTIAL adjacent** | Current adapters are explicitly mock-only; complete capability-state registry absent. |
| Replay, timeout, concurrency, crash-after-send, stale-data, changed-approval, revocation, wrong-tenant, unsupported-provider, quota, duplicate-invoice, blocked-financial-write, restore/reconciliation tests | **FAIL/INCONCLUSIVE** | Adjacent integration replay/concurrency/unsupported-operation tests pass; canonical recipe matrix absent; DB runtime inconclusive locally. |
| Opportunity estimate not represented as earned revenue/cash | **PASS narrow adjacent** | Ancillary unapproved opportunity separation and explicit non-earnings labeling passed pure tests/probe; not a full opportunity engine. |
| Track actual contribution recovered, cost avoided, cash timing, administrative capacity value, realized cash savings separately | **FAIL** | No outcome/value ledger implementation. |
| Deduct subscription, incremental execution/implementation/partner costs, adverse effects from customer net value | **FAIL** | No implementing surface. |
| Baseline and actual period with comparable volume/mix, evidence, confidence, and separate attribution | **FAIL** | No implementing surface. |
| Shared benefit/opportunity IDs prevent overlap | **FAIL** | Stable benefit/opportunity-ID implementation absent; vocabulary occurs only in design docs. |
| No unsupported annualization; AR collections not counted as new revenue | **FAIL — evidence absent** | No canonical outcome measurement layer found. |
| Dashboards/exports/AI use same financial definitions | **PARTIAL adjacent / FAIL canon** | Shared financial engine is real for modeled finance; no universal outcome/value definition layer. |
| Release only measured outcomes with source-backed verification; no guaranteed ROI | **FAIL** | No outcome-ledger release gate or fixture evidence. |
| Registry-driven first twenty recipes | **FAIL** | Zero implementing files; only a reporting string in `scripts/daily-report.mjs`. |
| Template activation in Control workspace | **FAIL** | No Control workspace route or implementation. |
| Dry run in Control workspace | **FAIL** | No Control workspace/recipe dry-run implementation. |
| Link recipes to opportunity/financial APIs, owner, and evidence | **FAIL** | Adjacent finance/evidence primitives exist, but no recipe linkage layer. |
| Per-recipe positive/negative/replay tests | **FAIL** | No recipes and no recipe acceptance harness. |
| Authorized action and outcome evidence for each recipe | **FAIL** | No implementing surface. |
| No UI-only permission | **FAIL** | No recipe backend authorization/enforcement surface exists; absence of a recipe UI is not proof of non-UI-only enforcement. |
| Before/after implementation evidence inventory, exact candidate SHA, independent evidence, regressions, affected versions, blockers, rollback plan | **FAIL — acceptance evidence absent** | No CO17 implementation tranche artifact found. |

## 8. Important interpretation boundaries

1. **Pilot-control machinery is not recipe machinery.** The pilot state machine is evidence-bound and deterministic, but it models operational controls for synthetic pilot governance. It does not register versioned recipes, execute autonomous actions, or measure recipe outcomes.
2. **Ancillary opportunity arithmetic is not the Opportunity/Portfolio engine.** It correctly avoids treating unapproved services as realized earnings, but it lacks stable cross-recipe benefit/opportunity identity, baseline/actual outcome comparison, attribution, confidence, subscription/cost deduction, and realized-value measurement.
3. **Synthetic rollout readiness is not activation.** The rollout and wave-promotion surfaces explicitly say they are synthetic and not authorization. That honesty boundary is a positive control, but it also confirms that the CO17 activation layer is not present.
4. **Mock-only provider success is not adapter readiness.** The adapters fail closed outside synthetic use; there is no live/sandbox capability transition or bounded external action execution contract.
5. **Absence of a Control workspace is not a security pass.** Canon requires backend-enforced authorization for recipe activation. Since neither the recipe surface nor backend enforcement exists, the no-UI-only-permission acceptance requirement is unmet rather than vacuously satisfied.
6. **DB runtime remains unverified locally.** Twenty-five DB-backed tests failed before assertions for missing local environment. No negative product inference is made from those failures.
7. **Windows evidence is non-certifying.** Even the passing evidence here is development/fast-follow evidence only under the CTO Linux pivot.

## 9. Gap list for a future implementing tranche

A CO17-conformant implementation would need, at minimum:

1. Canonical versioned recipe registry with ID/version, source, trigger, condition, capability, risk, permitted autonomy mode, entitlement, owner, rate/cost budget, approval requirements, evidence requirements, and outcome method.
2. First twenty registry-driven recipes with explicit ownership, scope, readiness wave, and versioned fixtures.
3. Control workspace recipe builder and template activation flow backed by server-side authorization, not UI-only permission.
4. Dry-run execution that is non-mutating by construction and produces independently verifiable receipts/evidence.
5. Linkage from recipes to opportunity/financial APIs, owner entities, evidence references, and outcome methods.
6. Recipe execution architecture consistent with CO16: event envelopes, durable state machine, immutable attempts/receipts, business-effect identity, transactional outbox, worker leases, safe retry, unknown-result recovery, kill switches, revocation, and capability-state enforcement.
7. Opportunity/Portfolio engine consistent with the hybrid design canon: stable benefit/opportunity IDs, overlap prevention, baseline/actual periods, comparable volume/mix, evidence/confidence, and no double counting.
8. Outcome/Value ledger consistent with CO19: separate modeled/observed/attributable/realized value, actual contribution recovered, cost avoided, cash timing, administrative capacity value, realized cash savings, subscription and incremental-cost deductions, adverse effects, and source-backed release gating.
9. Per-recipe positive, negative, replay, timeout, concurrency, crash-after-send, stale-data, changed-approval, revocation, wrong-tenant, unsupported-provider, quota, duplicate-effect/invoice, blocked-financial-write, restore/reconciliation, and prohibited-write acceptance tests.
10. Independent evidence package with exact candidate SHA, affected recipe/contract versions, regression evidence, unresolved blockers, and rollback plan.

## 10. Final verdict

**CO17 — FAIL.**

The canonical recipe library, recipe builder, Control workspace activation/dry-run surface, first twenty registry-driven recipes, recipe acceptance matrix, opportunity/financial linkage, authorized-action evidence, and outcome evidence are absent. Adjacent pilot-control, rollout/rollback, wave-promotion, ancillary-opportunity, legal-activation, and mock-only provider boundaries passed narrow synthetic/pure verification, but they do not compose into the CO17 system and do not satisfy its acceptance requirements. DB-backed behavior remains locally inconclusive, and all Windows-produced evidence is non-certifying for binding reliance.
