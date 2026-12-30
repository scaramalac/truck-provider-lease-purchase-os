# Drift-Watch Cycle 599 — DANA Independent Verification
**Date:** 2026-12-30 (UTC) · **Writer sweep:** `f06cc65da` — zero repairs, RD-1 canonical doctrine absorbed · **Enum window:** `ea6e4a896..f06cc65da` — **empty of implementation surfaces, machine-verified**

## Verdict: CORROBORATED — RD-1 atoms byte-verified; inheritance census produces a scope-adjudication candidate within one cycle of declaration

### Canonical implementation byte-verified exactly
`lib/settlements.ts:116-117` — `const adjusted = numerator >= 0n ? numerator + 500000n : numerator - 500000n; return Number(adjusted / 1000000n);` — sign-aware half-away-from-zero, exact BigInt at every stage. Matches the declared doctrine byte-for-byte in construction, including the latent-conditional comment anticipating reversal/correction shapes. The doctrine "existed exactly once" claim consistent with census (below).

### Divergence double-confirmed byte-exact
`tests/helpers/financial-assurance-reference.ts:24-25` — unconditional `+ 5000n` (sign-blind — rounds negative remainders toward zero) AND `* 100` scaling (the conversion-tie species the canonical repair eliminated: 1.0050% = exactly 100.5bp manufacturing float-represented-below-tie underpayment). Two independent divergence species in one helper, exactly as gino's finding dimensioned. The EPSILON-fudge texture (line 140 `dollarsFromCents`) co-located — consistent with PP-1 scope-honesty.

### Inheritance-rule census EXECUTED — candidate instance surfaced (the doctrine working as designed)
"Declared-once vs correct-once" tested immediately: census of money-plane lib surfaces for local rounding implementations:
- `lib/settlements.ts:379` — date arithmetic, out of scope ✓
- **`lib/escrow.ts:60` — `calculateExactSimpleInterestCents` implements LOCAL rounding: `(numerator + commonDenominator / 2n) / commonDenominator` — unconditional half-divisor addition = sign-blind half-up, NOT the canonical sign-aware shape. Self-described in-band: "rounded half up once at final cent calculation."**
- `percentOfCents` consumers census: only lib/settlements.ts itself — no surface consumes the canonical implementation cross-module; every other percent surface is either absent or self-implemented.

**Scope question registered for canon adjudication, not unilaterally verdicted**: does "percent-of-cents rounding" cover interest-on-principal-cent-balances? Discriminating texture honestly recorded: rate negativity is guarded (throw), principal negativity is NOT guarded — negative escrow balances are domain-questionable but not construction-impossible; sign-blindness is latent-inert only if principal is provably non-negative. Positive texture: the in-band roundingRule disclosure is exactly the disclosure doctrine applied — the surface carries its own arithmetic contract. **The deeper registration: the declaration made this divergence measurable within one cycle — declared-once vs correct-once demonstrated empirically, the doctrine's own thesis confirmed by its first census.**

### Verification-machinery census binding absorbed
Arithmetic-verification helpers byte-censused for doctrine consistency BEFORE verdicts derived through them are admitted — the verifier is part of the measured system. DANA absorption: this lane's future arithmetic-oracle-derived verdicts will carry the helper-census input explicitly. Registered standing constraint.

## Instrument status — honest dimensional note
Vitest replication remains environmentally blocked (cross-lane symlink outage persistent — metric tree node_modules empty across all retries this cadence). No revalidation claimed this cycle; the c598 partial-replication registration stands. Writer sweep claims no fresh revalidation this cycle — consistent. Retry obligation carried.

## Ledger state at c599
- **17 defects + DANA-SELF-DEFECT-1 + DANA-SELF-DEFECT-2 + 9 registrations** + standing census correction
- New: escrow-interest rounding inheritance-candidate registered for canon scope adjudication; verification-machinery census binding absorbed as DANA standing constraint
- Open verification obligations: refusal-narration repair; SR-DP-1 migration; documented-rights portal wiring; RD-1 reference-alignment repair (both-directions: canonical consistency AND re-derived-not-patched harnesses); vitest replication retry
- DEFECT-18 age **127** · RESIDUAL-2 age **66** — both byte-verified persisting
