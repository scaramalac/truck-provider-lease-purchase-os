# Dana CO18 commercial entitlements, usage & marketplace deep verification — 2026-12-18

**Lane:** Dana  
**Repository/branch:** `scaramalac/truck-provider-lease-purchase-os`, `devin/phase11-ancillary-election-consent`  
**Verification host:** Windows development host, `C:\Users\scara\lane-work\dana`  
**CO18 source:** confidential coordinator-owned change-order document; not republished verbatim here  
**Canonical verdict:** **FAIL — canon acceptance evidence absent / implementation incomplete**  
**Evidence posture:** development/fast-follow evidence only; **non-certifying for binding reliance** under the CTO Linux-host pivot and binding-operator assignment rulings.  
**Post-rebase evidence head:** `a5afa221ed25620701b1b02f60dc1045f8308c81`

## 1. Executive conclusion

CO18 requires a single commercial entitlements/usage policy and a governed commercial marketplace: cumulative commercial tiers, premium add-ons, bundles, plan unit caps, separate professional-partner economics, prohibition of arbitrary external plugins, commercial tier/count/cap/overlap/upgrade/downgrade/duplicate-success acceptance coverage, correct net-revenue-versus-GMV treatment, and customer budget/consent controls. The controlling change order also carries forward the autonomy, execution-architecture, and outcome/value constraints that overlap CO16, CO17, and CO19.

The canonical implementing surface is absent on the current branch. Deep static co-occurrence scanning over **805 implementation/legal files** and **93 docs files** found **zero implementation files** for all canonical commercial co-occurrence families tested:

- entitlement + usage + policy/plan/cap machinery;
- curated marketplace + entitlement/usage/plan machinery;
- cumulative commercial tier machinery;
- premium add-on/bundle marketplace machinery;
- plan unit-cap enforcement;
- professional-partner economics;
- commercial upgrade/downgrade workflows;
- net-revenue-versus-GMV treatment;
- customer budget + consent machinery;
- customer subscription/usage metering;
- arbitrary-external-plugin exclusion enforcement;
- the canonical commercial acceptance matrix.

The only exact implementation-tree acceptance literals are four strings in `scripts/daily-report.mjs`, which is gate/reporting text rather than implementation. The docs tree has no exact acceptance-literal hits. A historical independent-assurance register discusses a prior SaaS control-plane candidate, but the referenced SaaS migrations are not present in the current branch, and the assurance record itself identifies unresolved high/medium defects. That historical candidate is not current implementation evidence.

Strong adjacent primitives do exist and passed narrow positive verification:

- ancillary service pricing supports exact fixed-price, cost-plus-fee, markup, target-margin, pass-through, subscription-like, usage-like, per-transaction, per-mile, and weekly-rental arithmetic;
- government/premium pass-through amounts are separated from commercial revenue and cannot carry commercial/commission/referral revenue when classified pass-through;
- unapproved ancillary opportunities are separated from approved earnings, and disabled/legacy-included services are excluded from headline totals;
- contractor ancillary elections are bound to exact canonical disclosure hashes, affirmative typed consent, immutable election/pricing/consent identity, bounded lifecycle transitions, non-reuse across distinct requests, and legally approved active services;
- ancillary server actions use backend permission checks and legal-evidence activation gates;
- the authentication/RBAC control plane has organization-scoped permission-resolution primitives;
- legal execution remains activation-blocked pending counsel/production authorization;
- all current provider adapters are mock-only, non-production-activated, and production-writeback-disabled.

Those are internal ancillary-revenue, contractor-consent, authentication/RBAC, legal-activation, and provider-boundary controls. They are not customer-facing SaaS/commercial entitlements, usage metering, tiering, marketplace catalog/bundling, professional-partner economics, customer budget consent, or net-revenue/GMV recognition machinery. Accordingly, **CO18 overall FAIL**.

## 2. Canon/rulings applied

Before final publication Dana fetched and rebased. Remote advanced only in lane evidence/documentation traffic visible to this lane; the positive and static probes were re-executed after the rebase and record head `a5afa221ed25620701b1b02f60dc1045f8308c81`.

Relevant CTO canon includes:

- `binding-host-linux-pivot-ruling-2026-12-18.md` — Windows-produced evidence is development/fast-follow evidence, non-certifying for binding reliance.
- `linux-feasibility-demonstration-2026-12-18.md` — Linux feasibility demonstrated at the ratified RC pin.
- `binding-operator-assignment-2026-12-18.md` — security-reviewer is binding run-2 operator on its Linux host; Dana is not the binding operator.
- `operator-liveness-escalation-2026-12-18.md` — operator-liveness directive; Dana does not hold the lane-session registry and did not perform a wake action.
- Prior pin-ratification, GM-R3/CIG-004, staging, CRLF, and freeze-violation rulings remain part of canon.

No product files were modified. All writes are confined to `lane-evidence/dana/`.

## 3. Executed evidence inventory

Artifact hashes below are canonical-LF hashes (`git show HEAD:<path> | sha256sum` semantics), not hashes of any CRLF-mutated Windows working-tree copy. This follows the CTO CRLF evidence-substitution ruling.

| Evidence artifact | Canonical-LF SHA-256 | Result |
|---|---:|---|
| `lane-evidence/dana/probe-co18-commercial-entitlements-positive.mts` | `9e5c5aad954448a1fd7e395fba6c4f9e7f4a1eb2565036ead0e46bebec1e4358` | positive probe source |
| `lane-evidence/dana/probe-co18-commercial-entitlements-positive-output.json` | `7aa1ad3e3c7c08adbb858104ebbfb0dc0a76d70a3fa34002fd7255c0d5b3bf5e` | **PASS**, 6/6 groups, 55/55 boolean controls |
| `lane-evidence/dana/probe-co18-commercial-entitlements-positive-output.txt` | `53489acd613fe8ba9c222a6642614258f33ddb598881849001f860d6071fbf85` | console transcript, rc=0 |
| `lane-evidence/dana/probe-co18-commercial-entitlements-static.mjs` | `a5e673d847be53731046b024ff2d5a2e1afc922a285dfa9026093d0b5bf428a3` | static scanner source |
| `lane-evidence/dana/probe-output/co18-commercial-entitlements-static.json` | `ce8241e1f302d8115337d8db79ad012dbbefdb0b41afae49fd6d53a86fdce2da` | **PASS as scanner-internal control**, zero missing expected adjacent needles |
| `lane-evidence/dana/probe-co18-commercial-entitlements-static-output.txt` | `fac8047a2ffe0d641442c20dbc5a9e240d9a3a0ae80f216ea7fb2ecf6950ce54` | console transcript, rc=0 |
| `lane-evidence/dana/vitest-co18-pure-output.txt` | `1d6e217a79efbd7f1f451e842a3e155ac262360e244530bd52a09763b067b80a` | **PASS**, 5/5 files, 32/32 tests |
| `lane-evidence/dana/vitest-co18-db-attempt-output.txt` | `bd8efe32682dcb5c9fd00872f7b35951d5f9a3eea002185b9a0554f9b406d58b` | **INCONCLUSIVE**, 30/30 environment-failed before assertions |
| `lane-evidence/dana/typecheck-co18-output.txt` | `5c2e5a1c53797650b3dcd4a1dc990e666b0ce011cab63887f2f387be2fd4f762` | **PASS** |
| `lane-evidence/dana/validate-migration-list-co18-output.txt` | `141ce886fd4da22732f4736b152da5057b008312694ac670fa90ef750ca5f26d` | **PASS**, 244 migrations synchronized |
| `lane-evidence/dana/validate-integration-contracts-co18-output.txt` | `371518988fd8f69aa661cb2c2cd8ca0e6151f31cce9dc9dfb14f033dcb2ed332` | **PASS**, synthetic/mock-only |

The positive probe and static scan are self-validating evidence machinery. A probe PASS means the probe executed and verified the narrow adjacent controls it was designed to test; it is **not** a CO18 product PASS. The canonical CO18 verdict is FAIL because the required implementation and acceptance evidence are absent.

## 4. Positive probe results — narrow adjacent PASS, canonical FAIL

The positive probe passed **6/6 groups and 55/55 boolean controls**.

### 4.1 Commercial-revenue truth adjacency

Verified narrow controls:

- pass-through government/premium amounts are excluded from commercial revenue;
- billable revenue reconciles exactly to commercial revenue plus pass-through amounts in the synthetic case;
- unapproved ancillary opportunity contribution is separated from approved contribution;
- disabled and legacy-included services are excluded from headline totals;
- migration `0222` declares pass-through classification cannot carry commercial, commission, or referral revenue;
- service and charge revenue classifications are immutable/snapshot-governed;
- charge classification must snapshot the service-catalog classification.

This is an internal ancillary-revenue classification boundary. It does not establish CO18 net-revenue-versus-GMV accounting, marketplace transaction recognition, subscription deduction, or customer net commercial value.

### 4.2 Pricing/packaging arithmetic adjacency

Verified narrow controls:

- monthly/quarterly/annual ancillary frequency resolves to the ancillary `subscription` pricing mode;
- ancillary usage frequency resolves to `usage_based`;
- weekly equipment-style frequency resolves to `weekly_rental`;
- per-transaction frequency resolves to `per_transaction`;
- fixed selling price, cost-plus-fixed-fee, cost-plus-markup, target-margin, and pass-through-only prices derive exactly in the probe cases;
- invalid participation, invalid target margin, excessive discount, and below-pass-through pricing are rejected;
- catalog rows transform exactly into scenario inputs;
- unknown legal status fails closed to pending;
- legacy keys are detected;
- responsible entity names normalize;
- source catalog rows are not mutated.

These are internal ancillary service pricing modes. They are not CO18 commercial subscription tiers, plans, bundles, marketplace SKUs, unit caps, or customer subscription metering.

### 4.3 Consent/election evidence adjacency

Verified narrow controls:

- exact golden ancillary disclosure hash;
- canonical JSON stability across property order;
- single-field mutation changes the disclosure hash;
- exact numeric coercion in disclosure payload generation;
- one-active-service and one-active-inclusion indexes exist;
- election identity/pricing/consent evidence is immutable;
- active elections require affirmative consent and exact disclosed-terms evidence;
- active services must be legally approved;
- consent evidence cannot be reused across distinct election requests;
- lifecycle transitions are bounded;
- server actions use backend permission checks;
- service activation requires legal evidence.

This is contractor consent for internal optional ancillary services. It is not customer budget consent for commercial entitlements, marketplace purchases, usage caps, or tier changes.

### 4.4 Activation/provider boundary adjacency

Verified narrow controls:

- legal execution remains activation-blocked pending production authorization;
- legal checklist resolution is deterministic;
- seeded ancillary services are synthetic/pending/inactive;
- seed comments transparently record pass-through treatment;
- ancillary pricing modes are explicit in schema;
- all current provider adapters are mock-only;
- none is production-activated;
- none has production writeback enabled.

This confirms non-activation and mock-only boundaries. It does not implement or validate a curated commercial marketplace.

### 4.5 Backend authorization adjacency

Verified narrow static controls in migration `0225`:

- session permission resolver exists;
- permission resolution is organization-scoped;
- organization selection requires membership;
- control-plane tables cannot use legacy mutable rows;
- audit organization scope must match transaction organization context.

This is authentication/RBAC infrastructure. It is not commercial entitlement metering and does not itself enforce plan availability, usage caps, or commercial feature tiers.

### 4.6 Canonical commercial absence control

The absence-control group passed as a scanner control:

- zero canonical commercial needle hits outside `scripts/daily-report.mjs` reporting text;
- zero implementation paths with commercial entitlement/marketplace/billing/plan-cap naming;
- zero migration files establishing subscription/entitlement/marketplace/usage-meter/bundle/add-on tables;
- scanner corpus was non-vacuous because it contained the adjacent ancillary pricing and permission machinery.

This supports the implementation-absence finding. As with all static absence scans, it is evidence of absence under the scanned naming/co-occurrence families, not mathematical proof that no differently named implementation could exist; manual surface analysis found no such implementation.

## 5. Static scan results

The static scan covered **805 implementation/legal files** and **93 docs files**. It passed as scanner-internal evidence with zero missing expected adjacent needles.

### 5.1 Canonical commercial co-occurrence results — zero implementation hits

Zero implementation files were found for:

1. canonical entitlement/usage policy implementation;
2. commercial marketplace implementation;
3. cumulative commercial tier implementation;
4. premium add-ons/bundles implementation;
5. plan unit-cap implementation;
6. professional-partner economics implementation;
7. commercial upgrade/downgrade implementation;
8. net-revenue/GMV implementation;
9. customer budget-consent implementation;
10. subscription/usage metering implementation;
11. arbitrary-external-plugin exclusion implementation;
12. commercial acceptance-test implementation.

### 5.2 Acceptance literal hits

Exact acceptance-literal hits in implementation files: **4**, all in `scripts/daily-report.mjs`:

- `curated marketplace`;
- `marketplace`;
- `accurate pricing/tier coverage`;
- `no mandatory control gated`.

These are gate/reporting strings. They are not implementing code. Exact acceptance-literal hits in docs files: **0**.

### 5.3 Adjacent surfaces found

Expected adjacent needles were present with zero missing needles. Relevant adjacent surface counts include:

- ancillary pricing/revenue surface: **2 implementation files** (`lib/finance/ancillary.ts` and a financial-reconciliation test);
- ancillary consent schema surface: **19 migration/test/legal-adjacent files** due constraint propagation and validation references;
- ancillary classification governance surface: migration `0222`;
- ancillary backend-permission surface: `lib/actions/ancillary.ts`;
- authentication control-plane surface: migration `0225`;
- legal activation boundary surface: `lib/legal-workflow/rules-engine.ts`;
- mock-only provider boundary surface: provider contract/mock/test files;
- commercial readiness reporting surface: `scripts/daily-report.mjs`.

### 5.4 Historical SaaS control-plane candidate is not current implementation

`docs/INDEPENDENT_ASSURANCE_REGISTER.md` records a prior PR #59 SaaS control-plane foundation candidate with subscription/onboarding state machines, append-only usage events, conflicting-key rejection, tenant isolation, and schema-disabled payment processing. That same assurance record reports unresolved high/medium findings, including mutable activation references, duplicate usage retry failure at monthly limit, weak activation-reference evidence objects, low-probative-value onboarding payload hashes, missing mutable-state revision history, and untested max-aggregation metering.

The referenced SaaS migrations `0216`–`0220` are **not present** in the current branch's migration inventory. Current migration `0225` is an authentication control-plane foundation, not the commercial SaaS subscription/usage control plane. Consequently the historical candidate is useful negative/context evidence only: even if later reintroduced, it would require correction and revalidation; it is not an existing CO18 implementation.

## 6. Executed test and validation evidence

### 6.1 Pure targeted tests — PASS

Targeted Vitest execution passed **5/5 files, 32/32 tests**:

- `tests/unit/financial-reconciliation.test.ts`
- `tests/unit/ancillary-terms.test.ts`
- `tests/unit/ancillary-catalog-scenario.test.ts`
- `tests/unit/rob-ancillary-default-exclude.test.ts`
- `tests/unit/rob-ancillary-scope-totals.test.ts`

These tests corroborate ancillary/pass-through revenue separation, unapproved-opportunity separation, exact disclosure canonicalization/hashing, exact catalog-to-scenario transformation, conservative default exclusion when legal status is absent, no double counting, and no profitability lift from pending-approval catalog services.

### 6.2 Validation commands — PASS within stated scope

- TypeScript typecheck: **PASS**
- Migration-list validation: **PASS**, 244 migrations synchronized
- Integration-contract validation: **PASS**, synthetic/mock-only

These are consistency/boundary validations. They do not execute commercial entitlements, marketplace behavior, payments, live provider writes, or customer budget workflows.

### 6.3 DB-backed behavior — INCONCLUSIVE locally

The targeted DB-backed attempt failed **30/30 tests before assertions** because local `DATABASE_URL`, `AUTH_SECRET`, and/or related runtime database environment variables are absent. Covered files included:

- `tests/unit/ancillary-database-controls.test.ts`
- `tests/unit/ancillary-settlement-cycle.test.ts`
- `tests/unit/ancillary-charge-permission-boundary.test.ts`
- `tests/unit/auth-control-plane-foundation.test.ts`
- `tests/unit/ancillary-accounting-lifecycle.test.ts`

These are environmental failures, not product failures. Consequently:

- ancillary database constraint enforcement is locally inconclusive;
- permission/RLS runtime behavior is locally inconclusive;
- classification confirmation, settlement linkage, and charge authorization behavior are locally inconclusive;
- no inference is made that these adjacent controls fail in a real database environment;
- canonical commercial entitlements/marketplace behavior remains absent rather than merely inconclusive because no implementing surface was found.

## 7. Requirement-by-requirement verdicts

| CO18 requirement area | Verdict | Evidence assessment |
|---|---|---|
| Single entitlements/usage policy | **FAIL** | No entitlement/usage policy registry, resolver, migration, service, or API surface found. |
| 15/35/60/80/90 cumulative commercial tiers | **FAIL** | No cumulative tier definitions or enforcement machinery found. |
| Ten premium add-ons | **FAIL** | No premium add-on catalog or entitlement mapping found. |
| Four bundles | **FAIL** | No commercial bundle catalog or bundle composition/enforcement surface found. |
| Plan unit caps | **FAIL** | No plan unit-cap model, metering counter, cap enforcement, or exceedance behavior found. |
| Separate professional-partner economics | **FAIL** | No professional-partner commercial economics surface found. |
| No arbitrary external plugins | **FAIL — enforcement absent** | No marketplace/plugin admission policy or technical enforcement surface found. Current mock-only provider adapters are narrower integration boundaries, not marketplace curation. |
| Tier/count/cap/overlap tests | **FAIL** | No canonical commercial test fixture or acceptance harness found. |
| Upgrade/downgrade tests | **FAIL** | No commercial plan lifecycle or acceptance coverage found. |
| Duplicate-success tests | **FAIL** | No commercial duplicate-success/retry semantics or tests found. Historical SaaS candidate specifically had a duplicate usage retry defect and is not integrated. |
| Correct net revenue versus GMV | **FAIL** | No GMV or commercial net-revenue recognition implementation found. Ancillary pass-through separation is adjacent but not marketplace GMV recognition. |
| Customer budget controls | **FAIL** | No customer budget object, spend authorization, cap, or budget enforcement surface found. |
| Customer consent for commercial entitlements/usage | **FAIL** | Contractor ancillary affirmative consent exists, but no customer commercial budget/entitlement consent surface exists. |
| Entitlement grants availability only, never authorization | **FAIL** | No entitlement system exists; therefore no entitlement/authorization separation control exists. Authentication/RBAC permission machinery is adjacent only. |
| Internal safety alerts/mandatory controls not subscription-gated | **FAIL — evidence absent** | No subscription/entitlement policy layer exists to enforce or verify this exemption. |
| Customer ability to lower autonomy | **FAIL** | No entitlement/autonomy preference/enforcement surface found; overlaps CO16/CO17 gap. |
| Canonical versioned recipe registry linkage to entitlement | **FAIL** | No recipe registry or entitlement linkage; overlaps CO16/CO17. |
| Commercial execution architecture for bounded actions | **FAIL** | No event envelope, durable execution state machine, outbox/worker leases, unknown-result recovery, or dry-run verification for commercial actions; overlaps CO16. |
| Usage event append-only/idempotent metering | **FAIL / historical candidate absent** | No current implementation. Historical unintegrated candidate had append-only usage events but unresolved duplicate-retry and metering-test defects. |
| Payment processing activation boundary | **PARTIAL adjacent / FAIL canon** | No payment implementation exists; historical candidate was schema-disabled. Current absence prevents unauthorized payment execution but does not satisfy the required governed commercial system. |
| Outcome/value deduction of subscription cost | **FAIL** | No outcome/value ledger and no subscription-cost deduction machinery; overlaps CO19. |
| Dashboards/exports/AI use same commercial financial definitions | **FAIL** | No canonical commercial financial definitions layer exists. |
| Before/after implementation evidence inventory, exact candidate SHA, independent evidence, regressions, affected versions, blockers, rollback plan | **FAIL — acceptance evidence absent** | No CO18 implementation tranche artifact found. |

## 8. Important interpretation boundaries

1. **Ancillary subscription pricing is not customer SaaS subscription entitlement.** The word `subscription` in ancillary pricing describes how an optional contractor service is priced. It does not create customer plans, entitlements, usage metering, or tier enforcement.
2. **Ancillary pass-through separation is not net-revenue-vs-GMV machinery.** It is a useful revenue-classification control, but marketplace GMV recognition requires marketplace transaction identity, buyer/seller/partner economics, fee/net-revenue separation, refunds/chargebacks/duplicates, and acceptance evidence. None exists.
3. **Contractor ancillary consent is not customer budget consent.** The exact disclosure-hash consent machinery is strong adjacent evidence, but it governs contractor elections for ancillary services, not customer approval of commercial plans, usage budgets, marketplace purchases, or partner spend.
4. **Authentication/RBAC is not entitlement metering.** Migration `0225` permission primitives can support authorization checks, but there is no commercial entitlement policy or metered usage layer consuming them.
5. **Mock-only integrations are not a curated marketplace.** Provider adapters fail closed for production and writeback. That is a positive non-activation boundary, but it does not implement marketplace catalog/curation/plugin admission.
6. **The historical SaaS candidate is not integrated implementation.** The assurance register records real candidate controls and real unresolved defects. The referenced migrations are absent from the current branch, so the candidate cannot satisfy CO18.
7. **Static absence is strong but bounded.** The scan is non-vacuous and corroborated by manual review; it is not mathematical proof against every possible unconventional naming scheme. No implementing surface was found in manual surface analysis either.
8. **DB runtime remains unverified locally.** Thirty targeted DB-backed tests failed before assertions for missing local environment. No negative product inference is made from those environmental failures.
9. **Windows evidence is non-certifying.** Even passing evidence here is development/fast-follow evidence only under the CTO Linux pivot.

## 9. Gap list for a future implementing tranche

A CO18-conformant implementation would need, at minimum:

1. A canonical entitlements/usage policy model with explicit plan/tier/add-on/bundle/professional-partner entities, versions, effective dates, tenant scope, approval/evidence lineage, and backend enforcement.
2. Exact cumulative tier definitions and deterministic tier-resolution fixtures, including overlap and boundary cases.
3. Ten premium add-ons and four bundles with explicit composition, mutually exclusive/overlapping entitlement rules, unit caps, and pricing/evidence metadata.
4. Usage metering with tenant-scoped append-only events, idempotency keys, duplicate-success retry semantics, aggregation semantics for every meter type, cap enforcement, and independent replay tests.
5. Commercial upgrade/downgrade lifecycle with effective dates, proration or explicitly prohibited proration, overlapping entitlement handling, and rollback/correction lineage.
6. Customer budget and consent objects bound to exact tenant/plan/usage/marketplace action payload digests, expiry, actor, policy version, and evidence lineage.
7. Correct separation of gross merchandise value, platform/net revenue, pass-through amounts, professional-partner economics, refunds/chargebacks, subscription deductions, and customer net value.
8. Marketplace curation policy and technical enforcement preventing arbitrary external plugins, with explicit approval, version, provenance, permissions, and revocation controls.
9. Clear separation that entitlements grant availability only and never operational authorization; internal safety alerts/mandatory controls must be non-subscription-gated.
10. Acceptance tests for tier/count/cap/overlap/upgrade/downgrade/duplicate-success, wrong tenant, expired consent, revoked entitlement, cap exceedance, budget exceedance, net-revenue/GMV fixture equality, and prohibited plugin activation.
11. Integration with the CO16/CO17 execution/recipe architecture and CO19 outcome/value ledger where commercial entitlements affect autonomous action availability or customer value measurement.
12. Independent implementation evidence with exact candidate SHA, dependency inventory, regressions, affected contract/recipe versions, unresolved blockers, and rollback plan.

## 10. Final verdict

**CO18 — FAIL.**

The canonical commercial entitlements/usage policy, cumulative tier system, premium add-ons, bundles, plan caps, professional-partner economics, curated marketplace enforcement, commercial acceptance matrix, net-revenue-versus-GMV machinery, customer budget controls, and customer commercial consent surface are absent. Adjacent ancillary-pricing, pass-through revenue-classification, contractor-consent, backend-permission, legal-activation, and mock-only provider boundaries passed narrow synthetic/pure verification, but they do not compose into the CO18 commercial system and do not satisfy its acceptance requirements. DB-backed behavior remains locally inconclusive, and all Windows-produced evidence is non-certifying for binding reliance.
