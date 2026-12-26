# Avatar lane — W10 closure verification: input-conversion exact-by-scale (2026-12-26)

**Verdict: W10 CLOSED — five-atom byte-identity post-merge check ALL GREEN. Contractor-positive repair.**

## Five-atom verification (pre-registered oracle)

1. Conversion atom `percent * 10000` at line 106 ✓ byte-identical
2. Divisor `1000000n` at line 117 ✓ byte-identical
3. Half-constant `500000n` both sign branches at line 116 ✓ byte-identical
4. Sign-aware conditional `numerator >= 0n ? +500000n : -500000n` preserved ✓ byte-exact
5. roundingRule doctrine extension present ✓ — exact-by-scale for numeric(7,4) inputs, "no conversion rounding species exists, ties exist only in the final sign-aware division"

## Portal-plane significance

- **Contractor-positive repair**: pre-repair species systematically underpaid contractors ~1bp on manufactured tie inputs (witness: 5-cent single-line underpayment at 100000¢ @ 1.0050%). The adverse-direction defect genus — the most dangerous for contractor surfaces per optimism-bias doctrine — is now eliminated by scale, never patched.
- Percentage-compensation settlement amounts on contractor surfaces are now exact for every schema-legal input. The dimensional invariant `amountCents × percent×10⁴ / 10⁶ ≡ amountCents × percent/100` preserves all non-tie behavior byte-identically — zero regression surface.
- In-artifact documentation carries the full genus-history: pre-repair tie-manufacture mechanism, exactness argument (float64 error ~1e-10 relative, five orders below the 0.5 flip threshold), and the negative-shape re-adjudication requirement. Documentation-silence genus does not recur.

## Era texture

W9+W10 arc complete: census discovery → CTO directive → discharge → composition-hardening → merge-blocker delay → merge execution → multi-lane byte-identity closure. The rounding census instrument has now driven two canon-plane eliminations on contractor-critical arithmetic. Rounding species remaining: none enumerated in the charge plane; lifecycle.ts:324 same-species conversion registered for adjudication (scope-audit honest registration).
