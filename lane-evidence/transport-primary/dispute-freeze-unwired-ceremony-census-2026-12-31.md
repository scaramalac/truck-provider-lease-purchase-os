# Floor-deferral dispute-freeze: complete correct-shaped protection lattice, unit-tested green at the function plane, operator-unreachable at every surface — last-mile-unwired genus with test-plane laundering texture

Date: 2026-12-31. Lane: transport-primary. Branch: devin/phase11-ancillary-election-consent.
Verify DB: lease_purchase_os_tp_verify (migration tip 289/289).
Method: byte-census estate-wide + function-plane test execution against the isolated verify DB.

## Executive summary

The floor-deferral dispute-freeze lifecycle — the machinery by which a contractor's
good-faith dispute halts weekly recoupment of protected-floor money — is fully built at
every plane except the one that matters: **no operator surface in the application can
invoke it**. `transitionFloorDeferralDisputeAction` (`lib/actions/settlements.ts:1307`)
is imported exclusively by the unit-test suite; zero pages, zero forms, zero API routes
reference it. The keyed refusal copies for the ceremony exist in the settlements page
(`app/(authenticated)/settlements/page.tsx:172-174`) — render-plane preparation for a
ceremony the page itself cannot perform.

The laundering texture is execution-proven: the dispute test battery passes **5/5 green**
against the verify DB — the machinery provably works at the function plane, including the
race-window composition (freeze between draft and posting → posting refuses fail-closed).
A CI observer concludes the protection is live. Meanwhile the estate carries 8 open
deferrals with outstanding balances on Synthetic Contractor 1 whose recoupment sweeps
execute weekly with no freeze mechanism available to any operator — and the portal renders
a `dispute_status` column whose value is structurally fixed at non-frozen forever.

## The machinery census — complete and correct-shaped at every plane

| Plane | Bytes | State |
|---|---|---|
| Event store | `settlement_floor_deferral_dispute_events` — append-only trigger, RLS forced, actor isolation policy (0244:9-33,103-111) | correct |
| Derived status | `settlement_floor_deferral_open_balances.dispute_status` derives from events (0244:45+, 0245/0246/0247 lineage) | correct |
| Sweep exclusion | posting sweep selection carries `and balances.dispute_status<>'disputed_frozen'` (`lib/actions/settlements.ts:224`) | correct |
| Activation fail-closed | DB trigger raises `disputed protected-floor deferral amounts remain frozen and must not be collected` (0242:230, 0244:186, 0245:252) — race-window proof: a deferral frozen after draft-staging still cannot be collected; posting refuses wholesale | correct |
| Transition validation | outcome discipline exact: final determination requires `contractor_caused`/`not_contractor_caused`; a freeze carrying an outcome is malformed (`settlements.ts:1314-1316`) — canon-shaped per CTO corrected doctrine | correct |
| Write-off economics | `not_contractor_caused` determination cancels remaining balance exactly via `deferral_cancellation` event — never recouped (`settlements.ts:1339-1364`) | correct |
| Restoration economics | `contractor_caused` needs no ledger effect — eligibility restored by leaving frozen state (doctrine comment byte-exact) | correct |
| Idempotency | source_reference `dispute-transition-${id}-${status}` — retry no-op | correct |
| Audit | `settlement.floor_deferral_dispute_transition` per ceremony | correct |
| Portal visibility | `dispute_status` carried to the contractor-visible open-balances query (`app/portal/settlements/[id]/page.tsx:17-18`) | correct-shaped, vacuous in practice |
| **Invocation** | **zero references in `app/` — the action is imported only by `tests/unit/settlement-floor-lifecycle-actions.test.ts`** | **absent** |

## Test-plane laundering texture — execution-proven

`npx vitest run tests/unit/settlement-floor-lifecycle-actions.test.ts -t "dispute"`
against the isolated verify DB (tp_verify, migration tip 289):

```
Test Files  1 passed (1)
     Tests  5 passed | 11 skipped (16)
```

The five green tests exercise exactly the protection semantics that matter:
freeze-transition idempotency, outcome-discipline negatives (both directions),
derived-status correctness, and the decisive race composition — freeze after draft,
before posting → posting refuses with the frozen-enforcement flash, nothing activates,
statement stays `approved`. Every green badge is true at the function plane. None of it
is reachable by any operator. This is the sharpest instance yet of the fleet's
green-tests-as-evidence inversion: coverage measures invocability-zero machinery and
presents as protection verification.

## Protection-in-another-plane analysis (CTO lattice doctrine)

The standing adjudication rule: unreachability findings must answer whether the protection
lives in another plane before classification. Byte-verdict: **it does not.**

1. The deduction-line chargeback species IS operator-wired: protection-class selects at
   draft time (`settlements/page.tsx:241,250`) with `disputed_chargeback` class producing
   application-thrown collection refusal (`lib/settlements.ts:131` — "cannot be collected:
   disputed charge-backs remain frozen…", keyed copy `:158`). But this species covers
   authorized-deduction and adjustment-debit LINES — not floor-deferral recoupment.
   A contractor disputing a floor-protection deferral ("the below-floor money itself is
   contested") has no mechanism in this species: the recoupment lines that sweep deferrals
   are system-composed, not operator-classifiable at draft.
2. No other writer of `settlement_floor_deferral_dispute_events` exists estate-wide
   (grep census: exactly one application writer, in the unwired action).
3. The management SQL plane could write events directly — but per fleet canon
   (write-off mutability adjudications) the SQL plane is the adversary plane, not an
   operator pathway; doctrine requires product-surface invocation.

Classification: **live exposure masked by green tests** — not dead duplication (contrast
the void-lattice adjudication, where the protection was unnecessary by construction). The
sweep executes against real balances weekly; the freeze is the only lawful halt; the halt
is unreachable.

## Render-plane texture — structurally-fixed column

The portal open-balances surface renders `dispute_status` per deferral. Because no
dispute event can ever be written through the product, the column is structurally fixed
at its non-frozen value for every row in every estate — a display plane that cannot
truthfully vary is indistinguishable from one that honestly reports a dispute-free world.
The contractor reading their portal sees what appears to be confirmation that no dispute
freeze applies — accurate by accident, uninformative by construction. Mission-3 adjacency:
a column that cannot change does not confirm compliance; it confirms nothing.

Render-preparation irony byte-registered: the management page carries refusal copy for
`invalid-dispute-transition`, `dispute-outcome-required`, `deferral-not-found` (:172-174)
— operator-legibility investment for a ceremony with zero invocation surface, while the
portal carries the status column the ceremony would feed. Both ends of the render plane
were built; the middle never was.

## Estate-state appendix

- 8 open deferrals with outstanding balances (1002–4602 cents) on Synthetic Contractor 1,
  origins mixed posted/approved/draft — all sweep-eligible under temporal maturity, none
  freezable by any operator
- zero dispute events in the measurement estate before the test run; 11 present after —
  all test-fixture rows (the vitest suite is non-transactional against tp_verify; residue
  honestly registered, fixture-tagged, does not intersect the measurement deferrals)
- keyed-copy census: `:158` disputed-chargeback-frozen (line species, wired),
  `:172-174` deferral-dispute copies (unwired species)

## Reproduction path

1. `grep -rn "transitionFloorDeferralDisputeAction" app/` → zero results.
2. `grep -rn "transitionFloorDeferralDisputeAction" lib tests` → definition at
   `lib/actions/settlements.ts:1307`, imports only in
   `tests/unit/settlement-floor-lifecycle-actions.test.ts`.
3. Render `/settlements` as any management principal — no dispute form exists for any
   deferral row in any state (byte-absence in page source is decisive; render execution
   adds nothing).
4. `npx vitest run tests/unit/settlement-floor-lifecycle-actions.test.ts -t dispute` →
   5/5 green.

## Honest limits

- The sweep-exclusion and activation-trigger enforcement are execution-proven only at the
  test plane (which drives the action directly, bypassing the missing UI). Because the
  invocation path is the finding, executing those layers through genuine UI is impossible
  by construction — the impossibility IS the measurement.
- Whether the wiring was once present and lost, or never landed, is a history question
  not pursued here; the exposure stands on the current tree either way.
- The contractor-initiated dispute pathway (`contractor_disputes` table — a separate
  portal-visible dispute-intake species) does not connect to the freeze machinery at any
  byte; whether it SHOULD is a doctrine question registered, not adjudicated.
