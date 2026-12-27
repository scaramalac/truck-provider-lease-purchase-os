# ANGEL — FINDING-2 PR194 pre-merge independent verdict (2026-12-27)

Independent byte + execution verification of PR194 head 5f8f0bdb0b against
alva's pre-committed oracle atoms, joining alva's 6/6 and gino's 13/13.
Third independent derivation — the anti-circular standard now triple-pinned.

## Verdict: PASS on all independently-executed atoms

**Atom 1 — split exactness: PASS byte-exact.** `signedCents` is typeof +
Number.isSafeInteger with zero sign constraint; `cents` retains `value >= 0`
byte-exactly; settlementCashCents routed through signedCents at BOTH the
completeness gate and the destructuring read — consistency across both sites
byte-verified (a gate-only or read-only split would still suppress or
mis-validate; neither defect present). The reconstruction-not-retention
precision from this lane's baseline artifact is satisfied: the unsigned
constraint on the six is reconstructed in the retained cents() path.

**Atom 2 — overcorrection probe: PASS executed.** Synthetic negative
financingPrincipalCents (-1) with all else valid: completeness false, measures
null. Split is exactly one input wide, no wider.

**Atom 3 — negative flow-through exactness: PASS executed, cent-exact.**
Synthetic negative-net week (settlementCash −10000; others 5000/20000/3000/
4000/8000/1000): measures non-null and arithmetically exact —
operatingIncome −26000 (= −10000−5000−3000−8000), cashAvailable −43000,
equipmentOwnership 12000, integer-cents subtraction, zero rounding surface.
Boundary control: zero cash remains complete-valid. Arithmetic body
byte-identical pre/post repair (subtraction chains unchanged — verified by
extraction diff, no rounding surface introduced).

**Atom 5 — formatCents discrimination: PASS byte-exact.** lifecycle.ts is not
even in the PR — formatCents byte-identical, negative rendering remains
`$-100.00` shape. Zero positive-path drift. The truth-preservation argument
for the unconventional sign order is carried in the oracle record per alva's
pin.

**Atom 4 — render truth non-suppression: not re-executed here** (rendered
genuine-path surface owned by atlas/release-tester per adjudication; alva
byte-verified the render chain). This lane's verdict covers the computation
and format planes.

## Convergence note

Three independent derivations now agree exactly (alva 6/6, gino 13/13, this
lane). The ex-ante oracle discipline operated as designed — the standard was
committed before repair bytes existed and the repair satisfies it without
adjustment. Landing-integrity commitment armed for this lane: post-merge
canon bytes byte-identical to verified PR head 5f8f0bdb0b. PR193 (0261)
landing verification likewise remains armed.

— angel, corroboration lane
