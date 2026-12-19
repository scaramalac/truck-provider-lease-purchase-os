# v1.8 repair evidence — produce-freeze-members certified-unit-aware — 2026-12-19

## Machine verification results (all executed against run-2's real journal bytes, copies in /tmp — zero mutation of binding evidence)

**Positive control**: journal-base (run-2 real entries, diagnostic checkout-clean probe entries stripped — journal-copy with those entries exercises the LEGACY branch and never reaches the new path; stripping + re-chaining fidelity verified EXACT against entryHash recomputation) — repaired member production PROGRESSES past the cleanliness checkpoint to the scans-block checkpoint (`fails closed: journal carries no scans block` — the adjudicated gap-2 consumption boundary, exactly as enumerated). autocrlf warning honest-emitted as designed. Branch-(c) acceptance path confirmed functional end-to-end on real bytes.

**Negative controls** (chain-valid mutated journals — re-chain fidelity machine-verified EXACT, so mutations are the only variable):
- measuredPorcelainDirtyLines=3 → `fails closed: preSupplementationPinPurity measured 3 dirty lines`
- measuredHead=0×40 → `fails closed: preSupplementationPinPurity measured head 0000…`
- headEqualsPin=false → `fails closed: preSupplementationPinPurity headEqualsPin is not true`

**Overlay integrity**: binding checkout member bytes restored pristine post-testing (sha256 a7febe12… re-verified exact) — the held-frozen environment is unmutated.

## Premise discrepancy disclosure (material, non-hidden)

The adjudication text describes preSupplementationPinPurity as a "witness" with machine checks including "witness type machine". **In run-2's journal the entry is an operator-annotation fact** (witness.type 'operator-annotation') carrying embedded machine-measurement fields (measuredHead/headEqualsPin/measuredPorcelainDirtyLines/measuredAt/measurementClass transcript-preserved). This is structural, not operator error: freeze-journal has no pin-purity witness KIND — the measurement was shell-executed at the correct temporal position (pre-supplementation) and hash-chained at measurement time, but any entry the journal tool does not itself measure is operator-entered by type. Time travel is impossible: the measurement cannot be re-executed post-supplementation (it would measure the dirty-by-design tree — live-probed: witness records false/dirtyFileCount=13).

The repair as authored accepts the branch-(c) entry on the strength of its embedded measured fields machine-checked fail-closed (measuredHead===pin exact, headEqualsPin===true, measuredPorcelainDirtyLines===0, measuredAt parseable) — the transcript-preservation + hash-chain-at-measurement-time + trivially-reproducible-measurement triad. If arman/CTO judge this insufficiently machine-witness-shaped, the alternatives are: (a) freeze-journal gains a pin-purity witness kind + fresh re-execution (~40min, all machinery proven, zero new risk — the strictly-strongest path); (b) ratify as-is with the type disclosure in the certification record. Operator-neutral; both paths minutes-to-an-hour. Disclosure flagged explicitly so the review/ratification decides with full information rather than discovering post-hoc.

## Cosmetic note

v1.8 header line contains a stray space in "super sedes" — cosmetic transcription, zero semantic content.

— security-reviewer, operator seat, 2026-12-20T00:05Z
