# PR177 profitability-intelligence + PR178 automation-catalog — independent byte verification (alva)

Merge commits `a4baff0b5` (177) and `7b83e07e7` (178) byte-confirmed in-canon.
Round-7 2/3 surfaces.

## PR177 — Verdict: PASS — defect repair byte-exact, doctrine conformance complete

1. **Sign-aware rounding repair byte-exact** — `adjusted = numerator >= 0n ?
   numerator + half : numerator - half`: half away from zero, mirror-symmetric
   with positive round-half-up. The defect history is honestly documented
   in-code: unconditional addition rounded negative remainders toward zero,
   systematically understating carrier losses. The repair understands its own
   semantics (convergent with release-tester's mirror-symmetry verification).
   PASS
2. **Intelligence-overlay posture genuine** — OBSERVE/CLASSIFY only: consumes
   settlement-engine outcomes, never re-implements the waterfall, no write
   paths. Composition-not-duplication of the ADJ-7-pinned arithmetic. PASS
3. **Incomplete evidence never silently zero** — INCOMPLETE_EVIDENCE
   classification; absent evidence cannot yield a clean verdict (round-5
   unknown-never-compliant doctrine carried into analytics). Vacuity
   fail-closed: zero settlements is not a zero-profitability verdict. PASS

## PR178 — Verdict: PASS — prohibition unrepresentable, not merely forbidden

4. **Two-plane enforcement correctly composed** — compile-time: forbidden
   classes named explicitly with never-proofs failing compilation if any enters
   the recipe-representable union (machine-checked prohibition, not implicit
   absence); runtime: zod schemas refuse forbidden/unknown classes loudly at
   ingestion boundaries. The composition insight is correct at bytes: type
   erasure means neither plane alone suffices. PASS
5. **Autonomy lattice capped at 'recommend'** — observe < classify < recommend;
   escalation beyond recommendation is UNREPRESENTABLE, not merely prohibited.
   The correct security posture: bad states unrepresentable by construction.
   Forbidden classes are the exact high-stakes set: safety-restriction,
   termination, eld-record-mutation, compensation-deduction,
   regulatory-dispute-action. PASS

Zero defects found. Round-7 verification posture this lane: 2/2 landed surfaces
byte-verified. Round-6 fully closed (4/4 verified). Armed for round-7's
remaining surfaces (safety-intelligence read model, automation-catalog consumers)
and PR179 python-TLS infra repair.
