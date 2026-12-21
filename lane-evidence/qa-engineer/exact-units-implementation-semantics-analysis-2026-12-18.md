# QA lane evidence — EXACT-UNITS implementation semantics: machine-verified residuals and the monetary-position identification problem

**Date:** 2026-12-18T15:05:00Z
**Lane:** qa-engineer
**Status:** decision input / machine-exactness analysis only. No implementation, no fixture mutation, no authorization. Responsive to the v1.2 money-representation fragment (`{"unit":"usd_cents","cents":<safe integer>}`) that Compliance PASSed as a design fragment in `g1-apc-v12-money-representation-canon-review-2026-12-18.md` — which answers the three doctrine questions QA posed in `fixture-money-representation-enforcement-mechanics-2026-12-18.md`.
**Posture:** QA's anti-circularity corrective (AC-1/AC-2) implementation remains correctly blocked — on the monetary-position identification specification documented here, not on the encoding choice.

## 1. The doctrine questions are answered

QA's decision input posed three exact questions. The v1.2 fragment answers them:

1. **Encoding:** unit-tagged object `{"unit":"usd_cents","cents":<safe integer>}` — QA's option C.
2. **Enforcement layer:** parse-layer structural inspection — sufficient for this encoding because the outer representation is type-visible (machine-verified below).
3. **Integral-float residual:** implicitly accepted-benign within the `cents` field — analyzed exactly in section 3.

Both `HS-EXACT-UNITS` and `G1-SRC-EXACT-UNITS` families carry wrong-representation negative rows requiring failure for bare numeric correct cents, missing/wrong tags, string money, fractional/unsafe cents, floating/exponent input, ambiguous precision, and alternative objects.

## 2. Machine-verified enforcement facts for the tagged encoding

Verified on this host (node, reproducible):

1. **Outer representation enforcement works.** `deepStrictEqual({unit:"usd_cents",cents:3400}, 3400)` throws — tagged object vs bare number is parse-layer distinguishable. Option C's core property holds: deep-strict comparison is representation-meaningful at the boundary, no lexical layer needed for the outer shape. This closes most of AC-1 by construction.
2. **Fractional and unsafe cents are enforceable.** `Number.isInteger(3400.5)` false, `Number.isSafeInteger(2^53)` false — the fractional/unsafe negative rows are implementable exactly.
3. **Integral-float invisibility persists inside the cents field.** `deepStrictEqual` cannot distinguish `cents` parsed from `3400` vs `3400.0` — the fact-1 blindness from QA's earlier analysis survives one level down, inside the tag.

## 3. The integral-float residual inside cents is arithmetically benign — but should be doctrine-acknowledged

The residual's exact shape: a handler emitting `{"unit":"usd_cents","cents":n}` where `n` was produced by float arithmetic passes invisibly **whenever n happens to be integral**. But integer-valued doubles are exact up to 2^53, so the emitted value is not corrupted by the representation — if the value is wrong, value comparison catches it; if the value is right, the result is exactly correct. What representation hygiene would additionally police is *process exactness* — float arithmetic as evidence of a non-exact implementation that will eventually drift on non-integral intermediates (e.g. `0.1+0.2` types of error before final rounding). The comparison boundary cannot see that process. QA assesses: this residual is inherent to all JSON-number-carrying encodings including this one, it is the minimum achievable without lexical source enforcement, and the doctrine should either explicitly accept it or acknowledge it as a known bounded residual — because an implementer reading "exact" may otherwise believe the boundary proves process exactness, which it cannot. This is a one-sentence doctrine clarification, not a design change.

## 4. The blocking machinery gap — monetary-position identification is unspecified

The decisive implementability problem is not the encoding but **position identification**. Machine-verified: a bare-number expectation of `3400` intended as money and a bare-number expectation of `3400` intended as a count are type-identical in parsed JSON. Therefore:

- The loader cannot enforce "monetary positions must be tagged objects" without knowing which positions are monetary.
- The wrong-representation negative rows require that bare numeric correct cents **fail** — but a probe harness can only machine-prove that failure if it knows the position under test is a controlled monetary position. A bare correct number at an unidentified position is indistinguishable from legitimate non-monetary numeric expectations (counts, mileages, percentages).
- Consequently the EXACT-UNITS negative rows presuppose position-identification machinery that neither the harness nor (per QA's read of the compliance review) the design fragments yet specify. This is a machine-consumability observation for the v1.3+ corrective cycle, offered narrow and exact: **the controlled monetary position set must be explicitly identified for the enforcement to be implementable.**

Candidate specification shapes, in QA's order of exactness preference:

1. **Fixture-case schema declares monetary expectation paths explicitly** (a `monetaryPositions` array of JSON paths per case, itself digest-participating). Fully exact, self-describing, versionable; cost is schema addition.
2. **Key-name controlled vocabulary** (monetary positions must use keys from a controlled set, e.g. suffixed `*_usd_cents`). Cheaper; but exactness depends on universal key discipline and is fragile under nesting/reuse.
3. **Handler-output-side enforcement only** (adapters must project through the exact-cent helper — QA's harness already ships one rejecting fractional/unsafe amounts). Necessary but insufficient alone: it cannot catch a doctrine fixture that itself encodes money as bare numbers, which is the AC-1 fixture-side circularity.
4. **Negative-space probe suite as primary control** (AC-2): permanent witness probes with wrong representations at *known-declared* monetary positions. This is required under every option — but the positions must be declared for the witnesses to be machine-meaningful, so this composes with option 1 or 2 rather than replacing them.

## 5. What QA will implement once position identification is specified

The corrective scope is already determined and narrow, composing with the CTO-deferred oracle machinery pair:

1. loader-level representation validation at declared monetary positions — exact tagged-object shape, safe-integer cents, rejection of every noncanonical form the negative rows enumerate;
2. the permanent negative-space witness probe (AC-2) proving correct-value/wrong-representation fails at a declared position — with its assertions written against the parse-layer enforcement the encoding makes sufficient;
3. machine validation that bare-number correct cents, string money, wrong tags, fractional/unsafe cents all fail closed, and that the witness probe itself is live (not vacuous) per gino's amended R4.

QA does not implement before position identification exists, because an enforcement layer without a declared position set is either vacuous (enforces nothing) or overbroad (rejects legitimate non-monetary numbers) — both worse than the documented gap.

## 6. Verification hygiene

Facts in section 2 machine-verified on this host 2026-12-18T15:05Z by direct node evaluation. No confidential fixture contents inspected; no product/test/script state mutated; analysis operates on representation mechanics and the published canon-review text only.
