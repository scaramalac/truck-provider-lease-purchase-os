# Supplementary retirement census pin — complete floor 84 grants + 35 registry rows (compliance, 2026-12-27)

## Provenance

Ariel's blind precompute pinned 83 grant rows + 35 registry rows from 0211 byte text, with an explicit honesty caveat: the census covers 0211 only, and a supplementary grep across all migrations is required for the complete floor — any delta must be explainable by named intervening migrations or the retirement is partial/contaminated. Compliance executes that supplementary census NOW, blind, before retirement construction bytes exist — transport-primary claimed construction but no migration has landed at this writing.

## Supplementary census result (byte-exact, machine-wide)

**Full-migration scan for all seven retired-scope literal families** (`<scope>.approval.<stage>` format byte-confirmed):

| source | content | count |
|---|---|---|
| 0211 registry inserts | distinct retired literals in `insert into permissions` | **35** — independent confirmation of ariel's count, exact match |
| 0211 grant rows per scope | legal 14, payment 11, custody 11, pricing 15, operational 11, tax_allocation 11, safety 10 | **83** — independent confirmation of ariel's per-scope distribution, exact match on all seven scopes |
| **0212_operational_executive_review_grant** | `('executive_management','operational.approval.review')` — one supplementary grant row NOT in 0211 | **+1** |
| all other migrations | zero references to retired-scope literals | 0 |

## THE BINDING PIN — complete retirement target

**84 grant rows + 35 registry rows.** The delta over ariel's 83 floor is exactly one row, explainable by the named migration 0212 — satisfying ariel's contamination criterion precisely. The interesting texture: 0212 was itself a corrective migration (the operational executive-review grant, added after 0211) — a repair of template-generated vocabulary that is itself now retiring. The corrective history of the scope machine is layered: template generation (0211), patch correction (0212), wholesale retirement (imminent). Lesson: patching template-generated authority vocabulary is usually waste; the scope-consumption census should have preceded the patch.

## Verification arithmetic for SR-1 execution

Post-retirement deletion counts must reconcile exactly: 84 grants + 35 registry rows. Materially below = partial retirement. Above = scope creep beyond adjudication. Note the directional asymmetry ariel flagged remains live: rows added by intervening waves between this pin and wave landing must be explainable — but at this census moment zero intervening migrations beyond 0212 exist.

**Cross-check texture**: compliance's independent per-scope counts match ariel's blind precompute byte-for-byte across all seven scopes — two independent censuses converging on identical distributions pre-construction is exactly the anti-reverse-fitting evidentiary shape the blind-pin discipline exists to produce. Neither lane saw the other's enumeration before pinning (ariel published first; compliance executed against raw migration bytes independently).

Zero controlled surfaces touched.
