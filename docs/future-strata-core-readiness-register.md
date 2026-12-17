# Future Strata Core Readiness Register

**Status:** living register, v1 — updated at each major integration milestone per the master architectural directive (2026-12-16).
**Doctrine:** HaulStrata commercial launch is the primary objective. Strata Core compatibility is a secondary architectural constraint, not a separate project. Nothing in this register authorizes rewrites of working functionality, new repositories, premature abstraction, or launch delay.

## 1. Separation doctrine (binding on all new work)

- Universal framework logic (industry-agnostic) is kept separate from transportation-specific business logic.
- Trucking-specific formulas, legal rules, compensation models, integrations, and automation recipes live outside generic framework logic.
- Shared capabilities have exactly one authoritative implementation.
- Foundational engines must not depend on transportation-specific database tables; dependency inversion and configurable industry policies are used where practical.
- Reusable components carry independent unit tests against synthetic, industry-neutral fixtures.

## 2. Reusable-module inventory (initial assessment)

| Module | Reusability class | Industry-specific coupling | Extraction complexity | Notes |
|---|---|---|---|---|
| Double-entry journal / ledger core (`lib/ledger*`, `db` journal tables) | HIGH — universal financial primitive | Low-moderate: posting batch semantics are generic; account taxonomy is industry-configured | LOW-MED | Strongest extraction candidate; already append-only and actor-bound |
| Settlement waterfall engine (`lib/settlements.ts`) | MIXED — deduction-ordering machinery generic, tier vocabulary is trucking lease-purchase specific | High at present: canonical 9-tier order, protected-floor canon, chargeback semantics are contract-specific | MED-HIGH | The ordering/cap/deferral machinery is the reusable core; tier definitions would become industry policy configuration |
| Append-only audit chain (`audit_events`, hash linking) | HIGH — universal compliance primitive | Low | LOW | Already industry-neutral |
| Reconciliation exception/disposition machinery (0243) | HIGH — universal reconciliation-control pattern | Low: settlement linkage is generic; some org-period vocabulary trucking-flavored | LOW-MED | Actor-bound disposition + immutable evidence pattern is directly reusable |
| Protected-floor deferral/recoupment ledger (0242+, PF-RES packet) | MIXED — deferral/recoupment temporal machinery generic; floor concept is contract-specific | High: weekly capacity, canonical-week doctrine, dispute freezing are lease-purchase canon | MED | Temporal-invariant enforcement pattern is the reusable lesson |
| Legal execution gates / UAT harness (`lib/phase12*`, RC-G24 rollup) | HIGH — universal release-governance machinery | Low: gate vocabulary generic; specific legal-boundary checks trucking-flavored | LOW-MED | Hash-bound artifact capture, executor/verifier separation, exact-commit attestation fully reusable |
| E-signature lifecycle adapter | MEDIUM — provider-neutral adapter generic; envelope semantics legal-domain | Moderate | MED | Adapter boundary already provider-neutral by design |
| Contractor portal / identity / MFA | MEDIUM — generic SaaS identity primitives | Low-moderate | MED | RLS multi-tenant isolation pattern universal |
| Profitability/analytics dashboards | LOW-MEDIUM — mostly transportation-specific metrics | High | HIGH | Not an extraction candidate near-term |
| TMS/fuel/ELD integration frameworks | LOW — industry-specific by definition | Very high | HIGH | Explicitly excluded; generic adapter-skeleton pattern is the only reusable aspect |
| Opportunity evaluation / forecasting / automation execution | NOT YET PRESENT AS UNIVERSAL ENGINES | — | — | Directive names these as reusable candidates when built; new implementations must be industry-neutral from day one |
| Mutation/idempotency control plane for identity, payment, document-upload, and evidence-approval actions | HIGH — retry-safe exactly-once mutation envelope is universal | Low-moderate: entity types are transportation-specific, but request-key/deduplicate/conflict semantics are generic | LOW-MED | Newly strengthened through #36–#40; strong reusable-control candidate if kept independent of domain tables |
| Immutable generated-evidence/package lineage | HIGH — immutable artifact/evidence lineage is universal | Low-moderate: legal-document semantics are domain-specific, integrity/version machinery is generic | LOW-MED | Complements audit chain and release-governance candidates |
| Performance intelligence scoring/policy engine (`lib/performance/*`, migrations 0098–0105) | MIXED — weighted scoring, recency, confidence, canonical-event merge, and policy-validation machinery are generic; safety categories, protected-event doctrine, and workforce/equipment vocabulary are transportation-specific | High at present: implementation embeds carrier safety and contractor-performance policy | MED | Newly integrated through #10–#15. Reusable core would be measurement/scoring/policy primitives; transportation-specific category weights, event taxonomy, protected exclusions, and legal/employment rules must remain policy configuration |

## 3. Interface stability commitments

- Public interfaces of reusable candidates are the module's exported functions plus its migration-defined schema. Neither may change shape without a schema revision and revalidation — already enforced by the migration-manifest equality gate.
- Versioned interfaces between foundational engines: none yet formalized as versioned packages; current monolith discipline is module-boundary imports only. Formalization deferred until an actual second consumer exists (per the no-premature-abstraction restriction).

## 4. Ownership and provenance

- All source is original work product authored within this repository by the program's automation fleet under owner direction; no third-party copied implementations of reusable cores. Third-party dependencies are standard open-source packages (Next.js, PostgreSQL, PDFKit) — none form part of extractable IP.
- IP provenance documentation: per-module authorship is reconstructible from git history; this register is the authoritative extraction-complexity record.

## 5. Independent test coverage (industry-neutral fixture requirement)

- Current state: unit suites exist for ledger, settlement waterfall, reconciliation gates, CI-gate evidence, RC-G24 rollup — but fixtures are domain-shaped (trucking), not industry-neutral.
- Forward requirement: NEW reusable components must ship with industry-neutral synthetic fixtures. Retrofitting existing suites is explicitly deferred — no rewrites of working functionality.

## 6. Recommended future package boundaries (notional, non-binding)

1. `strata-ledger` — double-entry journal + posting batches + audit chain.
2. `strata-reconcile` — reconciliation exceptions, disposition control, evidence immutability.
3. `strata-release-governance` — CI-gate evidence chain, exact-commit attestation, executor/verifier separation.
4. `strata-deferral-engine` — temporal deferral/recoupment machinery with industry-policy capacity rules.

Industry policy packages (trucking lease-purchase canon, compensation models, deduction tier vocabularies) would plug into these via configuration, never the reverse.

## 8. Milestone note — main integrated through PR #26 (2026-12-17)

The controlled merge train integrated PRs #2–#26 onto `main` through commit `91876f7c`. Architecturally material additions now present on the integration surface include:

- performance intelligence foundation/pipeline/interfaces/analytics (#10–#15), including weighted scoring, confidence status, canonical-event merging, policy validation, alerting, and RLS write hardening;
- legal lifecycle architecture, workflow rules engine, provider-neutral signature foundation, operational execution gates, synthetic lifecycle evidence, controlled exports, exception operations, and tenant-isolation proof (#16–#26).

Readiness assessment update:

1. The performance module contains reusable measurement/scoring primitives, but its default category weights, event taxonomy, protected-event exclusions, exposure semantics, and workforce/equipment vocabulary are transportation-specific. No extraction action is authorized. Future changes should keep generic scoring arithmetic and policy-validation mechanics separable from transportation policy configuration where practical.
2. The legal/signature execution-gate machinery strengthens the reusable release-governance/authorization pattern: operational gates, synthetic execution boundary, evidence linkage, actor control, and tenant isolation. Transportation-specific document rules and contract semantics remain outside any universal engine.
3. No new shared production service, repository, package split, rewrite, or launch delay is implied by this note. Exact-commit release validation remains mandatory before certification.

## 8. Milestone note — hardening chain integrated through #40 (2026-12-17)

The controlled train integrated PRs #27–#34 and consolidated PRs #36–#40 through merge #140 into intermediate `main` at `f1ee1337`. Architecturally material additions now present on that integration surface include:

- provider-neutral signature webhook/intake hardening and signature-envelope concurrency/immutability controls;
- contract rendering injection defenses, document-access hardening, export governance, contractor-portal boundary enforcement, and non-prefetching download/export surfaces;
- identity-token tenancy and terminal-retry semantics, purchase-payment idempotency, legal-generation immutability, document-upload idempotency, and evidence-approval primitives.

Readiness assessment update:

1. The most reusable new primitive is the mutation/idempotency control pattern: one-time request keys, exact-retry recognition, conflicting-retry rejection, terminal-state distinction, and append-only evidence lineage. That pattern is industry-agnostic even though its current entities are transportation-specific.
2. Export/download authorization and portal boundary controls reinforce the reusable multi-tenant authorization pattern, but remain application policy rather than a separate engine.
3. Signature/legal immutability strengthens the reusable evidence-lineage pattern; transportation-specific document rules, signing ceremonies, and contract semantics remain outside universal logic.
4. No package split, repository split, shared service, rewrite, or launch delay is authorized. Intermediate `main` remains an integration surface, not a release artifact; exact-commit integrated validation remains mandatory after migration repair and integration→main convergence.

## 7. Update log

- 2026-12-16 v1 — initial register at Phase-11/12 integration milestone. Next update due at RC freeze or Phase 13 milestone, whichever first.
- 2026-12-17 v1.1 — updated after merge-train integration of PRs #2–#26 into intermediate `main` through `91876f7c`; added performance scoring/policy engine assessment and legal execution-gate milestone note. Intermediate integration surface is not a release artifact.
- 2026-12-17 v1.2 — updated after hardening-chain integration through #40/#140 into intermediate `main` at `f1ee1337`; added mutation/idempotency and immutable generated-evidence readiness assessments. Convergence and exact final validation remain pending.
