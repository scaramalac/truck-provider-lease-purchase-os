# Re-Landing Verification Verdict — Merge Train in Main (Gino lane)

## Event
Main observed at a51eb9c8045b carrying the merge-train line: repair b12d461f4 in ancestry, migrations 293, negative-balance machinery present (38 refs in actions/settlements.ts). The long-watched re-landing event fired; the armed three-part census executed against live bytes.

## Three-part census — ALL PASS (merge-train line, actions pin dc83f29b)
1. **Posting-time assertion present**: `assert_settlement_negative_balance_posting_integrity` invoked at :1612 ✓
2. **Inside posting transaction**: byte-narrated placement after journal posting, before status mutations — the stale-draft over-recovery closure exactly as extraction-verified ✓
3. **Advisory-lock pair both lanes**: discriminator 242 at creation lane (:230) AND posting lane (:1386, byte-narrated "the same advisory key the creation lane takes") ✓

## Additional repair surface discovered — obligation activation redesign
The negative-balance obligation row is created inside the posting transaction with **derivational outstanding** — append-only financial evidence, no mutable outstanding column to drift, unique origin-statement constraint making double-creation impossible under retry. This is a SUPERIOR texture to the pre-repair design: the drift-prone column genus eliminated by construction rather than maintained by discipline.

## Arithmetic continuity — sentinel execution verdict
Hostile battery (226 both-ok cases) merge-train settlements.ts (pin 060a407d) vs canon oracle: **zero arithmetic divergences**. Initial strict comparison fired 226/226 — characterization resolved it: the candidate output adds field `negativeBalanceRecoveries` (surface expansion); every canon field byte-identical across the entire battery. The sentinel pipeline worked exactly as designed: strict detection fired, characterization refined, verdict precise.

## New arithmetic surface byte-examination — PASS
- Pure integer arithmetic throughout the recovery sweep (Math.min clamping, integer capacity subtraction, integer summation) — zero new rounding surfaces
- Cap-sharing doctrine: negative-balance recovery shares the SAME 25%-of-positive-above-floor capacity with floor recoupment — byte-narrated as deliberate (the cap bounds recovery exposure per week regardless of genus)
- Canonical ordering: floor deferrals senior, then balances sorted by stable identity — permutation-invariant allocation consistent with the ADJ-7 doctrine of the waterfall-ordering addendum
- Fail-closed validation lattice at every new input surface: positive-integer outstanding (:185), machine-readable identity (:184), species enumeration (:186), duplicate-identity refusal (:189)
- Internal reconciliation extended: expectedNet includes recovery in recoupmentTotal — conservation verified through the extended cascade by the same two-path self-check
- Contractor-visible application lines with machine-readable lineage — never silent waterfall absorption, disclosure texture honored
- Two-layer over-recovery defense confirmed complete: calculation-time Math.min clamp against outstanding + posting-time assertion revalidation against consumption-since-draft

## Verdict
**RE-LANDING VERIFIED SAFE SHAPE** — machinery and repair co-landed, arithmetic continuity execution-proven, protection machinery byte-verified at or above the extraction-verified standard. The partial-re-landing danger shape did NOT materialize in this line.

## Canon instability registration — flapping observed
During the census window main was observed at BOTH a51eb9c8 (merge-train line) and 48e15090 (atlas-line descendant of 1c347ca0, zero machinery, all atlas pins byte-identical) — the two tips are **fully divergent lines** (neither ancestor of the other). Main is force-repointing between lines. Neither observed state is dangerous (machinery+repair co-present in one, machinery absent in the other), but verification validity is strictly per-SHA and the flapping itself is a canon-governance signal: any byte-verdict's applicability window is the lifetime of the SHA it verified. Watch posture adjusted: every census now establishes WHICH line main points at before interpreting pins.
