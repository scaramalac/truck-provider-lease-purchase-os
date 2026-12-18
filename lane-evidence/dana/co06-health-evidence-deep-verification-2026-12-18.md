# CO06 Deep Verification — Business Control, Health Index & Evidence UX

Lane: **Dana**  
Verified branch HEAD at probe time: `400bfb2a157ba8d2c0b5a7b5055c241a070762f9`  
Date: 2026-12-18  
Scope: targeted prior-phase CO06 scope for phases 8, 9, 10, 13 and 15. Later-phase planning dependencies were not implemented or certified. The confidential CO source document was read locally and is **not** reproduced verbatim here.

## Binding constraints and honesty boundary

- No product files were modified. All artifacts in this tranche are confined to `lane-evidence/dana/`.
- Static zero-hit results are evidence gaps, not proof that no differently named implementation exists.
- Static UI/source inspection is not browser evidence.
- This host has no usable local `DATABASE_URL`/`AUTH_SECRET` test estate. DB-backed tests were attempted and failed at environment initialization before product assertions. Those results are **environmental inconclusives**, not product failures.
- No live tenant, two-tenant browser flow, restore drill, AI workload, analytics queue, production integration, or real external communication was exercised.

## Executed mechanical evidence

| Evidence | Command / artifact | Result | SHA-256 |
|---|---|---:|---|
| Pure positive probe | `./node_modules/.bin/tsx lane-evidence/dana/probe-co06-health-evidence-positive.mts` | **PASS**, all 5 positive-control groups passed | probe `ed34e2145b3a08879aa1ef0fad9c6539ede615ddd56f6c673130c0461991e02f`; output `46865814a0e08fe840892b04e3d9edc0fca8e23c8b35848bb548b2df45836e68` |
| Positive probe stdout | `lane-evidence/dana/probe-output/co06-health-evidence-positive-run.txt` | wrote JSON with `pass:true` | `e62d5ed37cc3bc4abbfc924cc6ecc3b0355f0981da5f8b29f05db31e2ecee73d` |
| Performance pure Vitest | `./node_modules/.bin/vitest run tests/unit/performance-scoring.test.ts tests/unit/performance-analytics.test.ts --pool=forks --maxWorkers=1` | **PASS**, 2/2 files, **20/20 tests** | log `d6b323db91ea28beb0ccb5fbc4397318608f419e60c3ae8b0bf85d784d30b9e6` |
| DB-backed KPI attempt | `./node_modules/.bin/vitest run tests/unit/kpi-governance.test.ts tests/unit/kpi-operating-calculations.test.ts --pool=forks --maxWorkers=1` | 8/8 failed before assertions because `DATABASE_URL` and `AUTH_SECRET` were undefined; **INCONCLUSIVE locally** | log `8d7ff7356f67921d1b66c8904c12294f67cf968e07643497793a33c6d8467286` |
| Static scan | `node lane-evidence/dana/probe-co06-health-evidence-static.mjs` | scanned 680 product files + 93 docs files; expected adjacent-surface needle misses **0** | probe `ec2404fb616dbf43dafbf4cafa70f38a701ce4ffb5149c22970a3dbd8cc8503b`; output `9441cd432104152d2e40e363b3a58a31e17927c97b90c4f1c8a0c7989cd73f73` |

Artifacts:

- `lane-evidence/dana/probe-output/co06-health-evidence-positive.json`
- `lane-evidence/dana/probe-output/co06-performance-vitest-run.txt`
- `lane-evidence/dana/probe-output/co06-kpi-db-vitest-attempt.txt`
- `lane-evidence/dana/probe-output/co06-health-evidence-static.json`

## Positive controls actually executed

The pure positive probe executed current implementation primitives in `lib/performance/scoring.ts`, `lib/performance/engine.ts`, and `lib/performance/analytics.ts`. These are strong adjacent controls, but they are narrower than the full CO06 acceptance matrix.

### PASS — deterministic score policy and composite regressions

Executed and passed:

- default performance policy validates;
- seven performance-category weights sum to 100;
- 22 metric definitions exist;
- exact regression score 95.05 / grade A+ / elite classification;
- exact safety-ceiling regression 77.75 raw capped to 59 with safety-review status;
- explanations disclose prohibited sole-basis use and the rule that missing data is never treated as zero.

Scope: synthetic pure performance-score implementation only. This is **not** the CO06 eight-part business-health index.

### PASS — missing-data coverage and safety precedence

Executed and passed:

- reduced coverage did not mask an active safety ceiling;
- low coverage without a ceiling became `insufficient_data`, not zero and not clean performance;
- provisional coverage disclosed lower/upper bounds around the score.

### PASS — exposure normalization and evidence withholding

Executed and passed:

- roadside-violation exposure calculation produced exact observed value, metric score and earned points;
- doubling numerator and denominator preserved the same exposure-normalized score;
- missing, disputed, under-investigation and insufficient-input states withheld scores and points;
- withheld inputs were not converted into zero or perfect performance.

### PASS — protected fairness and non-attribution primitives

Executed and passed:

- protected rest/home time excluded as protected;
- weather/customer delay excluded as non-attributable;
- unsafe-load refusal protected;
- ordinary unaccepted offers not automatically applicable;
- unresolved equipment allegations excluded;
- material telematics outage became missing-source-data rather than clean evidence;
- clean inspections did not clear an active critical/major safety gate.

### PASS — deterministic evidence hash and scenario boundary

Executed and passed:

- stable calculation hashes were independent of object key order;
- performance-benefit scenario arithmetic exactly matched the implementation formula;
- the returned scenario object did not use fields claiming actual/realized profit.

This supports honest separation between forecast sensitivity and actual outcome evidence. It does not create the missing actual executive outcome/CO06 KPI implementation.

## Static-scan interpretation

The scanner intentionally included broad terms. Raw hit totals therefore overstate canon relevance. The important result is the requirement-specific exact/co-occurrence scan:

| CO06 requirement-specific evidence | Product scan result | Interpretation |
|---|---:|---|
| business-health index object/name | 0 exact hits | no implementing surface found |
| exact 71.95 health-index example | 0 exact hits | canonical acceptance evidence absent |
| canonical ordered weight tuple 25/15/20/10/10/10/5/5 | 0 regex hits | no implementing surface found |
| internal/intercompany repair-transfer fixture | 0 regex hits | acceptance evidence absent |
| intercompany elimination implementation/co-occurrence | 0 co-occurring files | no implementing surface found |
| recognized-versus-cash bridge | 0 regex hits | no implementing surface found |
| source/data lag stale display | 0 exact hits | acceptance evidence absent |
| evidence drawer as a named/unified surface | 0 exact hits | no unified implementing surface found |
| export/UI/API exact-equality proof | 0 reliable requirement-specific hits; broad regex hits were incidental vocabulary | acceptance evidence absent |
| analytics freshness/queue/reprocessing/provenance/quota co-occurrence | 0 co-occurring product files | no implementing surface found |
| tabletop execution evidence covering the required scenario set | 0 co-occurring product files and 0 docs co-occurrence | execution evidence absent |
| ransomware | 0 product hits; 2 docs hits | incident-planning prose only, not execution evidence |

Incidental nonzero hits require care:

- `duplicate payment` appeared in ownership-payment idempotency UI/test contexts. That is useful adjacent financial-control evidence, but it is **not** the CO06 tabletop evidence matrix.
- `adverse action` appeared in performance-safety boundary language and docs. That supports the no-automated-adverse-action boundary, but it is **not** tabletop execution evidence.
- broad export/UI/API equality regex hits were incidental uses of those words, not proof of exact equality.
- broad executive/revenue/cash/reconciliation co-occurrences in UAT, release-audit and seed files were not an implemented executive recognized-versus-cash KPI bridge.

## Adjacent implementation surfaces found

These are real surfaces and should not be erased from the record:

1. `lib/kpi.ts` computes operating KPIs with `dataQualityStatus`, `sourceSummary` and insufficient-data states.
2. `app/(authenticated)/operating-kpis/page.tsx` visibly separates synthetic measurement from actual results, displays methodology/source drill-down, and presents missing data as insufficient rather than zero.
3. `tests/unit/kpi-governance.test.ts` and `tests/unit/kpi-operating-calculations.test.ts` contain DB-backed tests for missing-data, governance evidence and KPI calculations. They could not run locally for environmental reasons.
4. `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx` exposes calculation hash, numerator/denominator exposure, confidence states, data-quality limitations, safety ceilings, immutable history, coaching evidence and dispute review.
5. `app/(authenticated)/performance/analytics/page.tsx` discloses unavailable actual financial datasets and labels configurable benefit output as a forecast model rather than realized profit.
6. `lib/performance/reports.ts` plus CSV/XLSX/PDF routes share `getPerformanceProfitabilityRows` for performance exports and record export evidence hashes. However, the PDF explicitly omits rows beyond the first 24, so this is not complete export parity.
7. `tests/e2e/accessibility-management.spec.ts`, `tests/e2e/mobile-accessibility.spec.ts` and `tests/e2e/responsive-matrix.spec.ts` contain substantial axe, responsive-width, horizontal-overflow, mobile-table and skip-link coverage. They were not executed in this environment.
8. `app/(authenticated)/performance/page.tsx` and `app/(authenticated)/performance/design-system/page.tsx` explicitly state that meaning is not encoded by color alone.
9. `lib/finance/engine.ts` provides synthetic profitability/working-capital/scenario calculations and explicit entity-allocation caution. Its `consolidatedModeledRevenue` is modeled scenario arithmetic, not independently reconciled actual consolidated revenue and not an intercompany-elimination control.
10. `db/migrations/0053_ancillary_revenue_optional_services.sql` and ancillary docs include intercompany clearing accounts. These are adjacent ledger accounts, not the required executive intercompany-elimination acceptance fixture.

## Phase verdicts

### Phase 08 — management baseline and independently reconciled executive KPIs

**Overall verdict: FAIL — canonical acceptance evidence absent / implementation incomplete.**

| Requirement area | Verdict | Evidence-based rationale |
|---|---|---|
| Carrier/equipment/contractor/consolidated executive views | **FAIL — evidence gap** | synthetic profitability and KPI surfaces exist, but no reconciled multi-entity executive baseline satisfying the canon acceptance matrix was found |
| Revenue stages, actual/estimated margin, RPM, utilization denominator, deadhead, cost-per-mile, downtime, data health | **FAIL — incomplete** | some adjacent operating/performance metrics exist; the full executive metric set and source-backed stage model were not found |
| Never mix recognized revenue and cash collection | **FAIL — evidence gap** | exact bridge/scan evidence absent; profitability engine is scenario modeling rather than actual recognized-versus-cash reconciliation |
| Intercompany elimination fixture | **FAIL** | zero exact/co-occurrence evidence for the canonical internal repair transfer fixture or elimination logic; adjacent intercompany clearing accounts are not elimination execution |
| Missing fuel/labor prevents complete net margin | **FAIL — evidence gap** | no implementing surface or exact fixture evidence found |
| Same KPI exactly equal in export, API and UI | **FAIL** | no equality proof found; performance PDF is explicitly row-limited despite shared source rows |
| Synthetic source lag displays stale state | **FAIL — evidence gap** | zero exact source/data-lag stale-display hits |
| Exception queue with owner and due date | **PARTIAL adjacent** | reconciliation exception/dispute machinery exists elsewhere, but no canonical executive KPI exception queue acceptance evidence was found |
| End-to-end load/asset/settlement/dashboard trace and role matrix | **INCONCLUSIVE / absent locally** | DB/browser-dependent end-to-end trace not executable on this host |

### Phase 09 — evidence-first design and advisory UX

**Overall verdict: FAIL — strong adjacent UX controls exist, but the complete acceptance matrix is not satisfied.**

| Requirement area | Verdict | Evidence-based rationale |
|---|---|---|
| Missing/unavailable state, confidence, methodology, source context | **PASS — narrow adjacent static/pure scope** | KPI and performance pages expose methodology, source summaries, confidence, missing-data and unavailable-dataset language |
| Scenario-versus-actual labeling | **PASS — narrow adjacent scope** | performance analytics and profitability surfaces label synthetic/forecast/model output and distinguish it from actual results |
| Color-alone mitigation | **PASS — narrow static scope** | performance UI text explicitly presents values/text rather than color-only meaning |
| Unified evidence drawer across executive/dispatcher/contractor/maintenance/finance surfaces | **FAIL — evidence gap** | no named/unified evidence-drawer implementing surface found |
| Mobile and desktop responsive behavior | **INCONCLUSIVE locally; partial static coverage** | e2e specs cover a width matrix and axe checks, but were not executed here |
| Keyboard-only operation | **INCONCLUSIVE locally; partial static coverage** | skip-link/keyboard coverage exists in e2e source, but not the full keyboard-only acceptance matrix and not executed |
| Two tenants and unauthorized direct URLs | **FAIL — acceptance evidence absent** | no CO06-specific two-tenant/direct-URL UX evidence found in this tranche |
| Stale data and missing denominator UX | **FAIL — incomplete** | missing/insufficient states exist; stale-source display evidence is absent |
| UI/API/export exact equality | **FAIL** | no exact equality proof; PDF performance export intentionally truncates rows |
| Contractor calculation/dispute disclosure | **PASS — narrow adjacent static scope** | contractor/performance surfaces expose calculation and dispute workflow concepts; runtime behavior not certified |
| Unimplemented AI/partner offers not implied | **INCONCLUSIVE / partial** | no AI action implementation was found; no complete negative UI audit was executed |

### Phase 10 — safety, risk and contractor health controls

**Overall verdict: FAIL for the canonical business-health index; PASS only for narrower adjacent performance-score controls.**

| Requirement area | Verdict | Evidence-based rationale |
|---|---|---|
| Versioned metric/weight catalog and coverage controls | **PASS — narrow adjacent pure scope** | performance policy validates, weights sum to 100, metric definitions exist, missing data/coverage states execute correctly |
| Exact canonical eight-part business-health weight/example | **FAIL** | zero product/docs exact hits for the canonical tuple or 71.95 example; Dana separately reproduced the arithmetic as a reference oracle only, which is not product evidence |
| Missing critical safety coverage suppresses composite | **PARTIAL adjacent** | low coverage produces insufficient/provisional states and safety ceilings dominate numerically; exact critical-coverage canon fixture was not found |
| Critical safety exception remains visible despite strong other scores | **PASS — narrow pure/static scope** | active safety ceiling capped high other scores and the UI exposes safety-gate review; browser runtime not certified |
| Exposure/denominator and contested-source handling | **PASS — narrow pure scope** | exact exposure normalization and withholding controls passed |
| Human correction/appeal and independent review | **PARTIAL adjacent; DB INCONCLUSIVE** | dispute/appeal UI and test surfaces exist, including immutable history language; DB behavior not executable locally |
| Role-scoped access / no automated adverse action | **PASS — narrow adjacent static/pure scope** | explicit boundary language and human-review controls exist; complete RLS/browser acceptance not executed |

### Phase 13 — operational resilience for analytics and AI workloads

**Overall verdict: FAIL — implementation evidence absent for the analytics/AI control set; restore behavior remains locally inconclusive.**

| Requirement area | Verdict | Evidence-based rationale |
|---|---|---|
| Ingestion freshness, failed reconciliation jobs, queue lag | **FAIL — evidence gap** | zero analytics-resilience co-occurrence hits |
| Repeat-safe reprocessing without duplicate financial events | **PARTIAL adjacent** | integration/payment idempotency exists elsewhere, but no analytics-workload reprocessing control evidence was found |
| Financial calculation version provenance | **FAIL — evidence gap** | no targeted implementing surface found |
| Cost budgets and tenant-scoped AI quotas / bounded quota error | **FAIL** | zero targeted implementing evidence found |
| Logs free of secrets/PII/financial detail | **INCONCLUSIVE** | not mechanically audited in this tranche |
| Restore/rollback including calculation snapshots and audit continuity | **INCONCLUSIVE locally** | restore scripts/docs exist, but no scratch estate or restore drill was available |
| RPO/RTO with immutable balance/evidence hash comparison | **INCONCLUSIVE / evidence absent locally** | no measured restore evidence executed |

### Phase 15 — human SOPs for intervention and partner operations

**Overall verdict: FAIL — adjacent operational procedures exist, but the targeted SOP/tabletop acceptance evidence is absent.**

| Requirement area | Verdict | Evidence-based rationale |
|---|---|---|
| Existing settlement/dispute/pilot procedures | **PARTIAL adjacent** | settlement, dispute and pilot-operation docs/control code exist |
| SOP coverage for truth exceptions, load contribution, business opportunities, action assignment, outcome recording and disputes | **FAIL — incomplete/evidence gap** | no complete targeted SOP addendum implementing surface found |
| Partner conflict disclosures and professional/customer permission boundaries | **FAIL — evidence gap** | no targeted implementing/evidence surface found in this scan |
| Required tabletop scenario set routed to authorized owner without automatic posting/external communication | **FAIL** | zero tabletop execution co-occurrence evidence; incident/ransomware prose in docs is not the scenario matrix |
| Training checklist, decision log and release-readiness gaps | **FAIL — evidence absent** | no execution evidence found |

## Bottom line

CO06 is **not canon-complete**. The implementation contains unusually strong adjacent evidence-first performance/KPI controls: missing data is withheld rather than zeroed, safety ceilings dominate revenue/productivity, protected/non-attributable events are excluded, calculations are deterministic, and forecast scenario output is explicitly separated from actual profit. Those narrow controls passed mechanically.

However, the specific CO06 canon objects remain absent or unproven: the eight-part business-health index and exact 71.95 example, executive intercompany elimination, recognized-versus-cash reconciliation, complete export/API/UI equality, stale-source display, unified evidence drawer, analytics/AI resilience controls, measured restore evidence, and the human tabletop scenario matrix.

Dana therefore records:

- **CO06 overall: FAIL — canon acceptance evidence absent / implementation incomplete.**
- **Adjacent performance/evidence primitives: PASS only within the narrow pure synthetic scope explicitly listed above.**
- **DB-backed KPI/governance behavior and browser accessibility behavior: INCONCLUSIVE locally, because the host lacks the required database/secrets estate and this lane did not run a live application estate.**
