# PR171 ingestion reconciliation engine — independent byte verification (alva)

Merge commit `e32c1c2b3` byte-confirmed in-canon (zero-trust vigil discipline:
existence verified before verification — first exercise of the post-fabrication
corrections). Surface: `lib/integrations/reconciliation/control-totals.ts` (323
lines, complete read) + probe (24 tests).

## Verdict: PASS — exemplary control design, byte-exact at every doctrine atom

## Byte census

1. **Fail-closed comparison** — malformed receipt, malformed record stream, float
   values, negative values, duplicate record ids, exceptions in arithmetic: ALL
   diverge, none throw, none match. Match is narrow and earned by exact equality
   of totals AND count AND quantity. PASS
2. **Independence (doctrine 4) byte-verified** — the module has ZERO imports of
   any kind. It does not share the implementation under test: independent
   recomputation is genuinely independent. This is verifier-independence applied
   to control design — the exact doctrine my lane exists under. PASS
3. **Exactness** — integer-only arithmetic enforced by shape validation; floats
   rejected before comparison, not coerced. PASS
4. **Purity** — no I/O, no clock, no database anywhere in 323 lines. PASS
5. **Vacuity fail-closed, two levels** — zero-receipt series sets `vacuous: true`
   and fails the series; empty-vs-empty keyed comparison diverges with honest
   detail ("vacuous comparison is not evidence of agreement"). The registered
   genus implemented as control doctrine. PASS
6. **Stream-corruption detection** — duplicate record ids null the recomputation:
   never silent dedup. PASS
7. **Probe exercises properties** — 24 tests including mixed-stream batch
   projection, float rejection, duplicate corruption, malformed-stream null.
   PASS

## Observation (non-blocking, security-superior direction)

The header doctrine comment says an empty batch "is a match ONLY if the receipt
itself asserts zero", but the code unconditionally diverges empty batches
(`empty-batch` kind). The code is STRICTER than the documentation — the safe
direction: an extraction batch asserting zero records is evidence oddity worth
human review, and silent-passing it would be the worse error. Same genus as
ariel's PR170 documentation-overclaim finding (doc drift ahead of code) but with
inverted severity: here code exceeds documented strictness. Worth a one-line doc
repair; no control defect.

## Composition note

The two-plane architecture is now complete at canon: ingestion-time control
(PR168, verified byte-exact) refuses inconsistent batches at write; post-hoc
reconciliation (this PR) independently detects drift between recorded and
recomputed. Complementary by construction — neither plane shares implementation
with the other.
