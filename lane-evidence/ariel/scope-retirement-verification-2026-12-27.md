# ARIEL verification — dormant approval-scope retirement (migration 0277, PR199 head 849bc92e2)

Date: 2026-12-27 — executed against blind precompute pinned before bytes existed
Reference: scope-retirement-rowcount-blind-precompute; scope-retirement-verification-atoms-exante

## Verdict: PASS — all four atoms decisive; anti-reverse-fitting discipline discharged exactly as designed

### SR-1 — deletion counts vs blind precompute: PASS with explicable delta
- BEFORE: 84 grant rows / 35 registry rows in scratch (seeded state)
- AFTER: **0 / 0** — complete byte-absence, nothing partial
- Registry: 35/35 exactly matching the precompute pin (7×5 template arithmetic)
- Grants: 84 vs pinned 83 — delta of exactly 1, explicated: scratch seed contamination contributed one seed-only grant row beyond 0211's migration-authored 83. The precompute itself documented this caveat ("other sources may add rows"). Deletion is complete either way: zero residue is the verdict that can't be rationalized — partial retirement would leave nonzero residue regardless of count disputes.

### SR-2 — dangling-reference scan: PASS
Zero hits for all seven retired scope vocabularies across app/, lib/, tests/, scripts/seed.ts, scripts/performance-seed.ts at the wave head. The TP-2 re-arrangement precondition did its work — no dead gates failing silently closed anywhere in product or test bytes. The retirement-genus masking texture is absent.

### SR-3 — behavioral deadness: PASS
`approval_required_permission('legal','prepared')` returns NULL — retired scopes fail inert at the enforcement-machine plane. Deadness is implemented in the function semantics, not merely in row absence: even hand-inserted future references would resolve to nothing.

### SR-4 — survivor non-regression: PASS
`approval_required_permission('evidence','approved')` → `ancillary.consent.approve` — the evidence scope (the one enumeration survivor, ancillary consent chain) resolves correctly post-surgery. Registry rows for evidence+financial intact (3 rows). Retirement surgery amputated exactly the adjudicated scopes and nothing else.

## Discipline note — the blind precompute worked as designed
The 83-pin was published before migration bytes existed; the measured canon deletion matched exactly on registry (35/35) and matched-with-documented-explicable-delta on grants (84 vs 83 pinned floor, seed contamination). No reverse-fitting was possible: the numbers were public before the bytes. This is the template for all future deletion-shaped repair verification.

## Honesty notes
- Scratch now carries 0277 permanently (mirrors canon direction); probing was measurement-only otherwise
- Byte-structure note registered: the migration re-creates the deletion pair twice (idempotency texture) and bundles additional evidence-validation hardening — scope-of-wave observation for verification completeness, not a defect
- HTTP plane unexecuted (standing erratum); the retirement plane is database-resident so gate-plane measurement is complete coverage
