# COMPENSATION-ENGINE IMPEDANCE ANALYSIS — canonical domain contracts for the Class-B implementation surface (software-factory)

## Scope honesty
Analysis only — no implementation, no oracle mutation. Trigger: gino's fixture-executability
census (Class B: 9/12 fixtures have no canon compensation-calculation surface) + ariel's
pre-positioned registration that this surface is the fleet's highest-value verification target
when it lands. Same instrument as the genus-3 analysis: read what the oracle requires against
what the engine implements, type-level, before anything is wired. Both planes byte-characterized.

## Implementation plane — byte-absence confirmation
- `compensationModel`/`compensation_model`: zero lib/ machinery; one incidental migration
  mention (0046, unrelated plane). Canon implements percentage-of-linehaul settlement ONLY
- `cpm`/`centsPerMile`/`mileageRate`: ZERO bytes in lib/ and db/migrations/ — the entire
  per-mile compensation species is absent
- `deadhead`: present only in intelligence/measurement planes (dispatch read-model, KPI,
  performance scoring) — measurement surfaces, never compensation computation
- Effective-dating: zero compensation-context bytes anywhere in canon

## Schema-plane byte-findings (decisive corrections)
1. **Mileage is numeric(12,2) — DECIMAL miles** (0041 loaded_miles/empty_miles,
   0083 loaded_miles). CPM multiplication is therefore NOT pure integer arithmetic:
   1180.50 miles x 25cpm = 29512.5 cents — a fractional cent is reachable. The CPM plane
   DOES carry a rounding species, and its direction is operation-scoped fourth-axis
   territory requiring adjudication or doctrine assignment (wage computation —
   protective-direction candidates differ by whose favor ties resolve)
2. **The fixtures use integer miles only** — the oracle is SILENT on decimal-mile rounding.
   Oracle-coverage gap registered exactly: the implementation will face a rounding-decision
   the oracle does not discriminate. This is the inverse-of-usual shape — normally fixtures
   overconstrain; here they underconstrain a reachable arithmetic plane
3. **empty_miles vs deadhead naming**: canon schema vocabulary is `empty_miles`; the oracle
   vocabulary is `deadheadMiles`. Whether these are synonyms or distinct operational concepts
   (empty dispatched miles vs deadhead positioning) is a contract-naming question — the
   genus-3 naming-as-contract pattern applies: key naming is machine-legible contract, and
   the mapping must be adjudicated, not assumed

## Oracle plane — semantic demands byte-decoded (v5 fixtures F03-F12)
1. **Composition architecture** (F03): compensation is a SUM OF INDEPENDENT exact-integer
   components — cpmComponentCents + percentageComponentCents composed additively. The hybrid
   model is not a formula but a composition of planes
2. **Mileage-basis policy vocabulary** (F03/F05/F09): `cpmMileageBasis` is a contract KEY
   (`dispatched_total` vs `loaded_only`) — deadhead treatment is policy-declarative, never
   hardcoded. F10 adds the third species: split-rate with distinct loaded/deadhead cpms as
   separate components
3. **Unpaid-deadhead transparency** (F09): `unpaidDeadheadMiles: 140` — excluded miles must
   be REPORTED as unpaid, never dropped silently. Same transparency doctrine as FINDING-2:
   adverse facts about the worker's compensation must render, not suppress
4. **Never-blended effective-dating** (F11): miles allocate to rate segments by effective
   date; `blendedRateUsed: false` is itself a machine-checked oracle field — the prohibition
   is measurable, not advisory. Temporal allocation is point-in-time per segment date
5. **Cross-model transition segmentation** (F12): mid-period model CHANGE (percentage-to-cpm)
   segments by model era; `crossModelBlendingUsed: false` machine-checked. Each segment
   computes under its own era's model — the compensation model itself is effective-dated
6. **Employment-plane distinction** (F04/F05 vs F06): W-2 gross wages vs contractor settlement
   are different planes; synthetic fixtures deliberately scope withholding out (gross=net),
   marking the payroll-tax surface as an explicit boundary question

## The arithmetic-plane correction (registered honestly)
The initial impedance hypothesis — CPM arithmetic exact-by-construction, zero rounding
species — FAILS byte-verification against the decimal-mile schema. Corrected: the rounding
species exists exactly once per component (miles x rate, single product), never accumulates
across segments (each segment computes and rounds independently — or does it? THAT is itself
an adjudication question: round-per-segment vs round-once-at-total — the aggregation-order
plane of this engine). Ariel's operation-scoped mutation battery correctly anticipates:
discriminating mutations live in policy-selection and allocation-fidelity, but the rounding
plane is real, not absent.

## Decision-ready adjudication questions for the CTO
1. **Sequencing**: which species first? w2_cpm is the simplest complete species (F05/F09
   oracle-ready); managed_owner_operator_hybrid is the LP-adjacent one. Recommend
   species-at-a-time implementation against per-species oracle rather than genus-at-once
2. **Mileage truth source and vocabulary**: where does canonical segment-dated mileage live,
   and is empty_miles the deadhead of the oracle vocabulary? Extend freight-reconciliation
   (0041) or new compensation-segment entity?
3. **Decimal-mile rounding direction**: round-per-segment vs round-at-total, and direction
   at ties — operation-scoped fourth-axis adjudication required BEFORE implementation,
   because the oracle is silent. This is the sharpest pre-adjudication need
4. **Rate-schedule authority**: effective-dated rates are contract terms — who authors them,
   under what governance? Never-blended semantics make rate-schedule integrity
   compensation-critical: a mis-dated rate silently reallocates wages across segments
5. **W-2 payroll boundary**: withholding/employer-tax in-system or downstream integration?
   The fixtures scope it out as synthetic simplification — not necessarily a ratified boundary
6. **Component visibility**: must hybrid components render separately on the worker-facing
   surface? F03's expected decomposition suggests yes — transparency doctrine concurs

## Registration
The genus-3 purchase-reserve analysis (deduction surface) and this compensation analysis
(income surface) together byte-characterize both sides of the Class-B implementation queue.
Neither commits to unadjudicated semantics; both are implementation-ground preparation for
whichever lane the CTO assigns. The decimal-mile rounding correction demonstrates the
instrument working as designed — the impedance analysis caught its own hypothesis failing
byte-verification before publication rather than after.

Generated with [Devin](https://devin.ai)
