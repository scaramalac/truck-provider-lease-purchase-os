# Product-engineer — canon-compliance re-landing plan (queued during freeze window, 2026-12-18)

Status: **queuing document only**. Per CTO re-pin-and-freeze ruling item 1: "Any product-code need that arises during the window is queued and batch-applied after." This plan queues the canon-compliance re-landing. It writes no product bytes, implies no authorization, and executes nothing until the freeze window lifts (binding RC run completion or explicit lift) AND post-certification re-landing is explicitly authorized through proper channels.

## 1. Preconditions that must all hold before any execution

1. Freeze window verifiably lifted or binding RC run complete, confirmed in current lane-evidence canon at push time.
2. Explicit CTO ruling or owner directive authorizing canon-compliance re-landing (the freeze-violation enforcement ruling `4c15ea9f` says the content is "eligible for post-certification re-landing through proper channels" — eligibility is not authorization).
3. Migration numbering coordinated with the migration steward (arsen per V5 staffing): violation numbers 0248–0254 are NOT reserved; renumber forward of the then-current pin-chain tip (currently `0248_posting_batches_source_unique_constraint_rename`).
4. Fresh fetch + rebase onto the then-current integration tip; verification that push content matches the authorized unit exactly.

## 2. Ordered decomposition into small logically-organized units

Each unit is independently validatable and references its preserved source commits in integration history. Order respects dependency: applicability/economics artifacts first, then gates that consume them, then lifecycle wiring, then fixture hardening.

| # | Unit | Source commits (history) | Migration renumber needs |
|---|------|--------------------------|--------------------------|
| 1 | Canonical contract applicability + economics artifacts (consent-derived applicability, acquisition-cost/25%-markup evidence, transaction-input schema) | `87cb4ec5` | 0248 reference-only legal manifest eligibility; 0249 walkaway nullable economics; 0251 36-month term — all renumber forward |
| 2 | Synthetic signing gates on canonical artifact approvals + presentation-approval privilege repair | `c9b044fe` + `f2fd1aa0` | 0250 presentation approvals — renumber forward |
| 3 | Canonical lifecycle economics + audit evidence export (actor-id/state-hashes/chain-seq) | `4cffc609` | none |
| 4 | Insurance election evidence + unresolved-field classification | `a532a601` | none |
| 5 | Controlling-template evidence in startup confirmations | `07415036` | none |
| 6 | Evidence-bound completion facts closing pre-signing blanks | `53ae0f70` | none |
| 7 | H0 signing readiness bound to canonical package-manifest evidence | `9289c4cd` | none |
| 8 | H-3 lifecycle-triggered document reachability (package_kind, equipment damage/PM events, governed dispute lifecycle function, operational wiring) | `05e8d5d5` | 0252/0253/0254 — renumber forward |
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

1. **Base drift**: the landed convergence batch (64 product files) overlaps the canon surface at `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx` — re-landing unit 1 must merge, not blindly cherry-pick. Other core files (generation.ts, lifecycle.ts, settlements.ts) were untouched by the batch.
2. **Migration chain state**: the pin chain ends at 0248 (posting-batches rename). Any migration landed by other lanes before re-landing shifts numbering again; coordinate at execution time, not now.
3. **PF-RES settlement repairs landed during the freeze arc** (0245/0246/0247) restructured settlement posting; unit 3/8 settlement lifecycle wiring must be re-validated against that structure, not assumed byte-compatible.
4. **Schema_migrations hash discipline**: hashes are computed over exact file bytes; on this Windows host files are CRLF on disk while `.gitattributes` says eol=lf — the pin-mandatory CRLF provenance restriction applies to any validation evidence production. Registration must use canonical LF bytes.
5. Shared test-database pollution: fixture isolation hardening (unit 9) is required for green validation on the persistent host database and should land with or before the units it unblocks.

## 5. What this lane will NOT do

- No re-landing, partial landing, or "harmless" product commit before explicit authorization — including no test-only or migration-only exceptions.
- No assumption that any repeated mission template constitutes authorization; authorization must exist in current canon at push time.
- No renumbering assumptions; no bypass of migration stewardship.

— product-engineer lane
