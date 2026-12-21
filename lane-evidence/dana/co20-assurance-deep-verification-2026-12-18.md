# CO20 Legal, Security & Production Assurance — Deep Verification

Lane: DANA  
Date: 2026-12-18  
Branch/HEAD at execution: `devin/phase11-ancillary-election-consent` / `f0d9624c07a67a4b332642817a89212a30ed8f67`  
Canon refreshed before execution: `binding-run1-findings-adjudication-2026-12-18.md`; `pin-ratification-and-authority-designation-2026-12-18.md`; `gmr3-unsatisfiability-cig004-adjudication-2026-12-18.md`  
Freeze posture: no product-surface edits; lane evidence only.

## Bottom line

**CO20 overall verdict: FAIL — canon acceptance evidence absent / implementation incomplete.**

Dana found strong adjacent controls for evidence-bound external approval gates, mock-only external-provider posture, canonical digest/idempotency primitives, local document malware heuristics, and explicit design-only hybrid-domain boundaries. Those controls do not constitute the CO20 autonomy/execution assurance architecture.

No implementing surface was found for the canonical versioned recipe registry, L0-L4 autonomy contract/matrix, durable detected-through-outcome-measured execution state machine, transactional outbox, worker leases, organization/recipe kill switch, autonomous credential revocation, unknown-external-result recovery machinery, recipe-scoped approval digest/policy binding, entitlement-granted recipe availability, or the outcome/value ledger required to separate opportunity estimates from earned revenue.

Zero static hits are treated as **evidence gaps**, not proof that no differently named capability exists. Here the distinctive CO20 vocabulary is absent not only from implementation but almost entirely from docs/planning as well. The only literal implementation hits for `policy version` and `source snapshot` are unrelated performance-policy or field-dictionary surfaces.

## Mechanical artifacts

| Artifact | SHA-256 | Result |
|---|---:|---|
| `lane-evidence/dana/probe-co20-assurance-positive.mts` | `3dea304f18100b5910ecfd9334089c6c86568feea6d5e7777e6eafb9dacf744a` | probe source |
| `lane-evidence/dana/probe-output/co20-assurance-positive.json` | `16334cb0f513bd4721858e6916d7e5648d5af51c03babe2b1af2db1602674079` | **PASS**, 5/5 positive control groups |
| `lane-evidence/dana/probe-output/co20-positive-console.txt` | `8336956c4d23f6205c79240233a94aa68e8d8030a097860019ac35778e27934c` | positive probe console |
| `lane-evidence/dana/probe-co20-assurance-static.mjs` | `aba4cf8a90ad391922c264ed1acef631f9baa084e06edceba1c6e5db77f910c4` | probe source |
| `lane-evidence/dana/probe-output/co20-assurance-static.json` | `7784bcfb1a88b1074f6f303c4878d013cf3957fcc2a602405983764ed5eab26a` | 687 implementation files + 93 docs files; expected adjacent needles all present |
| `lane-evidence/dana/probe-output/co20-static-console.txt` | `fe8da88adc714e0f926be8e55780727b750eb84f02099732a8dc40af210de756` | static probe console |
| `lane-evidence/dana/probe-output/co20-pure-vitest.txt` | `46815515f699137e6229827fc13e13b2894ad8172441d3693f4b0274b6a42198` | **4/4 files, 67/67 tests passed** |
| `lane-evidence/dana/probe-output/co20-db-vitest-attempt.txt` | `ce7233772d980b4da4cd0c07c06d084ef87e37283a25166b88ae7fc88be182dd` | 29/29 failed before assertions because local migration/runtime DB/auth environment absent; **INCONCLUSIVE** |

Reproduction commands:

```bash
npx tsx lane-evidence/dana/probe-co20-assurance-positive.mts
node lane-evidence/dana/probe-co20-assurance-static.mjs
npx vitest run tests/unit/operations-business-systems.test.ts tests/unit/document-security.test.ts tests/unit/integration-provider-contracts.test.ts tests/unit/integration-contract-runner.test.ts
npx vitest run tests/unit/evidence-approval-primitives.test.ts tests/unit/rob-validation-guards-2.test.ts
```

The DB-backed command requires valid migration/runtime database URLs and auth secrets. On this host, tests fail before product assertions with missing `MIGRATION_DATABASE_URL`, `DATABASE_URL`, and `AUTH_SECRET` environment configuration. These are environmental inconclusives, not product failures.

## Positive controls executed

### 1. External approval evidence boundary — narrow PASS

Machine-executed facts:

- Acceptance framework IDs are unique and include legal counsel, contractor-classification, Equipment Group separation, accounting, security, infrastructure, restore, integration, communications, insurance, UAT, and final management gate identifiers.
- Every acceptance item carries an evidence checklist.
- Acceptance item text does not represent professional approval as already approved/complete.
- Every item carries an explicit activation boundary beginning with `No` or `Even after`.
- With no evidence, professional approval and pilot stages are evidence-required/blocked rather than ready.
- Hypothetically marking every evidence item present makes every workflow stage ready, proving the evaluator is not hard-coded to permanent blockage.
- Missing UAT specifically blocks pilot authorization.
- Stop-work criteria include cross-organization data exposure, launch-gate bypass, and security incidents affecting credentials/documents/financial/audit evidence.

Boundary: this verifies a pure readiness/evidence model. It does not certify that counsel, CPA, security, infrastructure, or management approval has actually occurred.

### 2. Synthetic external-write boundary — narrow PASS

Machine-executed facts across all seven registered integration provider adapters (`datatruck`, `eld_provider`, `gps_provider`, `accounting_system`, `electronic_signature`, `fuel_card`, `tms_provider`):

- every adapter declares `mockOnly: true`;
- every adapter declares `productionActivated: false`;
- every adapter declares `productionWritebackEnabled: false`;
- staging and production health checks return disabled/not-configured rather than attempting connectivity;
- every provider capability requires idempotency.

This is strong evidence against accidental live external write-back at the mock adapter layer. It is not a production infrastructure attestation and does not prove no future or alternate adapter can write externally.

### 3. Payload digest and duplicate-effect primitive — narrow PASS, not recipe approval evidence

Machine-executed facts:

- canonical SHA-256 output is independent of object key order;
- a material payload mutation changes the digest;
- integration request fingerprinting uses the same canonical digest primitive;
- a keyed external-effect-shaped operation executes once;
- exact retry replays without incrementing the synthetic effect counter;
- the same key with mutated input fails closed as an idempotency-key conflict;
- the in-memory store explicitly declares itself development-only.

Boundary: this proves reusable digest/idempotency primitives. It does **not** prove CO20 approval is bound to payload digest, source snapshot, expiry, recipe version, policy version, or material-input reapproval. Static exact regex co-occurrence for such recipe/autonomy approval binding was zero.

### 4. Private document security boundary — narrow PASS

Machine-executed facts:

- ordinary synthetic PDF bytes scan clean through the local heuristic scanner;
- MZ and ELF executable prefixes are classified infected;
- active PDF content markers are classified suspicious;
- clean scan detail honestly states that production malware scanning remains unconfigured.

Corroborating pure Vitest includes legal artifact private/no-store response checks, direct authorized document-download boundary checks, redline path confinement checks, and executable/active-PDF scanner behavior.

Boundary: local heuristics are not a production malware-scanning control. Production scanning/infrastructure evidence remains external-gate evidence, not executed here.

### 5. Design-only and production-gate boundary — documented PASS

Machine-checked documentation facts:

- the hybrid operating-model contract declares itself design-only and authorizes no schema migration or production activation;
- it states that L4 automation never overrides control gates;
- it prohibits automated classification/employment decisions;
- it requires replay of the same source key never to duplicate economic effects;
- production readiness requires security approval for infrastructure/authentication/storage/monitoring/backups/malware scanning/incident response/access provisioning;
- acceptance framework source references point back to controlled-pilot/production-readiness docs.

Boundary: these are design/planning controls. They are not implemented recipe autonomy machinery and not external professional approval evidence.

## Pure Vitest corroboration

Executed: **4/4 files, 67/67 tests passed**

- `tests/unit/operations-business-systems.test.ts`
- `tests/unit/document-security.test.ts`
- `tests/unit/integration-provider-contracts.test.ts`
- `tests/unit/integration-contract-runner.test.ts`

These tests corroborate the external acceptance/evidence model, private document-security boundaries, mock provider contracts, integration retry behavior, idempotent operation behavior, duplicate replay behavior, control totals, webhook authentication, and reconciliation contracts. They do not certify the missing CO20 autonomy execution runtime.

## DB-backed approval/control attempt

Attempted: `tests/unit/evidence-approval-primitives.test.ts` and `tests/unit/rob-validation-guards-2.test.ts`.

Result: **2 files failed, 29/29 tests failed before assertions** because the local host lacks valid migration/runtime DB and auth environment configuration. This is honestly **INCONCLUSIVE**, not a product failure.

Static source review still shows real adjacent approval machinery:

- approval events carry canonical payload hashes and idempotency-key conflict behavior in `lib/evidence/approval-primitives.ts`;
- migration `0158z` enforces reviewer/approver independence and typed evidence for high-impact approvals;
- tests exist for lifecycle ordering, actor independence, correction lineage, non-circular evidence verification, and idempotent retry.

Because runtime execution was unavailable, Dana does not claim a DB PASS. Even if executed green, this machinery is a general approval/evidence substrate, not the missing recipe/autonomy execution runtime.

## Static acceptance scan

Scanned **687 implementation files** (`app`, `lib`, `db`, `tests`, `scripts`) and **93 docs files**.

Exact literal scan outcome:

- implementation literal total: **8 hits**, all attributable to generic/unrelated `policy version` occurrences in performance-policy surfaces plus one `source snapshot` occurrence in the field dictionary;
- docs literal total: **5 hits**, four unrelated/older `policy version` references and one `dual approval` planning reference;
- no implementation hit for `autonomy contract`, `recipe registry`, `versioned recipe registry`, `canonical recipe`, `L0 observe only`, `L4 execute`, `autonomy matrix`, `durable execution state machine`, `transactional outbox`, `worker lease`, `business effect id`, `organization and recipe kill switch`, `recipe kill switch`, `stop queued work`, `revoke credentials`, `unknown external result`, `manual reconciliation queue`, `approved compensation plan`, `irreversible actions are not eligible`, `dry run does not mutate`, `payload digest`, `per-action allowlist`, `entitlement grants recipe availability`, `opportunity estimate is not earned revenue`, `shared benefit ids`, `customer net total value`, or `annualized benefit`.

Co-occurrence outcome:

| CO20 surface | Implementation scan result | Interpretation |
|---|---:|---|
| recipe registry/version/risk | **0 files** | no registry surface found |
| autonomy/L0/L4/approval regex | **0 files** | no autonomy matrix surface found |
| event/envelope/dedup/payload | **4 files** | signature-webhook-specific adjacent event machinery only, not CO20 execution envelope |
| durable state machine regex | **0 files** | no detected→evaluated→approved→queued→executing→verified→reconciled→outcome-measured machine |
| transactional outbox/lease/retry/idempotency | **0 files** | idempotency exists, but no transactional outbox/worker lease architecture |
| kill-switch/queued/credential regex | **0 files** | no autonomy kill-switch or credential revocation runtime |
| unknown external result/manual reconciliation/compensation | **0 files** | no required recovery machinery |
| exact approval payload-digest/policy binding in recipe/autonomy/external-action context | **0 files** | no CO20 approval binding implementation |
| outcome/value ledger opportunity/earned/revenue/benefit | **0 files** | no value ledger surface; consistent with CO09 FAIL |
| recipe entitlement/capability | **0 files** | no entitlement-granted recipe availability |

Docs co-occurrence:

- recipe registry/version/risk: **1 file**, the design-only hybrid contract that mentions recipe policy controls/open vocabulary but does not define or implement the canonical registry;
- autonomy L0/L4 regex: **0 files**;
- execution outbox/worker lease plan: **0 files**;
- outcome/value ledger plan: **0 files**.

All expected adjacent-surface needles were present; `missingExpectedSurfaceNeedleCount` is zero. This confirms the scan exercised the correct repo state while still finding the distinctive CO20 machinery absent.

## Requirement-level verdicts

### Autonomy contract and autonomy levels

**Verdict: FAIL — implementing surface absent.**

No canonical autonomy contract, recipe class matrix, L0-L4 runtime semantics, default-off autonomy configuration, per-action allowlist, recipe entitlement gate, or autonomy-level enforcement surface was found. The hybrid design contract states L4 never overrides control gates, but it is explicitly design-only and does not implement or even fully specify the CO20 autonomy matrix.

### Canonical recipe registry

**Verdict: FAIL — implementing surface absent.**

No versioned recipe registry binding recipe identity/version to capability, input schema, risk classification, required approval, rollback/compensation, autonomy ceiling, or entitlement was found.

### Event envelope and deduplication

**Verdict: FAIL as CO20 execution control; adjacent signature/integration primitives only.**

Signature-webhook event machinery and generic integration idempotency exist, but no canonical cross-domain event envelope carrying recipe execution lineage through detection/evaluation/approval/execution/verification/reconciliation/outcome measurement was found.

### Durable execution state machine

**Verdict: FAIL — implementing surface absent.**

No durable state machine implementing the required lifecycle was found. General workflow and approval machinery does not carry autonomous execution state, worker lease ownership, effect IDs, compensation state, or outcome measurement.

### Idempotency keys, transactional outbox, worker leases, and effect identity

**Verdict: PARTIAL adjacent primitive / FAIL canon.**

Canonical request fingerprinting and exact-replay/conflict behavior passed narrowly. However, there is no transactional outbox, worker lease protocol, business effect ID registry, or durable cross-instance exactly-once external-effect machinery. The in-memory idempotency store is explicitly development-only.

### Kill switch and credential revocation

**Verdict: FAIL — implementing surface absent.**

No organization/recipe kill switch capable of stopping queued work, preventing new starts, and revoking credentials was found. Pilot stop-work criteria exist as operational documentation and readiness logic, but they are not the machine-enforced autonomy kill switch.

### Unknown external results, manual reconciliation, and compensation plans

**Verdict: FAIL — implementing surface absent.**

Integration retry/idempotency and reconciliation primitives exist, but no unknown-external-result state, mandatory manual-reconciliation queue, approved compensation plan model, or irreversible-action eligibility block was found.

### Approval binding, expiry, and segregation of duties

**Verdict: adjacent approval substrate statically present / DB runtime INCONCLUSIVE / CO20 exact FAIL.**

General approval primitives statically encode hash-bearing approval events, actor independence, high-impact typed evidence, and idempotent conflict behavior. DB-backed execution could not run locally. Even if green, Dana found no recipe/autonomy approval object binding payload digest, source snapshot, recipe version, policy version, expiry, or material-change reapproval. Exact CO20 approval-binding verdict is therefore FAIL.

### Dry run and irreversible actions

**Verdict: FAIL — evidence absent.**

No recipe dry-run execution mode with a no-mutation proof and no irreversible-action ineligibility control was found.

### Outcome/value contract

**Verdict: FAIL — implementing surface absent.**

No outcome/value ledger, shared benefit IDs, customer net total value rollup, or enforced distinction among modeled/opportunity/observed/attributable/realized/earned value was found. This independently corroborates the CO09 outcome-ledger FAIL.

### Legal, security, infrastructure, and management external gates

**Verdict: gate model PASS in narrow pure scope; execution evidence FAIL/ABSENT.**

The acceptance framework is evidence-bound and does not self-certify professional approval. Mock adapters are production-disabled. Document security primitives passed pure tests. Nevertheless, no executed counsel/CPA/security/infrastructure approval artifact or exact-release external assurance matrix was found or executed here. Production assurance remains externally gated and unproven.

## Overall CO20 verdict matrix

| Control objective element | Verdict |
|---|---|
| External acceptance framework evidence boundary | **PASS — narrow pure scope** |
| Mock-only/no-production-write integration boundary | **PASS — narrow adapter scope** |
| Canonical digest primitive | **PASS — primitive only** |
| Idempotent exact-replay/conflict primitive | **PASS — pure synthetic development-only scope** |
| Local document malware heuristics/private artifact controls | **PASS — narrow pure/local scope** |
| Design-only hybrid/L4 gate documentation boundary | **Documented PASS — not implementation** |
| L0-L4 autonomy contract/matrix | **FAIL — evidence absent** |
| Canonical versioned recipe registry | **FAIL — evidence absent** |
| Entitlement-granted recipe availability | **FAIL — evidence absent** |
| Canonical execution event envelope | **FAIL — evidence absent** |
| Durable execution state machine | **FAIL — evidence absent** |
| Transactional outbox and worker leases | **FAIL — evidence absent** |
| Organization/recipe kill switch | **FAIL — evidence absent** |
| Autonomous credential revocation | **FAIL — evidence absent** |
| Unknown-external-result recovery/manual reconciliation/compensation | **FAIL — evidence absent** |
| Recipe approval digest/source/policy/expiry binding | **FAIL — exact evidence absent** |
| Segregated high-impact approval substrate | **Static adjacent present; DB runtime INCONCLUSIVE** |
| Dry-run no-mutation proof / irreversible-action exclusion | **FAIL — evidence absent** |
| Outcome/value ledger and value-state separation | **FAIL — evidence absent** |
| External legal/security/CPA/infrastructure execution evidence | **FAIL/ABSENT — acceptance evidence not found locally** |
| Production assurance exact-release execution | **FAIL — acceptance evidence absent / environment inconclusive** |

## Dana conclusion

CO20 is **not canon-satisfied at this SHA**. The repo contains useful defensive substrate — evidence-bound external gates, mock-only provider posture, canonical digests, idempotent integration primitives, approval/evidence schema machinery, and local document security controls — but not the distinctive autonomous execution safety architecture CO20 requires. Dana does not claim recipe autonomy readiness, durable execution correctness, kill-switch enforceability, credential revocation, unknown-result recovery, value-ledger compliance, or external legal/security/production assurance from this evidence.
