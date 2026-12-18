# CO12 Managed Owner-Operator Services & Settlement — Deep Verification

Lane: DANA  
Date: 2026-12-18  
Branch/HEAD at execution: `devin/phase11-ancillary-election-consent` / `609a1c3d0ea80634ba93cdb2518f138becdb956d`  
Canon refreshed before execution: `emitter-recursion-termination-ruling-2026-12-18.md`; `binding-run1-findings-adjudication-2026-12-18.md`; `pin-ratification-and-authority-designation-2026-12-18.md`  
Freeze posture: no product-surface edits; lane evidence only.

## Bottom line

**CO12 overall verdict: FAIL — canonical managed owner-operator implementation and acceptance evidence absent.**

Dana found **substantial adjacent LP/ancillary-service machinery**: exact settlement arithmetic, 100% accessorial pass-through, protected-floor/no-load behavior, dispute freeze controls, duplicate-source guards, effective-dated ancillary terms hashes, itemized contractor-facing service/rental/maintenance disclosures, entity-separated service economics, exact reversal/refund/correction schema controls, and controlled draft legal templates for ancillary services, trailer rental, rate visibility, and total-cost disclosure. Those controls are real and several passed narrow pure probes.

They are **not the CO12 managed owner-operator product surface**. There is no configurable managed-OO compensation model, no 85-90% OO pay / 10-15% carrier-retention implementation, no canonical managed-OO rate-base model, no managed-OO settlement acceptance matrix, no M3-01 through M3-05 fixture implementation, and no separate managed-OO trailer-rental/shop contract package. The only managed-OO material in the repository is explicitly design-only hybrid-domain planning; the implementation plan states that it authorizes no implementation and even future completion would be analytical/design readiness only.

Zero static hits are treated as evidence gaps, not proof that no differently named capability exists. Here the canonical managed-OO vocabulary is absent from implementation and the controlled hybrid docs themselves confirm the implementation has not begun.

## Source/fixture availability limitation

CO12 directs verification against v3 architecture and M3 fixtures. In the visible repo and host-local `v5-docs` tree available to this lane, Dana found **no M3-01 through M3-05 fixture corpus** and no v3 architecture file. Repo scanning also produced zero M3 fixture hits. Therefore Dana cannot independently derive exact M3 expected values. This limitation does not rescue the implementation verdict: there is no implementing managed-OO surface to test even if the fixture corpus were later supplied.

## Mechanical artifacts

| Artifact | SHA-256 | Result |
|---|---:|---|
| `lane-evidence/dana/probe-co12-managed-operator-positive.mts` | `18b7b232526b0fe116cdb7fb74647732bd1b1885abcb79198ddc13bdf722cec8` | positive probe source |
| `lane-evidence/dana/probe-output/co12-managed-operator-positive.json` | `e63e1a9c0c0f712f42d6eeebc656353e63eaa28441377aae1f901b66e5b2201c` | **PASS**, 7/7 control groups, 71 checks |
| `lane-evidence/dana/probe-co12-managed-operator-static.mjs` | `50ddb08daf9d20e939bd885bcfd926f70488c128358476dcd8dc5f2833cc6943` | static probe source |
| `lane-evidence/dana/probe-output/co12-managed-operator-static.json` | `c113087c29da771f9939f6d31fcc22654f206abb035d889514fda5450243ab6e` | 805 implementation/legal-text files + 93 docs files; expected adjacent needles all present |
| `lane-evidence/dana/probe-output/co12-pure-vitest.txt` | `4fe5de8ca1956be3d6b2f6b26769bafa9c675f1de6b73e50243c1220096df542` | **6/6 files, 52/52 tests passed** |
| `lane-evidence/dana/probe-output/co12-legal-contract-targeted-vitest.txt` | `f6464067bfc8dcbd2f47590f52593e5141e0c4bf75a8828577eefc39fc8a5fdf` | targeted legal contract tests: **2 passed, 41 skipped** |
| `lane-evidence/dana/probe-output/co12-db-vitest-attempt.txt` | `993496a0bc5be5373aa9664dbdb66efc03f40c4a299ada5237d8b9096ec2b048` | 6 passed / 21 failed before assertions due missing local DB/auth environment; **INCONCLUSIVE** |

Reproduction commands:

```bash
npx tsx lane-evidence/dana/probe-co12-managed-operator-positive.mts
node lane-evidence/dana/probe-co12-managed-operator-static.mjs
npx vitest run tests/unit/financial-engine.test.ts tests/unit/ancillary-terms.test.ts tests/unit/ancillary-catalog-scenario.test.ts tests/unit/settlement-proration.test.ts tests/unit/settlement-protected-floor-waterfall.test.ts tests/unit/financial-assurance-golden.test.ts
npx vitest run tests/unit/legal-parity.test.ts -t 'COORD-ART creates artifact-creation rows|classifies operative agreements'
npx vitest run tests/unit/ancillary-accounting-lifecycle.test.ts tests/unit/ancillary-database-controls.test.ts tests/unit/ancillary-settlement-cycle.test.ts tests/unit/settlement-escrow.test.ts
```

The final DB-backed command requires valid database URLs and auth secrets. On this host, the 21 failures are `DATABASE_URL`/`AUTH_SECRET` environment failures before product assertions. They are environmental inconclusives, not product failures.

## Positive controls executed

### 1. Legacy program boundary and managed-OO absence — PASS as a boundary control

Machine-executed facts:

- `PROGRAMS` contains exactly the four legacy LP keys: contractor-owned, standard rental, newer rental, all-inclusive.
- No program key is a managed-owner-operator key.
- configured contractor percentages are only 77% or 70%;
- no configured program is in the 85-90% managed-OO pay range;
- the hybrid domain contract says managed-OO commercial terms are configurable proposals only and must not hard-code unapproved rates as approved canon;
- the implementation plan says it authorizes no implementation by itself, is a queued design sequence, and does not activate production behavior;
- the future financial-truth implementation slice, not current code, is where managed-OO modeled economics are planned.

This is strong evidence that the current implementation does not silently substitute managed-OO economics for the preserved LP model. It is equally strong evidence that the CO12 managed-OO implementation is absent.

### 2. Settlement compensation, accessorial, dispute, and no-load primitives — adjacent PASS, narrow pure scope

Machine-executed facts using `calculateSettlement`:

- exact integer-cent linehaul compensation reconciles;
- accessorial compensation passes through at 100%;
- undocumented manual deduction input fails closed;
- disputed chargeback-like deductions fail closed/frozen;
- manual chargeback-like debits require explicit protection classification;
- in a no-accepted-revenue-producing-work week, the protected floor and prior-deferral recoupment do not apply;
- duplicate prior-deferral identities are rejected;
- settlement arithmetic self-reconciles to compensation minus deductions plus credits.

Boundary: these are LP/general settlement primitives, not managed-OO acceptance tests.

### 3. Correction and deduction-control primitives — adjacent PASS, narrow pure scope

Machine-executed facts:

- protected floor is exactly 10% in the positive synthetic case;
- partial trailer-rental deferral amounts reconcile exactly;
- generated deferrals carry machine-readable identity and source lineage;
- reserve contributions are skipped rather than converted into deferral debt in a low-cash week;
- tractor pass-through fails closed when exact payment cannot preserve the protected floor;
- every waterfall proof row conserves original amount as collected + deferred + skipped.

Boundary: this is not the CO12 correction acceptance fixture and does not prove DB-level reversal behavior at runtime.

### 4. Ancillary service cost visibility and entity controls — adjacent PASS, narrow pure scope

Machine-executed facts:

- a synthetic service with 12 annual events at 3,000 cents and 1,000 cents direct cost produces exact monthly/annual billable and net amounts;
- pending legal approval separates unapproved opportunity from approved earnings and excludes it from the modeled portfolio;
- `calculateProgram` exposes a contractor-facing modeled ancillary-service cost field and reduces modeled owner net exactly by that cost;
- portfolio net contribution separates Truck Provider and Equipment Group entity buckets;
- a legacy-catalog service is not double-counted;
- pass-through-only economics produce pass-through amounts with zero commercial profit;
- incompatible pricing inputs are rejected;
- contractor charge below government/premium pass-through is rejected.

Boundary: this is ancillary-service economics, not managed-OO compensation or retention. It does show a useful substrate for itemized service cost visibility.

### 5. Effective-dated disclosure hash controls — adjacent PASS, narrow pure scope

Machine-executed facts:

- disclosure hash is stable across object key order;
- hash equals canonical SHA-256 of the exact terms payload;
- a one-cent material price mutation changes the hash;
- hash format is SHA-256 hex;
- effective date, cancellation terms, and version identity are included in the canonical payload.

Boundary: this verifies ancillary optional-service disclosure integrity, not managed-OO dated-policy acceptance evidence.

### 6. Shop/service/correction schema boundary — adjacent static PASS, DB runtime not executed

Machine-checked migration facts:

- maintenance service orders have generated gross margin;
- services covered by agreement cannot carry a separate selling price;
- maintenance and ancillary source references are deduplicated;
- organization-scoped invoices are deduplicated;
- one-active-service and one-active-inclusion constraints exist;
- service activation requires required legal evidence plus management approval;
- closed elections still permit post-invoice correction lifecycle while blocking new authorization;
- refund status requires immutable correction evidence covering the amount;
- reversal status requires exact immutable reversal evidence;
- settlement reopening reversal journals must exactly inverse original journal lines;
- service invalidation creates explicit financial holds.

Boundary: these are schema-text controls. The corresponding DB-backed tests could not execute locally, so runtime enforcement remains inconclusive.

### 7. Adjacent contract-template boundary — documented/static PASS, non-executable drafts only

Machine-checked legal-package facts:

- the ancillary service schedule is a controlled draft, not executable, and creates no binding obligation until independent approvals and lawful execution;
- it requires affirmative signed election before charges;
- services already included cannot be charged again;
- contractor use of qualified repair/inspection vendors is preserved;
- equipment rental requires inventory, charges, deposit, damage itemization, and final accounting;
- regulated compensation requires insurer/licensing/counsel/accounting/management approvals;
- cancellation, correction, reversal, refund, and dispute lifecycle language exists;
- activation is restricted until professional approvals are complete;
- a separate trailer rental/interchange addendum exists as an operative-agreement template but remains non-executable pending approval;
- driver-facing cost disclosure itemizes weekly fixed costs and labels scenarios illustrative rather than promises;
- compensation templates pass documented accessorials through at 100%, require separately itemized accessorial visibility before acceptance, tie the protected floor to positive revenue-producing work, and provide mileage-dispute correction;
- the operating agreement template contains no-forced-dispatch / decline-without-deduction language and requires separately elected priced services.

Boundary: these are LP-oriented controlled draft legal artifacts. They do not satisfy the separate managed-OO contract requirement, and none is approved execution evidence.

## Pure Vitest corroboration

Executed pure/general tests: **6/6 files, 52/52 tests passed**

- `tests/unit/financial-engine.test.ts`
- `tests/unit/ancillary-terms.test.ts`
- `tests/unit/ancillary-catalog-scenario.test.ts`
- `tests/unit/settlement-proration.test.ts`
- `tests/unit/settlement-protected-floor-waterfall.test.ts`
- `tests/unit/financial-assurance-golden.test.ts`

These corroborate legacy LP economics, ancillary catalog transformation, exact disclosure hashes, settlement proration, protected-floor waterfall behavior, and independently derived golden financial vectors.

Targeted legal-contract tests: **2 passed, 41 skipped** in `tests/unit/legal-parity.test.ts` for artifact creation/classification coverage. These corroborate that trailer, maintenance, artifact, and legal-document classification surfaces exist as controlled templates. They do not certify execution approval or managed-OO-specific contracts.

## DB-backed attempt

Attempted DB-backed files:

- `tests/unit/ancillary-accounting-lifecycle.test.ts`
- `tests/unit/ancillary-database-controls.test.ts`
- `tests/unit/ancillary-settlement-cycle.test.ts`
- `tests/unit/settlement-escrow.test.ts`

Result: **6 passed / 21 failed before assertions** because local `DATABASE_URL` and `AUTH_SECRET` are absent. All 21 failures reviewed in the output are environment initialization failures before product assertions. Verdict: **INCONCLUSIVE locally**, not a product failure.

The unexecuted DB tests are directly relevant to duplicate active elections, exact consent evidence, activation legal evidence, charge authorization, post-invoice corrections, refund/reversal exactness, settlement linkage, duplicate deduction source references, contractor visibility restrictions, overlapping rentals, and tax-filing dedupe. Because they could not execute here, Dana does not claim DB PASS.

## Static acceptance scan

Scanned **805 implementation/legal-text files** (`app`, `lib`, `db`, `tests`, `scripts`, plus textual `legal-package` assets) and **93 docs files**.

### Canonical CO12 literal hits

Implementation/legal literal total: **11 hits**, but none is a managed-OO implementation:

- `10-15`: one unrelated date string in a recipient-resolution test;
- `separate trailer rental`: seven LP legal-package/redline hits describing the existing 77/70 LP trailer program, not a managed-OO contract;
- `duplicate deduction` / `duplicate deductions`: generic settlement/legal-assessment controls, not managed-OO acceptance evidence.

Docs literal total: **6 hits**, all design/planning or unrelated:

- `managed owner-operator` and `managed_owner_operator`: design-only hybrid contract/plan;
- `carrier retention`: design-only validation requirement;
- `10–15`: unrelated settlement-operations throughput planning range;
- `duplicate deduction`: generic production-infrastructure risk wording.

### Canonical regex co-occurrence

| CO12 surface | Implementation/legal scan result |
|---|---:|
| managed-OO compensation/retention model | **0 files** |
| managed-OO rate-base model | **0 files** |
| managed-OO settlement acceptance surface | **0 files** |
| M3-01 through M3-05 fixture matrix | **0 files** |
| managed-OO optional-refusal surface | **0 files** |
| managed-OO duplicate-deduction surface | **0 files** |
| managed-OO separate trailer/shop contract package | **0 files** |

### Adjacent implementation co-occurrence

| Adjacent control surface | Implementation/legal scan result |
|---|---:|
| ancillary election/charge/source-reference control | **19 files** |
| maintenance/shop economics constraints | **3 files** |
| exact correction/reversal/immutability controls | **19 files** |
| accessorial pass-through settlement surface | **2 files** |

`missingExpectedSurfaceNeedleCount` is zero. The scanner found every expected adjacent surface while still finding no canonical managed-OO implementation surface. This reduces the likelihood that the negative result is merely scanner blindness.

## Requirement-level verdicts

### Configurable managed-OO pay and retention

**Verdict: FAIL — implementing surface absent.**

The implemented LP programs are fixed legacy 77%/70% program families. No configurable managed-OO compensation object, carrier-retention object, rate-base object, versioned approved terms table, or settlement integration exists. Hybrid docs explicitly frame such terms as proposals requiring approval.

### Rate bases and dated compensation/service policies

**Verdict: FAIL for managed-OO canon; adjacent effective-dated service terms PASS narrowly.**

Ancillary service price versions are effective-dated and hash-bound. LP compensation templates define LP linehaul/accessorial treatment. Neither is a managed-OO canonical rate-base model covering the required compensation inputs, service costs, pass-throughs, residual calculation, or missing-cost incompleteness.

### Itemized services and included-versus-optional status

**Verdict: adjacent PASS in narrow pure/static scope; CO12 managed-OO verdict FAIL.**

The ancillary catalog/election/charge machinery is substantial: itemized service records, effective-dated price versions, affirmative consent hashes, pass-through decomposition, entity allocation, included-service no-double-charge controls, and contractor-facing portal rows exist. Runtime DB behavior is inconclusive locally. More importantly, this machinery is not bound to a managed-OO compensation/settlement arrangement.

### Separate trailer rental and shop contracts

**Verdict: PARTIAL adjacent LP evidence / FAIL canonical managed-OO requirement.**

A separate trailer-interchange/rental addendum exists as a controlled LP operative template, but it is non-executable pending approvals. Ancillary maintenance/service terms exist in a controlled schedule. GFS service documentation is explicitly internal-policy/checklist class with no signatory execution surface and a documented coverage gap. No separate managed-OO trailer-rental contract or shop contract package exists.

### Owner cost visibility

**Verdict: adjacent PASS in narrow static/pure scope; CO12 managed-OO verdict FAIL.**

The driver-facing total-cost template itemizes fixed weekly costs and illustrative scenarios. The portal surface statically exposes optional-service prices, pass-through components, ancillary invoices, rentals, maintenance invoices, settlement deductions, reserves, and weekly earnings/cash methodology. Pure finance output exposes modeled ancillary service cost. Browser/runtime rendering was not executed. None of this is a managed-OO owner cost statement or M3 acceptance surface.

### Optional refusal / no forced purchase

**Verdict: adjacent documented and schema-control PASS; CO12 fixture verdict FAIL.**

LP legal templates contain no-forced-dispatch and separately-elected-product language. Ancillary elections require affirmative exact-terms consent. No managed-OO optional-refusal fixture or acceptance test exists.

### Duplicate deductions

**Verdict: adjacent static PASS / DB runtime INCONCLUSIVE / CO12 fixture verdict FAIL.**

Settlement and ancillary schemas contain source-reference/invoice uniqueness controls, and a DB test exists for duplicate deduction rejection. The DB test could not execute locally. No managed-OO duplicate-deduction acceptance evidence exists.

### Accessorials and disputes

**Verdict: adjacent PASS in narrow pure scope; CO12 fixture verdict FAIL.**

Pure settlement execution proves 100% accessorial pass-through and dispute freeze behavior; legal templates require itemized accessorial visibility and correction/dispute handling. No managed-OO accessorial/dispute acceptance matrix exists.

### No-load week

**Verdict: adjacent PASS in narrow pure scope; CO12 fixture verdict FAIL.**

Pure settlement execution proves protected-floor/recoupment behavior does not apply when no revenue-producing work was accepted/completed. The legal template likewise frames the floor around positive revenue-producing work. No M3/no-load managed-OO acceptance fixture exists.

### Corrections, refunds, and reversals

**Verdict: adjacent static PASS / DB runtime INCONCLUSIVE / CO12 fixture verdict FAIL.**

Schema text requires immutable correction evidence, exact reversal evidence, and exact inverse journal lines. Post-invoice correction lifecycle is deliberately preserved even for closed elections. Runtime enforcement is inconclusive locally. No managed-OO correction acceptance evidence exists.

### No new commercial terms and no actual payments

**Verdict: PASS — narrow boundary evidence only.**

The relevant legal templates are controlled non-executable drafts. Hybrid design docs prohibit activation/money movement. `docs/SETTLEMENT_ESCROW.md` states no real banking, ACH, escrow custody, or production money movement exists, and lifecycle docs state real payment rails remain disabled. Dana found no actual payment-rail implementation. This is not a production attestation, but it supports the CO12 no-payment boundary.

### Counsel and CPA approval before activation

**Verdict: activation-blocking boundary PASS in narrow static scope; approval evidence ABSENT.**

No managed-OO surface is active. Ancillary service activation statically requires required legal evidence plus management approval; the ancillary terms template also requires accounting and other professional approvals before fee/compensation activation. No executed counsel or CPA approval artifact for managed-OO activation exists. Since there is no managed-OO activation, the blockade posture is correct, but approval itself is absent.

### Migration/rollback and implementation acceptance evidence

**Verdict: FAIL — no CO12 migration or rollback evidence exists because no CO12 implementation exists.**

There are many additive ancillary migrations, but no migration implementing managed-OO compensation/rate-base/settlement arrangements and no rollback/migration evidence specific to CO12. The future hybrid implementation plan explicitly has not begun.

## Overall CO12 verdict matrix

| Control objective element | Verdict |
|---|---|
| Preserve legacy LP 77/70 program boundary | **PASS — narrow pure boundary** |
| Configurable managed-OO 85-90% pay / 10-15% retention | **FAIL — implementation absent** |
| Managed-OO canonical rate bases | **FAIL — implementation absent** |
| Managed-OO versioned approved terms and dated policies | **FAIL — implementation absent** |
| Itemized ancillary services / included-vs-optional substrate | **Adjacent PASS — narrow pure/static scope; DB runtime inconclusive** |
| Effective-dated ancillary disclosure hash/versioning | **Adjacent PASS — narrow pure scope** |
| Separate managed-OO trailer rental contract | **FAIL — absent** |
| Separate managed-OO shop contract | **FAIL — absent** |
| LP trailer rental and ancillary service templates | **Documented adjacent PASS — controlled non-executable drafts** |
| Owner cost visibility | **Adjacent PASS — narrow static/pure scope; not managed-OO** |
| M3-01 through M3-05 fixture verification | **FAIL — fixtures and implementation absent** |
| Optional refusal under managed-OO terms | **FAIL — fixture/implementation absent; adjacent LP/ancillary controls present** |
| Duplicate deduction control | **Adjacent static PASS; DB runtime INCONCLUSIVE; managed-OO fixture absent** |
| Accessorial pass-through/dispute control | **Adjacent PASS — narrow pure scope; managed-OO fixture absent** |
| No-load week behavior | **Adjacent PASS — narrow pure scope; managed-OO fixture absent** |
| Correction/refund/reversal lifecycle | **Adjacent static PASS; DB runtime INCONCLUSIVE; managed-OO fixture absent** |
| No new commercial terms / no actual payments | **PASS — narrow non-activation boundary evidence** |
| Counsel/CPA approval before activation | **Boundary blocking present; approval evidence ABSENT; no activation found** |
| Migration/rollback evidence for CO12 | **FAIL — no CO12 migration/rollback exists** |

## Implementation / verification / activation status

- **Implementation status:** managed owner-operator services and settlement implementation **not present**.
- **Verification status:** adjacent LP/ancillary/settlement primitives partially verified in narrow pure scope; DB runtime behavior **inconclusive locally**; exact CO12/M3 verification **not possible because implementation and fixture corpus are absent**.
- **Activation status:** no managed-OO activation found; relevant legal templates and hybrid plans are non-executable/pending approval; no real payment rails or production money movement found.

## Recommended next verification targets

1. Obtain or identify the controlling v3 architecture and M3 fixture corpus before any future CO12 implementation review.
2. If G1 hybrid implementation begins, verify first whether schema/types for operating arrangements, worker engagements, versioned managed-OO terms, dimension snapshots, and financial-truth interfaces land exactly as planned.
3. Require positive managed-OO fixture proofs for pay/retention, rate bases, included versus optional services, duplicate deductions, accessorial/dispute/no-load/correction scenarios, and owner cost visibility before any activation claim.
4. Re-run the DB-backed ancillary/settlement controls in a valid scratch estate before relying on the adjacent machinery as runtime-proven.
