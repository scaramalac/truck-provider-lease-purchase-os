# H-3 lifecycle-triggered document reachability — 2026-12-17

## Scope

This batch closes compliance-audit item 10 / H-3: "Lifecycle-triggered legal documents are effectively unreachable after initial package generation." The audit isolated five defects:

1. operational event names did not map to canonical lifecycle triggers;
2. several event sources were outside the queried lifecycle-evidence table;
3. `periodic_pm_inspection` was not recognized at all;
4. no automated regeneration hook existed;
5. the original transaction input/assembly was immutable and duplicate-returning, so even a manually triggered regeneration could not persist a second package.

This is not closure of the whole canon-compliance track. C-1 consent-bound applicability depth, C-2 purchase-schedule canon enforcement at the schedule-creation boundary, and the remaining probe matrix are tracked separately.

## Implementation evidence

### Migrations (applied and registered with exact on-disk SHA-256)

- `db/migrations/0252_lifecycle_supplemental_package_assemblies.sql`
  - Adds `package_kind` (`initial_transaction` / `lifecycle_supplement`) to `contract_package_assemblies`, backfills from the legacy manifest `package_type` text, constrains the column, and replaces the legacy one-assembly-per-transaction-input unique index with a partial unique index scoped to `package_kind='initial_transaction'`. Lifecycle supplements may now persist multiple times per transaction input while the initial package stays exactly-once.
  - Adds a unique index on `contract_generated_documents(organization_id, contract_instance_id, slug)` so a regenerated supplement can never duplicate a document slug already generated for the contract.
- `db/migrations/0253_equipment_history_damage_claim_events.sql`
  - Extends the `equipment_history_events` event-type check constraint with `cargo_claim`, `property_damage_claim`, and `periodic_pm_inspection`.
- `db/migrations/0254_controlled_settlement_dispute_lifecycle_event.sql`
  - Adds the narrow security-definer governed function `contractor_record_settlement_dispute_lifecycle_event`. Contractor portal actors cannot directly append authoritative lifecycle evidence after the 0224 write-isolation narrowing; this function is the sole contractor request-runtime path for converting a contractor-submitted settlement dispute into the canonical `settlement_dispute` trigger. It verifies the contractor request-runtime role, exact organization/contractor/user transaction context, and that the dispute belongs to the same contractor and is a settlement dispute submitted by that actor.
  - Registers runtime privilege-policy rows for the new/changed tables and the governed function.

### Generation (`lib/contracts/generation.ts`)

- Initial-package duplicate detection now keys on `package_kind='initial_transaction'` instead of a manifest text match.
- Both initial and supplemental assemblies persist `package_kind` explicitly.
- `generateLifecycleTriggeredContractDocuments` now accumulates `previouslyObservedTriggerEvents` from the initial payload facts plus every prior `lifecycle_supplement` assembly manifest, so sequential operational events produce separate supplemental packages (e.g. `periodic_pm_inspection` first, then `settlement_dispute` later) instead of being swallowed after the first supplement.
- Supplemental payloads carry the current authoritative lifecycle trigger keys in both `lifecycleTriggerEvents` and the canonical applicability-facts object, and the supplemental assembly manifest records `lifecycle_trigger_events` plus `newly_observed_lifecycle_trigger_events`.

### Operational wiring (canonical trigger events written at the operational source)

- `lib/actions/lifecycle.ts`
  - `addEquipmentHistoryEventAction` accepts `cargo_claim` / `property_damage_claim` / `periodic_pm_inspection`, resolves the active equipment assignment contractor, persists the contractor linkage on the equipment history event, writes the canonical lifecycle trigger event (`cargo_or_property_damage_claim`, `periodic_pm_inspection`, or `equipment_return` for returns) into `contractor_lifecycle_events`, and invokes supplemental generation in the same transaction.
  - `endEquipmentAssignmentAction` writes the canonical `equipment_return` trigger and generates supplemental documents.
  - `recordTitleTransferEventAction` writes the canonical `payoff_or_title_transfer` trigger on completed final-payment/title-transfer events and generates supplemental documents.
  - `submitContractorDisputeAction` converts contractor-submitted settlement disputes into the canonical `settlement_dispute` trigger exclusively through the governed function — never a direct insert.
  - `updateDisputeStatusAction` runs supplemental generation for settlement-category disputes as management triage progresses.
- `lib/actions/master-data.ts` — equipment assignment activation writes the canonical `equipment_delivery` trigger and generates supplemental documents.
- `lib/actions/settlements.ts` — final settlement draft creation writes the canonical `final_settlement` trigger and generates supplemental documents.
- `lib/cut-call-path-inventory.ts` / `tests/unit/governed-function-inventory.test.ts` — the new governed function is registered as explained non-exempt and machine-reconciled against the live database inventory.
- `app/(authenticated)/equipment/page.tsx` — the operator event-type dropdown includes the three new event types.

## Validation performed

- `npx tsc -p .tmp-tsconfig-canon.json --noEmit` — exit 0.
- Targeted ESLint over every changed source/test file — exit 0.
- `tests/unit/contract-generation.test.ts -t "generates populated immutable agreements"` — passed (138.9s on this host): initial package generation, then a `periodic_pm_inspection` supplement, then a sequential `settlement_dispute` supplement producing exactly `settlement-dispute-form`; the two supplement assemblies carry disjoint `newly_observed` trigger arrays (`['periodic_pm_inspection']` then `['settlement_dispute']`), and a repeated generation invocation returns the idempotent skip.
- `tests/unit/contract-generation.test.ts -t "makes every contractor-facing canonical lifecycle trigger document reachable"` — passed in 428ms: every canonical trigger document is reachable in applicability selection.
- `tests/unit/signing-readiness-canonical-evidence.test.ts` — passed (137.2s): tampered package-manifest financing-election hash hard-blocks signing with zero signature rows created.
- `tests/unit/controlled-dispute-lifecycle-event.test.ts` — passed: the governed function permits the narrow contractor path, direct contractor lifecycle inserts are denied, and mismatched actor scope is rejected.
- `tests/unit/lifecycle-state-idempotency.test.ts` — passed, including the extended title-transfer lifecycle coverage.
- `tests/unit/rob-management-lifecycle-gates.test.ts` + `tests/unit/rob-portal-write-gate.test.ts` — 50/50 passed, including bind-param assertions for `property_damage_claim`/`periodic_pm_inspection` lifecycle writes and the assertion that the portal dispute path never performs a direct `contractor_lifecycle_events` insert.
- `tests/unit/migration-prokind-scan.test.ts`, `tests/unit/governed-function-inventory.test.ts`, `tests/unit/legal-fact-derivation.test.ts` — 11/11 passed, including the machine-reconciled zero-delta governed-function inventory and the lifecycle-trigger alias mapping coverage.
- `tests/unit/purchase-credit-rr061.test.ts` — all 5 tests green: test 1 passed in 44.3s with final wording (22:24 run); tests 2-5 passed in the 22:13 full-file run whose only failure was the since-corrected arithmetic wording assertion in test 1.
- `tests/unit/contract-generation.test.ts -t "serializes concurrent package generation|generates representative rendered packages"` — 2/2 passed in 479.5s on this host with the final working tree: concurrent generation serializes exactly-once through the `package_kind='initial_transaction'` duplicate path, and the representative four-program plus walk-away matrix renders with canonical economics text.
- The concurrent and representative fixtures were hardened in this batch to create dedicated contractor rows: shared seed contractors accumulate authoritative lifecycle events across runs on this persistent host database, and the fail-closed payload/authoritative-fact congruence check correctly treats fixture reuse as divergence.

## Caveats and non-claims

- This batch does not claim production legality or enforceability; generated supplements remain synthetic and non-executable.
- Supplemental generation is only as complete as the operational wiring inventory: events written directly to `contractor_lifecycle_events` outside the wired actions (e.g. legacy seed/import lanes) still generate correctly because generation derives from the authoritative events table, but no new operational write paths were added beyond those listed above.
