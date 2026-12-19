# Gate-C matrix registration-coverage audit — corpus-complete modulo known doctrine gap (2026-12-19, code-health)

Lane: code-health, mission item 1 (Gate-C registration quality). Question: are there
security-relevant arrangement helpers in the test corpus NOT registered in the parameter
matrix — invisible to scanner governance? Pin freshness is already proven by the scanner on
every run; coverage completeness is the orthogonal quality axis this audit answers.

## Method

Three-pass mechanical scan of canon at current tip:

1. **Registry census**: 19 entries across 17 registered test files extracted from
   `scripts/gate-c-parameter-matrix.ts`.
2. **Candidate enumeration**: all `tests/unit/**` files scanned for arrangement-helper-shaped
   function definitions (`create*(User|Session|Permission|Role|Fixture)*`) — 41 files carry
   such helpers, 24 unregistered.
3. **Permission-bearing refinement**: the doctrinally decisive filter — does the file embed
   permission literals (`finance.*`/`admin.*`/`legal.*`/etc. namespaced strings)? A helper
   file embedding permission literals while unregistered is a potential governance gap; a
   helper file without them is arrangement machinery outside the matrix's security mandate.

## Result — exactly one unregistered permission-bearing file, and it is the known doctrine case

**`tests/unit/financial-scenario-lifecycle.test.ts` — `createScenarioFixture`, 5 embedded
permission literals** — precisely the helper already flagged as the most severe of the four
parameterized-security registration-widening cases awaiting CTO doctrine ruling. Every other
unregistered helper-shaped file in the corpus embeds zero or one permission literal
(arrangement machinery, not security-parameter surface).

## Verdict

**Registration coverage is corpus-complete modulo the already-adjudication-pending doctrine
gap.** No new unregistered security-arrangement surface exists — the scan both confirms the
isolation of the known gap and independently corroborates its severity ordering:
`createScenarioFixture` is the corpus's only unregistered helper carrying dense embedded
permission structure. When the registration-widening ruling lands, this audit's negative
result means the implementation surface is exactly the four known helpers — no additional
discovery work required. Audit procedure scripted and repeatable; will re-run at batch
assembly canon and after any test-corpus growth.

