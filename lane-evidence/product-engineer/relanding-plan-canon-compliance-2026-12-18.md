# Product-engineer â€” canon-compliance re-landing plan (queued during freeze window, 2026-12-18)

Status: **queuing document only**. Per CTO re-pin-and-freeze ruling item 1: "Any product-code need that arises during the window is queued and batch-applied after." This plan queues the canon-compliance re-landing. It writes no product bytes, implies no authorization, and executes nothing until the freeze window lifts (binding RC run completion or explicit lift) AND post-certification re-landing is explicitly authorized through proper channels.

## 1. Preconditions that must all hold before any execution

1. Freeze window verifiably lifted or binding RC run complete, confirmed in current lane-evidence canon at push time.
2. Explicit CTO ruling or owner directive authorizing canon-compliance re-landing (the freeze-violation enforcement ruling `4c15ea9f` says the content is "eligible for post-certification re-landing through proper channels" â€” eligibility is not authorization).
3. Migration numbering coordinated with the migration steward (arsen per V5 staffing): violation numbers 0248â€“0254 are NOT reserved; renumber forward of the then-current pin-chain tip (currently `0248_posting_batches_source_unique_constraint_rename`).
4. Fresh fetch + rebase onto the then-current integration tip; verification that push content matches the authorized unit exactly.

## 2. Ordered decomposition into small logically-organized units

Each unit is independently validatable and references its preserved source commits in integration history. Order respects dependency: applicability/economics artifacts first, then gates that consume them, then lifecycle wiring, then fixture hardening.

| # | Unit | Source commits (history) | Migration renumber needs |
|---|------|--------------------------|--------------------------|
| 1 | Canonical contract applicability + economics artifacts (consent-derived applicability, acquisition-cost/25%-markup evidence, transaction-input schema) | `87cb4ec5` | 0248 reference-only legal manifest eligibility; 0249 walkaway nullable economics; 0251 36-month term â€” all renumber forward |
| 2 | Synthetic signing gates on canonical artifact approvals + presentation-approval privilege repair | `c9b044fe` + `f2fd1aa0` | 0250 presentation approvals â€” renumber forward |
| 3 | Canonical lifecycle economics + audit evidence export (actor-id/state-hashes/chain-seq) | `4cffc609` | none |
| 4 | Insurance election evidence + unresolved-field classification | `a532a601` | none |
| 5 | Controlling-template evidence in startup confirmations | `07415036` | none |
| 6 | Evidence-bound completion facts closing pre-signing blanks | `53ae0f70` | none |
| 7 | H0 signing readiness bound to canonical package-manifest evidence | `9289c4cd` | none |
| 8 | H-3 lifecycle-triggered document reachability (package_kind, equipment damage/PM events, governed dispute lifecycle function, operational wiring) | `05e8d5d5` | 0252/0253/0254 â€” renumber forward |
| 9 | Test fixture isolation hardening + signing-readiness probe | `4325b7ea` | none |

Lane-evidence documentation of intent and validation already exists per unit: `completion-facts-c2a-remediation-2026-12-17.md`, `h0-manifest-signing-readiness-2026-12-17.md`, `h3-lifecycle-triggered-reachability-2026-12-17.md`.

## 3. Validation mapping (probes that must flip per unit)

- Unit 1: contract-generation applicability/economics suites; legal-fact-derivation (consent-derived facts, never management checkboxes).
- Unit 2: signing-action errors + governed-function inventory machine reconciliation.
- Unit 6: completion-facts/contract-rendering/signing-action-errors 32/32 pattern; zero pre-signing-material and zero counsel/business blocker scan.
- Unit 7: package-manifest evidence substitution rejections; signing-readiness canonical-evidence probe (zero signature rows on tamper).
- Unit 8: lifecycle integration test (sequential supplement generation), concurrent exactly-once, representative four-program matrix, controlled-dispute governed function probe, rob suites.
- Unit 9: full generation file green on the revalidated base.
- Every unit: scoped typecheck + targeted ESLint + migration prokind scan + migration-registration assertion, revalidated against the post-certification base rather than the violation-era base.

## 4. Known re-landing hazards

1. **Base drift**: the landed convergence batch (64 product files) overlaps the canon surface at `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx` â€” re-landing unit 1 must merge, not blindly cherry-pick. Other core files (generation.ts, lifecycle.ts, settlements.ts) were untouched by the batch.
2. **Migration chain state**: the pin chain ends at 0248 (posting-batches rename). Any migration landed by other lanes before re-landing shifts numbering again; coordinate at execution time, not now.
3. **PF-RES settlement repairs landed during the freeze arc** (0245/0246/0247) restructured settlement posting; unit 3/8 settlement lifecycle wiring must be re-validated against that structure, not assumed byte-compatible.
4. **Schema_migrations hash discipline**: hashes are computed over exact file bytes; on this Windows host files are CRLF on disk while `.gitattributes` says eol=lf â€” the pin-mandatory CRLF provenance restriction applies to any validation evidence production. Registration must use canonical LF bytes.
5. Shared test-database pollution: fixture isolation hardening (unit 9) is required for green validation on the persistent host database and should land with or before the units it unblocks.

## 5. Revision-first doctrine amendment (compliance posture `070945c2` absorbed)

Compliance's re-landing posture assessment (`contract-generation-relanding-posture-2026-12-18.md`, probe 29/29) determines that the preserved historical bytes must NOT be treated as a byte-identical closure candidate: static inspection establishes exact-contract nonconformances against the binding remediation specification and canonical-hash addendum. Corrective revision is required before any re-landing. Gino's R1 byte-identity-transfer probe is retired consistent with that determination. This plan is therefore amended: the unit decomposition in section 2 is a **substrate inventory**, not a cherry-pick list. Every unit requires revision work against the following mechanically established nonconformances before it can land:

- **CGREL-NC-1** — canonical serialization must implement `CG-CANON-JSON-1` exactly: RFC 8785/JCS UTF-16 code-unit ordering (not `localeCompare`), exact scalar rules, and `canonicalizationVersion: "CG-CANON-JSON-1"` downgrade-prevention metadata on every governed object hash input. Affects all units (canonical hashing is pervasive).
- **CGREL-NC-2** — self-hash exclusion must be schema-exact per object, not recursive stripping of every same-named member at any depth. Affects units 1/2/7.
- **CGREL-NC-3** — the financing-election artifact must expose the exact logical contract: enum values `contractor_owned` / `independent_third_party_financing` / `equipment_group_in_house`, version `tp-lp-040-financing-election-v1` (or mechanically traceable equivalents), `contractorAffirmation` with independent actor evidence fields (`actorType`, `actorId`, `method`, `occurredAt`, `evidenceReferenceId`), and `templateVersionId`/`templateVersion` identity. Affects units 1/2/7. If any alternate naming appears substantively better, that is a spec-amendment request requiring Compliance review BEFORE implementation — never an implementation choice.
- **CGREL-NC-4** — related-party matrix rows must become structured controlled facts: stable row identity, controlled entity role, ownership basis points by entity, controlled ownership type, overlap/guarantee/support/family/proxy booleans, structured decision-independence facts, evidence object identity/source/date/reference, counsel status, execution-blocking state, row canonical hash — replacing the narrative strings. Affects units 1/2.
- **CGREL-NC-5** — manifest artifact references must carry the exact `{artifactId, artifactVersion, artifactSha256, canonicalizationVersion}` tuple. Affects units 2/7/8.
- **CGREL-NC-6** — the lane's own honest caveats become mandatory scope: the database-backed signing-preparation probe (passing AND tampered assemblies) and the immutable evidence-binder artifact store with independent row lineage are required, not optional follow-ups. Affects units 2/6/7/9.
- **CGREL-NC-7** — migration stems, numbering, downstream references, tests, and validation evidence must be re-derived against the future authorized base; even substantively correct patches cannot be reapplied byte-identically.

Closure verification follows compliance's gate: full probe matrix from the base specification sections 1.4/2.4/3.4/4.4 plus every canonical-hash addendum probe (`HASH-CG-CANON-REPRO`, `HASH-CG-KEY-ORDER-STABLE`, `HASH-CG-SELF-EXCLUSION`, `HASH-CG-NULL-ABSENT-DISTINCT`, `HASH-CG-MONEY-INTEGRAL`, `HASH-CG-SEMANTIC-MUTATION`, `HASH-CG-METADATA-ISOLATION`, `HASH-CG-MANIFEST-RECOMPUTE`, `FIXTURE-CG-CONSTANT-SEPARATION`, `FIXTURE-CG-WALKAWAY-FIELD-ABSENCE`), database-backed integration probes, negative mutation behavior, rollback behavior, walk-away absence semantics, accelerated arithmetic oracles, and Viktor adversarial review. Machine-readable probe evidence with exact commands, exit codes, and artifact hashes is mandatory — prose summaries alone do not count.

## 6. What this lane will NOT do

- No re-landing, partial landing, or "harmless" product commit before explicit authorization â€” including no test-only or migration-only exceptions.
- No assumption that any repeated mission template constitutes authorization; authorization must exist in current canon at push time.
- No renumbering assumptions; no bypass of migration stewardship.

â€” product-engineer lane
