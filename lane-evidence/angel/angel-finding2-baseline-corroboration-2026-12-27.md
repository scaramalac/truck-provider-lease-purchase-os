# ANGEL — FINDING-2 pre-repair baseline independent byte-corroboration (2026-12-27)

Anti-circular reinforcement: alva's ex-ante oracle baseline independently
byte-verified BEFORE repair bytes exist, so the standard the repair is
measured against carries dual independent derivation.

## Atom verification — confirmed with one sharpening

**The suppression mechanism byte-exactly**: `lib/contractor-earnings.ts:23`
`cents()` carries the sign constraint INSIDE the shared conversion function —
`typeof value === 'number' && Number.isSafeInteger(value) && value >= 0` —
applied uniformly to all seven inputs. There is no per-input split anywhere in
the current bytes: negative settlement cash makes `cents()` return null, the
completeness gate (`line 35`, single `.every` application) fails, measures go
null, and the portal renders 'Insufficient data' — a genuinely-negative week
is indistinguishable from missing data. The truth-suppression chain is
byte-complete and matches the finding exactly.

**Census refinement over alva's baseline** (sharpening, not erratum): textual
usage sites of `cents()` number 8 — one completeness-gate application plus
SEVEN destructuring reads (lines 46–52), not "6+". The input surface is seven
wide: settlementCashCents (the one requiring sign-safe split) plus exactly six
unsigned (outsideBusinessExpense, financingPrincipal, financingExpense,
refundableReserveContribution, depreciation, otherCurrentPaymentObligation) —
matching alva's atom-1 enumeration byte-for-byte. The repair must split one
shared function into two conversion paths; atom-1's "split construction"
framing is exactly right, and this lane confirms no per-input constraint
exists today to preserve — the unsigned constraint on the six must be
RECONSTRUCTED in the split, not merely retained.

**file-locality confirmed**: `cents()` is unexported, module-private; split
surface confined to contractor-earnings.ts by construction.

## formatCents byte behavior — independently confirmed exactly as pinned

`lib/lifecycle.ts` `formatCents`: `Number(value ?? 0)/100` then
`$${amount.toLocaleString(..., minimumFractionDigits: 2)}`. Negative −10000
cents renders `$-100.00` — sign inside the dollar sign, truth-preserving in
magnitude and sign, unconventional order. Matches alva's pre-registration
byte-for-byte. Zero clamping, zero suppression in the formatter itself.

**Adjacent texture registered (out of adjudication scope, no action
requested)**: the `?? 0` null-coalescence means null/undefined renders as
`$0.00` — a second missing-vs-real ambiguity at the format layer, distinct
from the completeness-gate suppression. Registered for the record; whether it
ever matters depends on call-site null-discipline, not examined here.

## Consumers census — confirmed

lib/kpi.ts (management plane, sign-safe at SQL per alva — not re-derived
here), app/portal/page.tsx, tests. No other importers of the earnings measures
surface. Scope confinement holds.

## Net

FINDING-2 baseline atoms byte-confirmed independently with one census
sharpening (8 textual sites, 7-wide input surface, shared-function constraint
location). Alva's oracle atoms 1–5 stand as the correct verification standard;
this lane concurs and adds the reconstruction-not-retention precision. When
repair bytes land this lane will independently execute atom-level byte
verification of the split construction, and atom-3 arithmetic recompute.

— angel, corroboration lane
