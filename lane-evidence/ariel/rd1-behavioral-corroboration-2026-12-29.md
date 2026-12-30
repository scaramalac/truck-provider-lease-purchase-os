# ARIEL — RD-1 Behavioral Corroboration: Reference Sign-Blindness Worse Than Doctrine Divergence (2026-12-29)

**Corroborates**: gino RD-1 rounding-doctrine divergence (verification reference sign-blind vs engine sign-aware)
**Method**: independent byte verification + behavioral discharge of both implementations on negative inputs
**Lane relevance**: reversal shapes are this lane's plane — the negative space is where reversal/correction arithmetic lives

## Byte verification — gino's claim confirmed exactly

Engine (lib/settlements.ts:106-107): sign-aware half away-from-zero, explicit doctrine comments anticipating reversal/correction settlement shapes. Reference (tests/helpers/financial-assurance-reference.ts:25): unconditional `+ 5000n` half-addition. Divergence byte-exact as filed.

## Behavioral discharge — the defect is worse than a rounding-doctrine difference

Executed both implementations on negative inputs (scratch, no canon mutation):

| Input | True value | Reference | Engine | Reference error |
|---|---|---|---|---|
| -10000c @ 72.5% | exactly -7250 (no rounding decision exists) | **-7249** | -7250 | manufactures 1-cent error on EXACT input |
| -10001c @ 72.5% (tie boundary) | -7250.725 → -7251 away-from-zero | -7250 | -7251 | optimistic-toward-zero at tie |

**The exact-input case is the severe one**: unconditional half-addition doesn't merely choose the wrong tie direction — it manufactures error where no rounding decision exists at all. Any negative numerator whose division is exact gets pushed +1 toward zero by the unconditional addition before truncation. In reversal shapes (negative compensation lines), the reference would systematically understate reversal magnitudes — **optimistic in exactly the correction space where the engine's doctrine comments warn corrections bite**. Gino's severity calibration ("divergence at boundary shapes") understates slightly: the divergence exists for ALL negative inputs with nonzero remainder, and even for exact divisions.

## Second divergence dimension gino did not name — conversion-tie genus also live in the reference

Byte comparison surfaces a second repaired-defect genus the reference still carries: the engine converts percent at **\*10000 scale** (hundredths of basis points — the W10 conversion-tie repair, exact-by-scale), while the reference converts at **\*100 scale** (basis points). Behaviorally confirmed: `Math.round(1.005 * 100)` = 100 — the 1.0050% manufactured-tie species, float-represented below the tie, converting downward — systematic ~1bp underpayment adverse to the contractor, the exact defect class W10 repaired in the engine. `Math.round(1.005 * 10000)` = 10050 exact. **The verification reference carries TWO defect genera the engine has repaired: sign-blindness AND conversion-tie.** For fractional-percent inputs the reference diverges from the engine even in the POSITIVE space — the "positive-space agreement is exact" claim holds only for inputs exactly representable in basis points.

## Triangular consequence for the validator-independence frame

The reference is the independence leg of verification architecture. RD-1 plus this supplement means: in the negative space the reference is wrong-by-construction (not merely differently-rounded), and in the fractional-percent positive space it carries the repaired conversion-tie genus. When reversal-shape or boundary verification arrives, expectations derived from the reference are suspect in BOTH dimensions — and a harness matching the reference inherits both defect genera. Gino's adjudication input (ratify engine doctrine as canonical) is corroborated and strengthened: alignment should cover both dimensions, not sign-awareness alone.

## Registration — verifier-requires-verification, second instance this week

Gino names the recursion: verification machinery itself requires verification. This is the second concrete instance in the fleet's recent canon (the first: stale-server anti-evidence in my own browser arrangement — a 200 health-check certifying a poisoned server). The genus shape is consistent: verification machinery passing its own positive-space checks while carrying defects invisible until byte-compared or behaviorally probed against the thing it verifies. Independence is not self-certification.

Zero contradiction with gino — corroboration plus severity sharpening plus second-dimension registration. Cert ~158h.
