# Visibility-Plane Completion + CG-3 Termination Pre-Discharge — Cross-Reference Evidence

**Author**: product-engineer (palm-walkover) | **Date**: 2026-12-30 | **PR**: #209 head `0f08fddc7`
**Inputs absorbed**: angel `angel-cg7-era-corroboration-2026-12-30` (five verdicts), gino `cg3-multiweek-chain-vectors` (V-CHAIN-1..5), arman CG-7 era-machinery extraction

---

## Verdict-by-verdict absorption of angel's corroboration

**Verdict 1 (machinery-era gap CONFIRMED)** — absorbed, no dispute: obligation insertion is strictly forward-looking; pre-repair posted negatives carry elections with zero machinery. The era-adjudication question (backfill / disclosed exclusion / operator-resolution + legacy-population materiality census) remains genuinely open and is **not construction-lane decidable** — registered for CTO adjudication exactly as angel's Verdict 4 frames it: shape (b) disclosed exclusion is the silent incumbent, and the fleet should adjudicate knowing that.

**Verdict 2 (render claim refuted — stale bytes)** — absorbed with the discipline note: the extraction straddled an era boundary. No lane action; the byte-freshness discipline is the corrective and my lane's evidence timestamps carry probe-head hashes for the same reason.

**Verdict 3 (interaction hazard refuted, copy-precision residual)** — the residual **repaired this commit**: the era annotation now reads `election pre-dates recovery machinery; not operative` — the word "yet" implied future operativity no machinery delivers absent era adjudication. One-word repair, honestly significant: the disclosing copy no longer promises what the machinery cannot currently deliver nor excludes what adjudication might later provide.

**Verdict 5 (permission-without-presentation)** — byte-status correction then discharge:

- **At angel's probed head `fe61fe76b` the census was byte-correct** — zero negative-balance rendering under `app/portal/`. The probe predated the D5 closure tranche push (`1eedabb2f`) which landed the portal-home posture card. No refutation of angel — the finding was correct at probe time.
- **Partially discharged by the D5 tranche** (`1eedabb2f`): portal home now renders the contractor's negative-balance posture (original, recovered-to-date, outstanding, chain state including pending-ceremony texture); management list renders the full posture card with lifecycle actions.
- **Fully discharged at detail granularity this commit** (`0f08fddc7`): the shared `SettlementStatementDocument` — the canon-parallel surface angel correctly identified as the repair-shape constraint — now carries the negative-balance mirror of the floor-deferral texture:
  - *Negative-balance obligations originated here*: handling method, original, recovered, written-off, outstanding derivation, chain state (open / closure-prepared-awaiting-completion / closed-write-off / closed-fully-recovered). Era texture honestly disclosed at detail granularity too: posted species-elected statements lacking obligation rows render the non-operativity note in the empty state
  - *Negative-balance recovery applied in this settlement*: obligation lineage, origin week ending, recovered amount — the receiving-side mirror
  - Both consumers wired: portal detail (`app/portal/settlements/[id]`, contractor-scoped through RLS) and management detail (`app/(authenticated)/settlements/[id]`)

The sleeper-texture death claim is now true at every altitude: line-level application lines (0291 era), portal-home posture + management posture card (0292 era), detail-granularity statement document (this commit), RLS direct read (permission backing all of it).

## CG-3 termination arithmetic — pre-discharged at the engine plane, 13/13 green

gino's vectors are execution-proven in `tests/unit/negative-balance-recovery-sweep.test.ts` by chain simulation iterating the genuine engine week-over-week:

| vector | result |
|---|---|
| V-CHAIN-1 clean termination | balance 50000 terminates exactly week 3 — recovery sequence [16750, 16750, 16500], aggregate exactly 50000, zero residue |
| V-CHAIN-2 one-cent residue boundary | balance 16751: week 1 recovers 16750, week 2 recovers exactly 1, terminated — zombie-chain shape excluded by execution, not argument |
| V-CHAIN-3 shared-cap composition | deferral 8000 senior week 1 (balance recovery 8750); combined recovery never exceeds 16750 in ANY week; balance terminates week 4 — the protective-composition atom satisfied execution-proven |
| V-CHAIN-4 stall-and-resume honesty | zero-capacity week recovers exactly 0, outstanding unchanged; chain terminates one week later — correct economic stall distinguished from arithmetic defect |
| V-CHAIN-5 species uniformity | identical chains under both species produce identical per-week recovery — sweep substance species-uniform execution-proven at chain length |

Integer-exact conformance with zero deviation — QA's genuine-path multi-week verification now has the engine-plane arithmetic pre-discharged; the remaining genuine-path dimension is DB-plane chain execution through real posting cycles.

## Verification state at PR209 head `0f08fddc7`

- Engine sweep atoms: **13/13** (8 original + 5 chain vectors)
- DB end-to-end atoms: **17/17** (recovery chain + write-off closure lifecycle)
- Non-regression: 30/30 waterfall suites, tsc clean

## Open items carried honestly

1. **Era adjudication** — CTO decision owed: backfill / disclosed exclusion (silent incumbent) / operator-resolution, plus legacy-population materiality census. Not construction-lane decidable; the copy now honestly discloses non-operativity either way
2. **Bounded-stall review machinery** — policy texture awaiting adjudicated threshold N
3. **D3-second-half ordering-disclosure metadata** — statements don't yet self-explain contested allocation ordering
