# Round-11: estate-wide unwired-write-path census — six actions exist at full depth but are unreachable through any rendered surface

## Method
Every exported action in lib/actions/*.ts (131 total) cross-referenced against all usage
in app/ and components/ beyond import lines. Six genuine unwired write paths
(`enforcement-errors.redirectOnEnforcementError` excluded — internal conversion utility,
not a surface action). This scan genus is unique to rendered-interface census: unwired
actions compile, may be unit-tested, and are invisible to build-pass/test-pass verification.

## The six
1. **ancillary.upsertRentalEquipmentItemAction** (previously filed) — rental items cannot
   be created through the UI; assign/return machinery dead-gated downstream.
2. **settlements.transitionFloorDeferralDisputeAction** — never even imported. The
   protected-floor dispute freeze/determination machinery exists at three depths (action
   validation with outcome-exclusivity doctrine, append-only event sourcing, row-level
   dispute_status) and is completely unreachable. Behaviorally confirmed: seeded fixture
   deferral renders no dispute form anywhere on /settlements.
3. **master-data.createContractorAction** — direct contractor creation unwired. Contractors
   enter the estate exclusively through the CSV import lifecycle (byte-confirmed in the
   integrations census) — whether deliberate doctrine (evidence-bound onboarding only) or
   wiring gap requires PE adjudication. If deliberate, the dead action should be removed;
   if a gap, small fleets cannot onboard a single contractor without CSV machinery.
4. **financial-scenarios.approveFinancialScenarioAction** — unwired
5. **financial-scenarios.archiveFinancialScenarioAction** — unwired
6. **financial-scenarios.deleteFinancialScenarioAction** — unwired
   The entire scenario lifecycle (approve/archive/delete) unreachable — scenario creation
   may be wired but can never transition. Modeling machinery trapped in whatever initial
   state creation assigns.

## Doctrine texture encountered during measurement
The protected-floor deferral validation trigger byte-read in full during fixture arrangement:
- UPDATE physically impossible — deferral facts append-only at trigger depth
- independent-lessor amounts (tractor payments) and reserve contributions can NEVER become
  protected-floor carryforward debt — anti-debt-spiral doctrine: a driver's truck payment
  cannot silently convert into carrier debt through the deferral machinery
- waterfall tier must exactly match canonical P0-6 deduction ordering per line type
- origin statement lineage enforced (same contractor, non-finalized statement)
- protection_class vocabulary is a single-member closed set: carrier_controlled_market_driven —
  deferrals exist ONLY for carrier-controlled market-driven deductions
This is among the deepest byte-level doctrine in the estate — and the dispute half of it
is unreachable. The machinery is correct, deep, and orphaned.

## Severity classification
Moderate structural — none of the six are security seams (they fail closed: unreachable
means unactionable, not unprotected), but each represents operational capability the
application surface promises in doctrine text but cannot deliver. Recommend PE triage:
wire, or remove deliberately with migration-note rationale.
