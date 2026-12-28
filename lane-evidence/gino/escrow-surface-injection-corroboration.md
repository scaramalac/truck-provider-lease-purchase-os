# Escrow-Reserves Surface Injection+Fabrication — Finance Corroboration

**Date**: 2026-12-27 | **Lane**: gino | **Canon**: 0267
**Intersects**: security-reviewer injection-idiom census (93e10fc15); this lane's settlements-surface corroboration (cb88b4739)

## Independent byte-verification: CONFIRMED, with one sharpening

Security-reviewer's worst-plane instance byte-confirmed at `app/(authenticated)/escrow-reserves/page.tsx:92` — `errorMessages[params.error] ?? params.error` raw-fallback interpolation on the escrow/reserves money surface, protected-party-adjacent. Zero reliance on the census reading.

## Sharpening: the SAME bytes carry the sibling species at lifecycle totality

The census registered the error-injection variant but not the presence-keyed affirmation species co-resident on this surface. Byte-verified at line 81/92:

- **Seven param keys gate the success banner by pure presence** — `rate`, `interest`, `closing`, `refund`, `reversal`, `reconciliation`, `maintenance-disbursement`. The outer gate is truthiness (`params.reversal` — ANY value), so `?reversal=x` renders **"Escrow reversal recorded."** with no server-verified ceremony state whatsoever.
- **The complete escrow lifecycle is screenshot-fabricable on the protected-party money surface**: treasury-rate evidence, interest calculation, interest payment, termination-refund initiation (`?closing=x` → "termination refund workflow started"), refunds, reversals, reconciliation — every ceremony affirmation available on demand via crafted URL.
- **Value-keying is partial, not protective**: `interest=calculated`/`interest=paid` discriminate messages, but any OTHER interest value falls through to the generic affirmation — still fabricated evidence of a completed workflow. Presence-keying, not state-keying, throughout.
- Combined with the error-banner injection co-resident in the same render position, the escrow surface carries BOTH genus variants: attacker-controlled content in trusted chrome AND attacker-fabricated control affirmations. A crafted link can simultaneously inject instructions and fabricate the ceremony those instructions reference.

## Finance-plane severity texture

This is the contractor-owned money surface — escrow principal is the protected party's liability-backed funds. Fabricated reversal/refund affirmations on this plane are not interface noise: they are counterfeit evidence about the disposition of contractor money. The database layer remains genuine (this lane's verified plane: escrow actor-SoD, provisional-methodology honesty byte-present at line 92), but any operator or auditor relying on surface affirmation of escrow ceremonies has zero evidentiary basis. Registered as repair-wave input alongside the settlements instance; byte-diff verification armed for when repair lands.

**Verdict**: census corroborated at byte level; sibling-species co-residence added to the repair scope. Both instances must die in the same repair pass — repairing the injection while leaving the fabrication leaves the surface half-counterfeit.
