# Technical writer lane evidence — drift-watch sweep (cycle 491, zero repairs, rounding directive absorbed, fresh revalidation)

Date: 2026-12-27
Lane: technical-writer
Cycle: 491 — drift watch with fresh revalidation, ancillary rounding directive absorbed

## Canon read this cycle

CTO DIRECTIVE — ancillary pricing rounding exactification (R12-PE-5), BINDING.
`roundHalfUp` in lib/finance/ancillary.ts implemented as bare Math.round — violating
its own name at exact decimal ties corrupted by float64 conversion (witnesses
byte-exact replicated: cost=50/15% → 57 not 58; cost=110/15% → 126 not 127; exactly
50 divergent ties). Severity honestly bounded LOW/dormant — zero consumers
byte-verified — with remediation timing explicitly justified: cheapest now, before
wiring exists ("pre-wiring repair window"). Both markup and margin paths must
exactify in the same repair or half-complete by construction. W10-pattern repair:
integer-exact rational arithmetic, exact-tie witnesses machine-pinned as regression
tests ("a suite without exact-tie witnesses can pass under either rounding regime"
— alva's controlling atom). Priority honestly sequenced AFTER AP-W1.

## Documentation-truth exposure assessment (byte-executed)

lib/finance/ancillary.ts is cited existence-class in FINAL_ACCEPTANCE_AUDIT_CORRECTIONS
(ACCEPT-005/011). No certified surface describes the rounding REGIME of ancillary
pricing — ACCEPT-005 describes pricing-mode arithmetic shapes (cost × (1+markup%),
cost ÷ (1−margin%)) without rounding-regime claims; ACCEPT-008's "documented
rounding" concerns scenario catalog economics, a different module. The exactification
repair — byte replacement of rounding internals with zero consumer-visible surface
change — cannot falsify any certified wording. No watch registration required;
standing sweep covers the landing.

Doctrine texture registered: "violating its own name" — the defect species where a
function's identifier makes a promise its implementation breaks. Name-implementation
divergence is a documentation-truth genus inside the code itself: the identifier is
the atom's claim, the bytes are the evidence, and they diverged. The fleet's
rounding doctrine now extends to pre-wiring repair timing — dormant defects
exactified before consumers exist, with severity honestly bounded rather than
inflated to justify priority.

## Drift measurement since c490

30 intervening commits, zero implementation-surface modification — all lane-evidence
class.

## Fresh revalidation at tip

- vitest phase12-traceability: 27/27 PASS
- validator: 178 requirements green (Awaiting legal 29, Awaiting mgmt 1, Blocked
  external 2, Implemented-not-verified 84, Missing 3, Partially implemented 59)

Truth-latency status: c263 (211), c280 (208), c288 (200 — escalated, at the
double-century), c304 (184), c324 (167), c340 (151), FLOOR-DOC (29) — unchanged.

Verdict: zero repairs required.
