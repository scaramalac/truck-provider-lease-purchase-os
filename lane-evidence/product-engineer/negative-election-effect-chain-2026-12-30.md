# Negative-handling election effect-chain repair — implementation evidence

**Lane**: product-engineer (palm-walkover) · **Date**: 2026-12-30 · **Branch**: `devin/negative-election-effect-chain` (stacked on `devin/refusal-narration-tranche-c` / PR208)
**Binding adjudications**: `lane-evidence/cto/cosmetic-governance-adjudication-2026-12-29.md` + `cosmetic-governance-adjudication-addendum-sleeper-liability-2026-12-30.md`
**Input filings absorbed**: compliance election-genus + sleeper-liability census, arman adjudication input, transport species-indistinguishability probe

## The defect (byte-confirmed pre-repair)

`negative_handling` was stored on `settlement_statements` and gate-enforced at approval
(negative net refused without explicit election), but **journal construction never consumed
it** — line ~1450 debited 1100 immediate contractor receivable unconditionally for negative
nets. Both election species were cosmetically identical: no downstream effect, no recovery
machinery, no collection/application texture. Compliance's census-byte: *"no downstream
consumer exists."* The contractor-facing recovery visibility was absent by construction —
the sleeper-liability texture.

## The repair — one machinery program, two species differentiated at ledger presentation

### Migration 0291 (insertion-only)

- **`settlement_negative_balances`** — append-only obligation rows (organization, contractor,
  origin statement, species, original amount). Unique origin-statement constraint makes
  double-creation impossible under retry texture. **No mutable outstanding column** —
  outstanding derives, so nothing can drift.
- **`settlement_negative_balance_outstanding(uuid,uuid)`** — security-definer derivation:
  original minus recovery application lines on **posted** statements, origin-status-aware
  (corrected origin zeroes the obligation in lockstep with its journal reversal; corrected
  recovering statements reopen it in lockstep with theirs).
- **`settlement_lines.negative_balance_id`** — machine-readable lineage, the same shape as
  `floor_deferral_id` on recoupment lines.
- **Closed-enumeration extension** — `negative_balance_recovery` joins both the line-type
  and waterfall-tier check constraints (0242-lineage byte shape).
- **Account 1110** — "Negative settlement carryforward for settlement recovery" provisioned
  per legal entity (0053-lineage provisioning shape). 1100 remains the immediate receivable.
- **RLS + registry**: tenant isolation with contractor-own visibility (the protected party
  can SEE their recovery obligations — the sleeper texture dies at the visibility plane);
  contractor class `read_only`, management/system `append_only` through the 0221-lineage
  machinery; execution-policy registration for the definer function (governance gate
  byte-confirmed operational — it refused the unregistered function on first application).

### Engine sweep (`lib/settlements.ts`)

`priorNegativeBalances` input parallel to `priorFloorDeferrals`. Recovery consumes the
**same 25%-of-positive-above-floor capacity** as protected-floor recoupment — both genera
are recovery money-movement against the protected party, and the cap exists to bound
exactly that exposure per week. Canonical ordering: floor deferrals first (pre-existing
senior texture), then balances ascending by stable identity — permutation-invariant
allocation. Recovery lines are contractor-visible (`negative_balance_recovery` deduction
lines with lineage, species-aware description, cap-doctrine contractual basis) — never
silent waterfall absorption. Species-uniform recovery substance: both species recover
through identical arithmetic, exactly the ratified shape — the species differ in
ledger-presentation timing, not in whether recovery exists.

### Actions plane (`lib/actions/settlements.ts`)

- **Draft creation**: loads open negative balances for the contractor under a dedicated
  advisory lock (hash key 242, parallel to the 241 deferral lock), temporal-maturity
  predicate mirroring the deferral doctrine (origin week strictly before swept week —
  same-week recovery would silently re-consume the week's own negative inside its own
  waterfall arithmetic), passes sweep input to the engine, persists lineage on lines.
- **Posting**: species-divergent journal construction — negative net under
  `deduct_future_settlement` debits **1110** (carryforward for settlement recovery);
  under `carrier_receivable` debits **1100** (immediate receivable, correct as named).
  Recovery application lines clear the **species account of their origin obligation**
  (credit 1100 for receivable-species recovery, credit 1110 for deduct-species) rather
  than 2200 deductions clearing — the economic substance is extinguishment of prior
  obligation, not fresh deduction. Credit-side total unchanged; journal balance exact.
  Obligation row activates inside the posting transaction after the statement posts —
  the PF-RES-1 activation-boundary shape.
- **Reversal dependency-order guard**: reversing an origin settlement whose obligation
  has posted recovery consumption throws — correct in dependency order (reverse recovering
  settlements first; they reopen the obligation in lockstep). Unrecovered origins reverse
  cleanly; the derivation zeroes with origin status.
- **Approval gate byte-identical** — zero edits to the election gate logic; negative net
  without election still refuses exactly as before. The repair adds downstream effect,
  never weakens the gate.

### Era-disclosure

The management settlements index (the sole surface rendering the election) annotates
species-elected posted rows lacking obligation rows — byte-derived cosmetic-era detection:
*"{species} — election pre-dates recovery machinery; not yet operative"*. Absence of the
obligation row on a posted species-elected settlement is exact pre-repair detection,
since post-repair posting creates the row in-transaction.

## Verification

### Engine-plane atoms — `tests/unit/negative-balance-recovery-sweep.test.ts` — 8/8 PASS

sweep existence + contractor-visible lineage, species-uniform recovery with
species-differentiated narration, cent-exact cap bounding at boundary+-one-cent,
capacity sharing with floor recoupment (combined never exceeds cap), canonical
permutation-invariant allocation, floor-bound no-sweep, fail-closed malformed-input
rejection, waterfall arithmetic self-reconciliation with recovery in the mix.

One first-run failure was a test-arithmetic bug (66k deduction leaves 1k above floor,
cap nonzero — corrected to 70k pinning cash exactly at floor), not an engine defect.

### Non-regression — 35/35 PASS

`settlement-protected-floor-waterfall` + `settlement-proration` + `aggregation-order`
green with the sweep in the mix.

### DB-plane atoms — `tests/unit/negative-balance-recovery-db.test.ts`

End-to-end genuine-path atoms (draft → approve → post, database enforcement planes
genuine): species-divergent journal construction execution-proven both directions,
obligation activation, sweep consumption with species-correct clearing + cent-exact
derivation, approval-gate preservation oracle-pinned, reversal dependency-order guard
+ lockstep reopening + clean unrecovered reversal, same-week temporal maturity.

**Verification status: COMPLETE — 7/7 PASS.** All atoms green: species-divergent journal
construction execution-proven both directions (1110-only for deduct, 1100-only for
receivable, balanced journals), obligation activation with exact amounts, sweep consumption
with species-correct clearing and cent-exact derivation decrement, approval-gate refusal
oracle-pinned byte-identical, reversal dependency-order guard with lockstep reopening and
clean unrecovered reversal zeroing, same-week temporal maturity.

## Honest limits registered

1. **Verification-process texture registered**: the verification host underwent a postgres
   crash-recovery cycle (760+ seconds of fsync passes) mid-session with severe resource
   contention after. First DB-suite iterations surfaced and fixed three genuine byte-level
   findings, each strengthening the repair: (a) the closed-enumeration line-type/tier
   constraints required extension — caught by the waterfall enforcement trigger converting
   to keyed refusal at genuine-path draft time; (b) the enforcement trigger's canonical
   tier mapping required the recovery type — same enforcement plane, byte-confirmed
   operational exactly as designed; (c) the RLS policy initially omitted the system-lane
   bypass that estate doctrine grants cross-tenant controlled machinery — corrected to
   the byte-exact deferral-estate shape. Test-harness genus also registered: fixture
   cap-crowding (week-1 deferrals honestly consuming the shared cap — the machinery was
   correct, the fixture shape wrong) and keyed-echo assertion texture. Final: 7/7 DB atoms,
   8/8 engine atoms, non-regression 35/35 engine + 19/19 lifecycle DB suites, tsc clean.
2. **Verify-DB composed state**: 0291 applied manually with honest registration
   (sha256-recorded), consistent with the 0289/0290 composed-chain posture — the migrate
   validator correctly refuses divergent chains; fleet-merge composition is the
   verification target per established lane doctrine.
3. **Branch topology**: stacked on PR208 (`devin/refusal-narration-tranche-c`). The
   repair is semantically independent of the refusal-narration stack, but migration
   numbering (0291) and the verify-DB composed state both assume fleet merge ordering;
   stacking is the fleet pattern. Diff against PR208 tip is exactly the repair bytes.
4. **Doctrine decisions made at construction altitude** (registered openly for post-hoc
   striking): (a) cap *sharing* between deferral recoupment and negative-balance sweep —
   the protective reading, since both are recovery money-movement against the protected
   party; (b) deferral-senior canonical ordering — pre-existing texture senior, then
   balances by stable identity; (c) reversal dependency-order enforcement at the action
   plane rather than trigger plane — mirrors the deferral estate's void-guard shape.
5. **Out of scope, registered**: contractor-portal surfacing of the open-balance ledger
   itself (beyond the mandatory application-line visibility, which is byte-complete —
   recovery lines render on the contractor settlement detail through the generic line
   rendering). A dedicated recovery-posture portal surface is forward texture.

## Certification dimension self-assessment

| dimension | state |
|---|---|
| machinery-correct | cent-exact at both planes — engine 8/8, DB 7/7 |
| reachable | genuine-path end-to-end atoms drive draft→approve→post |
| correctly-narrated | species-aware recovery descriptions + cap-doctrine basis text + era annotation |
| chain-closed | obligation → sweep → application lines → species-account clearing → derivation decrement — full loop byte-wired |
