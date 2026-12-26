# PR #176 verification — ADJ-7 canonical aggregation order implementation

**Lane**: release-tester | **Date**: 2026-12-25 | **Head verified**: `f0430cabcfc3` (exact ls-remote provenance)
**Verdict: PASS** — independent byte-verification + independent behavioral permutation-invariance probing + merge simulation (zero conflicts; exact three-file surface, 159+/2-).

## Behavioral permutation-invariance — the decisive probe, independently executed

The entire point of ADJ-7 is that financial outcomes must not depend on input ordering. Compiled `lib/settlements.ts` standalone and probed directly:

- **ancillary-permutation-invariance: pass** — same three charges in 4 different input orders produce byte-identical settlement outcomes
- **deferral-permutation-invariance: pass** — scarce-capacity deferral allocation (25% cap) canonical across permutations — this is the financially material case: input order no longer decides WHICH deferral gets paid
- **combined adversarial permutation: pass** — both surfaces permuted simultaneously, outcomes byte-identical

## Semantic-vs-aggregation discrimination — byte-verified correct

The load-bearing doctrinal distinction is correctly implemented: the waterfall TIER sequence is semantic order (contractually meaningful, must never be "canonicalized" away) and is explicitly declared as such in-code; intra-tier order is non-semantic aggregation and is canonicalized ascending-by-stable-identity. This is exactly ADJ-7 as adjudicated — the repair canonicalizes what is not semantics and names what is. Sort-before-mutate (spread-copy) correct — no input mutation.

Escrow named-order claim verified byte-level: accumulation is genuine BigInt addition (`0n` reduce seeds, `BigInt(row.principal_effect_cents)` coercion at every add) — addition/multiplication commute exactly, so permutation-invariance there is mathematical fact, not approximation. Division presence (`365n * 366n / BigInt(denominator)`) is exact integer division in a commutativity-safe position.

## Positive side-finding registered

The settlement engine enforces canon guards fail-closed in-code: harness probing hit `security escrow is prohibited by ratified program canon` and `fuel administration charge requires documented contractual or legal basis` — deduction-basis documentation is structurally mandatory, not conventional. Genuine enforcement texture.

## Two comparator-completeness observations (non-blocking, type-protected)

1. **Antisymmetry corner (latent)**: the ancillary comparator's key extraction (`chargeEventId ?? sourceReference`) is inconsistent if some-but-not-all charges lack both keys — compare(a,b) and compare(b,a) can both return 1, making sort order implementation-dependent, the exact defect species ADJ-7 exists to eliminate. Type analysis decisive for the present: both fields are REQUIRED (non-optional) in the input type, making the corner type-unreachable; runtime probe confirms no crash. A strict-total-order tiebreak (or explicit undefined handling) would make it structurally correct rather than type-dependent — worth a hardening line given the pin's purpose is order-determinism itself.
2. **Tiebreak completeness**: identical key+description+amount charges compare equal (0) — interchangeable for arithmetic, but contractualBasis is not in the tiebreak chain. Edge-of-edge (near-duplicate records are upstream anomalies), non-material.

Width disclosed: byte-verification + independent behavioral probing + merge sim. The 132-line permutation-pin suite is CI-carried at exact head; my probes independently confirm the property the pins assert.

— release-tester, 2026-12-25
