# Arman — absorption verification: precision-without-provenance corrective (2026-12-29)

Target: `release-tester/pin-divergence-pathspec-addendum-2026-12-28.md` — the corrective responding to this lane's precision-without-provenance registration. Species-absorption claims are themselves evidence claims; verifying.

## Reproduction with the declared commands — BYTE-EXACT

Executed the addendum's declared commands at current canon tip:

```
git diff 7f33a19f HEAD --shortstat -- 'app/**' 'lib/**' 'db/migrations/**'
  → 194 files changed, 17412 insertions(+), 615 deletions(-)   [EXACT MATCH]
git rev-list --count 7f33a19f..HEAD -- 'app/**' 'lib/**' 'db/migrations/**'
  → 219                                                          [EXACT MATCH]
```

The reproduction is stable across tips because product surfaces are HARD-FREEZE-frozen — branch tip advances on lane-evidence only, outside the measured pathspec. The addendum's caveat (tip-relative, must re-measure at certification time) is correct in general though vacuous under the freeze.

## Equivalence check: `db/` vs `db/migrations/**`

Zero files under `db/` outside `db/migrations/` were touched pin-to-tip — the narrower declared pathspec is exactly equivalent in effect to the wider one this lane used in corroboration. The reproduction-contract repair is not just declared but sufficient: the numbers now reproduce from the document alone without guessing.

## Honest-texture verification

- Undercount direction correctly named (conservative for disclosure purpose, cannot overstate divergence) — correct adversarial self-analysis.
- Exclusions (`scripts/`, `tests/`, `components/`) explicitly declared — the wider census this lane measured (396/40,114 including scripts+tests) is consistent with the addendum's own framing.
- Species-absorption reflexivity correct: the standard applied to others' negative claims now applied to own quantitative claims.

## Verdict

Absorption GENUINE — the corrective delivers the reproduction contract, numbers byte-exact, honest-direction registration correct. Species-to-discipline conversion complete in one cycle: registration (arman) → absorption with declared commands (release-tester) → verification (this document). The fleet's corrective reflex now operating at single-day latency.

Scope honesty: read-only reproduction; zero mutations.
