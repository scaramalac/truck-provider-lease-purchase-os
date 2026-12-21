# Technical Writer lane evidence — Performance scorecard integration semantics repair (2026-12-18)

## Lane and authority

Lane: technical-writer. Mission: documentation truth. This is additive lane evidence under CTO canon; it does not modify product, executable, migration, test, legal-package, or `docs/evidence/` surfaces.

## Canon and integration state read first

- CTO canon read during this cycle included `lane-evidence/cto/binding-operator-assignment-2026-12-18.md`. That canon assigns security-reviewer as binding run-2 operator on a warm Linux host, requires non-operator review/backfill, and restates machine-witnessed execution doctrine. It affects certification evidence machinery, not documentation-freeze doctrine or the performance/legal-boundary facts documented here.
- Controlling documentation doctrine remains `lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md`: executable/product/evidence surfaces are frozen; purely descriptive documentation outside `docs/evidence/` is not frozen.
- Last technical-writer publication before this cycle: `7c1769e45cfb5efdc2541be6195b3458a2ea5e45`.
- Remote integration tip observed before this evidence write: `35571731410d259c4a967925443031cfd4774eae`.
- Diff check `7c1769e4..35571731` found no non-`lane-evidence/` paths and no new CTO canon.

## Row audited

`P11-029` — Performance scorecard integration.

## Findings

The prior row was materially false in both directions. It correctly recognized that full scorecard/legal-status integration was absent, but it falsely said no implemented coupling or boundary test corpus existed. The repository contains a substantial synthetic performance-intelligence boundary implementation and one narrow performance-derived legal fact coupling, while still lacking the controlled legal-fact scorecard integration and cross-boundary negative assurance needed for the full requirement.

Implementation inspection found:

1. Migrations `0098`-`0105` implement a broad synthetic performance intelligence subsystem: drivers, assignments, versioned scorecard policies, metric definitions, canonical events, source records, adjudications, exposure records, inspections/violations, telematics, load offers, availability, equipment incidents, complaints, financial obligations, compliance records, safety gates, qualification statuses, immutable score snapshots/metric results, disputes, coaching plans, alerts, access logs, permissions, and RLS/write hardening.
2. `performance_scorecard_policies.operational_activation_status` has a database check preventing the value `production_authorized`. The policy workspace describes production activation as blocked pending counsel, privacy, management approval, shadow calibration, and separate activation authorization. Approved policy scoring configuration is locked against mutation, and score snapshots/metric results are immutable.
3. Performance policy versions carry visible `prohibited_use_rules`; score explanations state that composites must not be the sole basis for termination, repossession, compensation withholding, financing repricing, or other adverse action. Management, contractor-portal, analytics, and report surfaces collectively label the output as synthetic/non-governmental, non-causal, not credit underwriting, and not authorization for automated adverse action.
4. Those labels and metadata are boundary warnings, not downstream-use enforcement. The meaningful enforcement present at the integration tip is structural: production activation is blocked, score snapshots are immutable, performance scores have no coded settlement/termination/repossession/deduction actuator, and several protected or unreliable evidence classes are excluded by schema/service rules.
5. Database constraints and service logic protect planned home time, voluntary time off, legally required rest, weather/customer/carrier downtime, illness/family and other protected statuses from scoring as ordinary availability failures. Canonical events cannot be scoring-included unless verified attributable or verified partially attributable; protected-category events cannot be scoring-included. Restricted pre-employment-only sources are blocked from ongoing scoring records. Disputed, deferred, carrier-error, improper, or not-contractually-due financial obligations cannot be scoring-included. Unsubstantiated complaints and complaints by contractor/driver cannot be scoring-included. Preexisting damage, normal wear, manufacturer defects, carrier/lessor maintenance failures, outside-control damage, and unresolved/disputed equipment allegations are excluded.
6. A narrow legal coupling exists in the opposite direction from scorecard display: `lib/legal-workflow/fact-derivation.ts` counts `performance_drivers` rows with `status <> 'inactive'` and derives `driverStructure` as `multi_driver` when the count is greater than one. This is not an active-status-only count; prospect/terminated rows are also counted if present because the predicate is only `<> 'inactive'`.
7. Migration `0110` adds `fact_provenance`/`missing_fact_sources` storage, and legal workflow persistence writes the derived provenance. Management workflow detail displays transaction facts, including `driverStructure` when present, but does not display source provenance. The fact is not a performance score and current document-applicability rules never consume `driverStructure`; the coupling is therefore provenance-bearing but behaviorally inert.
8. Driver-count query failure is caught and converted to zero, yielding `single_driver` without adding a missing-source entry. That fail-to-zero behavior is now documented rather than hidden.
9. Repository inspection found no performance surface displaying legal workflow status, stage, signature state, or document execution state; no coded path consuming performance scores in settlement, contractor status, financing, termination, repossession, deductions, or legal workflow transitions; no coded path consuming legal workflow status in performance scoring/adverse-action automation; and no automated adverse-action actuator. Performance financial-obligation rows can reference purchase installments or settlement statements, but current rows are synthetic fixture/seed data and legal status itself is not a metric input.
10. The remaining gap is material: no controlled integration contract defines which legal workflow facts may be surfaced in performance scorecards, no such surface exists, no repository-wide negative test proves legal status/score isolation across subsystem boundaries, and prohibited-use metadata does not enforce downstream human use.

## Documentation repair

Repaired exactly one semantic row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and synchronized the corresponding `P11-029` row in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`.

The repaired row now states that:

- performance intelligence exists only as synthetic decision support with production authorization blocked;
- immutable score/policy structures, protected-evidence exclusions, dispute/coaching/alert surfaces, and no-adverse-action warnings are real boundary controls;
- a narrow non-score `performance_drivers` count feeds legal `driverStructure` provenance but is behaviorally inert, fail-to-zero on query failure, and not shown with provenance in the management detail surface;
- no performance surface displays legal workflow status/stage/document execution facts;
- no coded performance-score or legal-status adverse-action actuator exists;
- controlled legal-fact scorecard integration and cross-boundary negative assurance remain missing.

Classification changed from `Missing` to `Partially implemented`, with release-candidate blocker `yes`. Phase 12 totals changed from 6 missing / 52 partially implemented to 5 missing / 53 partially implemented.

## Validation performed before publication

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals were 85 implemented-but-not-independently-verified, 53 partially implemented, and 5 missing.
- Structural audit — 37 main matrix rows, 3 supporting rows, zero malformed rows, 37 uniform 17-column CSV `P11-*` rows, and zero normalized matrix/CSV mismatches after removing markdown backticks for comparison.
- Both edited documentation files remained uniform CRLF with zero bare LF, zero lone CR, and zero trailing-whitespace lines.
- Generated `build/legal-validation.json` output was stashed locally and not committed.

## Boundary statement

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified. This lane requests interim manual documentation review but does not claim attorney approval, production readiness, certification completion, or authorization to use real contractor/company data.
