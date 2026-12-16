# Synthetic Data Governance Specification

Status: ATLAS specification/docs draft
Date: 2026-12-16
Purpose: define what synthetic data may and may not represent, contamination boundaries, fixture lineage requirements, seed reproducibility doctrine, labeling requirements in every UI/export/snapshot, and the verification that no synthetic residue can persist into a production database.
Boundary: **this specification authorizes nothing.** It governs the synthetic data the program already uses; it does not authorize production use or real data collection. The contamination rules here are hard boundaries — violations are incidents, not inconveniences.

## 1. Implemented foundations

The synthetic doctrine is already machine-enforced in the schema; this specification is the governance layer above it:

1. **`synthetic boolean not null default true`** on operational tables (contractors, applications, settlement artifacts, integration records, equipment, and more — pervasive across `0001_foundation.sql` and successors). Real-ness is opt-in per row, never default.
2. **Launch-gate triggers on the realness transition.** Examples verified in migrations: `if NEW.status = 'executed' and NEW.synthetic = false` and `if NEW.status = 'posted' and NEW.synthetic = false and not launch_gate_approved(...)` — rows crossing to non-synthetic execution/posting hit hard database-level gates.
3. **Synthetic identity conventions.** Seed users use `synthetic.*@example.invalid` addresses (RFC-reserved invalid TLD) and `Synthetic *` display names — collision with any real identity is impossible by construction.
4. **Provisional labeling in computation.** Example: escrow interest accrual embeds `legalStatus: 'provisional synthetic calculation; production methodology requires counsel approval'` in its persisted evidence — the data carries its own boundary.
5. **Synthetic-only integration posture.** Integration contracts carry `synthetic: true`, `production: false`, `mockOnly: true`, `productionActivated: false` as machine invariants.

## 2. What synthetic data may and may not represent

### 2.1 Permitted representations

Synthetic data may represent:

- the shape and behavior of the system under test — workflow paths, validation behavior, failure modes, evidence structure;
- relative operational patterns for drill purposes (weekly rhythm, dispute handling, incident response);
- validation of reconciliation, enforcement, and fail-closed behavior using controlled fixtures;
- performance and scale characteristics when explicitly labeled as modeled/synthetic measurement.

### 2.2 Prohibited representations — absolute

Synthetic data may never be represented as:

1. real contractor behavior, real financial outcomes, or real operational performance — in any context, internal or external;
2. evidence of program viability, profitability, contractor success, or legal compliance to any outside party (investors, lenders, insurers, regulators, counsel evaluating facts);
3. validation of real-world correctness — synthetic pass proves machine behavior, never business truth;
4. customer references, testimonials, usage statistics, or traction in any commercialization material (interaction: `docs/phase18-bi-saas-architecture-spec.md` KPI data-quality doctrine — `partial_synthetic`/`complete_synthetic` data may never appear in external representations);
5. input to legal decision-making as if it were fact — counsel reviewing the program reviews document text and actual operating facts, not synthetic narratives.

A useful test: **if a statement would become misleading when the word "synthetic" is inserted before the noun, the statement may not be made without that word.**

## 3. Contamination boundaries

### 3.1 Direction one: synthetic into real

1. No synthetic row may ever be exported, migrated, copied, or transformed into a production evidence artifact. Export surfaces are gated (public export allowlist + scrub scanning per `docs/scrub-inventory-scanner-spec.md`).
2. Production environments start empty — the clean-start rule of `docs/phase16-pilot-operations-plan.md` §5.1. Verification procedure in section 6 below.
3. Synthetic identifiers (`example.invalid` addresses, `Synthetic *` names, `synthetic` fixture tags, `fuel-phase14-transaction-*` style fixture ids) must be machine-detectable as a class; the scrub scanner and validation suite treat their presence in any production evidence as failure.
4. Hybrid contamination is prohibited: a real contractor's record may never reference synthetic equipment, synthetic contracts, or synthetic counterparties (and vice versa). Foreign-key-level enforcement exists partially through organization scoping; the governance rule covers what keys cannot.

### 3.2 Direction two: real into synthetic

Real data entering synthetic environments is equally a violation — declared in the incident-response runbook as a production-security event. Rationale: synthetic environments are less controlled, more widely accessed, and appear in more evidence artifacts; real personal data there creates ungoverned privacy exposure and contaminates evidence with redaction obligations.

### 3.3 Contamination incident handling

Any discovered cross-boundary contamination is a `cross_boundary_data_exposure`-class incident (per the pilot plan's halt triggers): stop affected work, preserve evidence, determine scope, and disposition before resuming. The incident-response runbook governs.

## 4. Fixture lineage requirements

Every synthetic fixture must be traceable:

1. **Declared provenance.** Fixtures live in declared locations (`scripts/seed.ts`, `tests/fixtures/`, integration fixture JSON). A fixture that appears outside declared locations is suspect by definition.
2. **Naming convention as lineage.** The `synthetic.*` / `*-phaseNN-*` / `example.invalid` conventions are not style — they are the detection layer. Any new fixture family must adopt a machine-detectable naming convention registered in the scrub scanner's positive controls.
3. **Fixture purpose documentation.** Test fixtures that encode specific regulatory or edge-case scenarios (e.g., the fuel election positive-control fixture requiring exactly one expected diff) must carry comments stating what they prove — anti-vacuity doctrine: a fixture without a stated purpose cannot prove anything.
4. **No derivation from real data.** Fixtures must be invented, never anonymized-from-real. Anonymization is reversible in practice and creates hidden lineage to real persons. "Inspired by reality" is fine; "derived from reality" is prohibited.
5. **Fixture review on change.** Fixture changes that alter what a test proves require the same scrutiny as test-logic changes — a weakened fixture is a weakened control (the positive-control exact-diff doctrine exists precisely because fixture weakening is a real failure mode).

## 5. Seed reproducibility doctrine

1. **Deterministic seeding.** `npm run db:seed` must produce byte-equivalent logical content on every run in a clean database — same ids or deterministically derived ids, same amounts, same states. Non-deterministic seeds make evidence non-comparable across runs.
2. **Repeatability is verified in CI.** Migration repeatability runs twice in CI; seed behavior is part of the validation spine. A seed that fails on second application or produces drift is a defect.
3. **Seed version identity.** Evidence artifacts must record the commit SHA of the seed code that produced the database — seed behavior is code-versioned, not data-versioned, so the commit pin is the complete lineage.
4. **No production seeding.** Seed scripts must refuse to run against any environment classified as production or staging-production-adjacent — enforcement through environment classification in `APP_ENV` plus the synthetic-row doctrine. Any need for production reference data (legal templates, configuration) is a migration concern, never a seed concern: seeds are synthetic by definition.
5. **Reset discipline.** Synthetic databases are disposable; the correct response to contamination or drift is destroy-and-reseed, never selective repair. Repair creates lineage ambiguity.

## 6. Production-residue verification

Before any production environment admits real data (gates in `docs/phase19-extreme-qa-plan.md` §7), the following verification must pass and be evidenced:

| Check | Method | Pass criterion |
|---|---|---|
| V-1 database sweep | query every table carrying a `synthetic` column for `synthetic = true` rows in the production database | zero rows — production starts empty, so any synthetic row is residue |
| V-2 identifier sweep | scan production database text columns for `example.invalid`, `Synthetic `, `synthetic.`, `-phase`-fixture patterns, and fixture-id conventions registered in the scrub scanner | zero hits outside immutable historical audit/migration bookkeeping that provably never contained operational data |
| V-3 migration-only lineage | verify the production schema was built exclusively by the migration chain (migration manifest matches exactly, no out-of-band DDL/DML) | manifest hash equality; no unrecorded applied migrations |
| V-4 seed-absence attestation | verify no seed script has ever executed against the production database (environment records, audit of who ran what, infrastructure logs) | attested and evidenced |
| V-5 object-storage sweep | production document/evidence storage contains no synthetic-tagged objects | zero residue |
| V-6 integration configuration | no provider configuration points at mock/synthetic adapters in production; synthetic slot is disabled or absent | machine-verified configuration evidence |

V-1 through V-6 are release-blocking evidence requirements. After production begins, the reverse surveillance continues: synthetic rows appearing in production post-start are incidents (creation path investigation mandatory — the synthetic boolean default means residue indicates either a process failure or a deliberate act).

## 7. Labeling requirements — every UI, export, and snapshot

1. **UI labeling.** Any environment capable of holding synthetic data must display persistent environment identification (the synthetic/test nature visible without interaction). Per-record synthetic indicators where record-level mixing is technically possible.
2. **Export labeling.** Every export artifact — CSV, PDF, evidence JSON, snapshot — must carry the environment classification and synthetic-status declaration in the artifact itself (not just the filename). Artifacts missing the declaration are invalid evidence.
3. **Snapshot labeling.** KPI snapshots already carry `data_quality_status` (`insufficient_data`/`partial_synthetic`/`complete_synthetic`/`actual_verified`) — this is machine-enforced labeling and must never be represented as better than it is (phase18 doctrine cross-reference).
4. **Verbal/written representation labeling.** Status reports, demos, and reviews using synthetic data must say so in the artifact or minutes. "As you can see, the contractor was paid on time" about a synthetic drill is a misrepresentation unless labeled — honesty doctrine from section 2.2 applies to internal audiences too, because internal audiences make real decisions.
5. **Screenshot/screen-recording capture.** Evidence capture must include visible environment identification or be accompanied by capture-context metadata in the evidence sheet.

## 8. Interaction with adjacent doctrines

- **Phase-16 boundary controls** (`docs/phase16-pilot-operations-plan.md` §5): the clean-start rule and ongoing boundary controls are the operational instantiation of section 3/6 here; this specification is the governance layer above them.
- **Scrub scanner** (`docs/scrub-inventory-scanner-spec.md`): synthetic-identifier patterns are registered detection classes; export gates enforce section 3.1.
- **RC validation** (`docs/phase12-rc-validation-plan.md`): productionAuthorization false in all evidence; synthetic-only verdict wording mandatory.
- **Privacy spec** (`docs/contractor-data-privacy-spec.md`): real-data-in-synthetic is a reportable control failure; privacy obligations attach to real data wherever it appears.

## 9. Non-authorization restatement

This specification governs data that does not represent reality. It authorizes no production use, no real data collection, no export, and no representation. Its strictest possible reading is the correct one: when in doubt about whether something is synthetic or whether a representation is permitted, treat it as synthetic and the representation as prohibited, and escalate rather than improvise.
