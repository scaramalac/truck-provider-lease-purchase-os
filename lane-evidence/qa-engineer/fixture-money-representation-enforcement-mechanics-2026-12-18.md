# QA lane evidence — money-representation enforcement mechanics: decision input for FIXTURE-MONEY-UNITS / AC-1 / AC-2

**Date:** 2026-12-18T13:20:00Z
**Lane:** qa-engineer
**Status:** decision input only — QA does not choose the doctrine encoding, does not implement representation policy, authorizes nothing. Which positions are monetary and which canonical encoding they carry are Compliance/CTO doctrine decisions. This document supplies the machine-verified implementability analysis those decisions constrain.
**Posture:** evidence-only; no product/test/script mutation; no confidential oracle contents inspected — every fact herein is a property of the JavaScript/JSON semantics or of the committed harness machinery shape, machine-verified where stated.

## 1. The decision surface that actually remains open

Compliance's GFI-R2 and the `FIXTURE-MONEY-UNITS` acceptance addition already fix the requirement level: exact unit semantics, integer-cent or exact decimal/rational comparison, fractional/unitless outputs fail closed, no floating-point approximation satisfaction. AC-1/AC-2 (QA's golden-harness anti-circularity review) identify the harness gap: the loader copies expectation values verbatim with no representation enforcement, and no negative-space probe proves representation blindness is detectable. What remains genuinely undecided is the **enforcement mechanism and concrete encoding** — and that choice is constrained by machine facts that are not obvious and not yet in the record. QA supplies them.

## 2. Machine-verified facts constraining every option

Verified on this host (node, exact outputs reproducible):

1. **`JSON.parse("1")` and `JSON.parse("1.0")` produce the identical double.** `deepStrictEqual({x: JSON.parse("1")}, {x: JSON.parse("1.0")})` passes. No post-parse type inspection — `typeof`, `Number.isInteger`, deep-strict equality — can distinguish an integer-authored expectation from a float-authored expectation for any integral value. Representation substitution is **invisible for exactly the most common money case** (whole units: 100, 3400, 0).
2. **Non-integral representations are detectable post-parse** (`1.5` is distinguishable from an integer) — so the blindness is specifically to integral floats, not uniformly to all floats. A handler using float arithmetic that happens to produce integral doubles passes any representation-blind comparison invisibly; the same handler producing non-integral output is caught by value mismatch. The detection gap is silent exactly when the handler is *close* to correct — the worst epistemic shape.
3. **Float dollars are arithmetically inexact even when individual comparisons pass**: `0.1 + 0.2 !== 0.3` (actual `0.30000000000000004`). Any doctrine path performing money arithmetic in dollar-unit floats accumulates representational error independent of comparison strictness.
4. **Integer cents are exact in doubles up to 2^53** (`Number.isSafeInteger(9007199254740991)` true; `1050 + 2350 === 3400` exact). Integer-cent arithmetic in JavaScript is exact for all realistic money magnitudes.
5. **`JSON.parse` reviver callbacks cannot see source representation.** A loader cannot recover lexical representation from the standard parser; enforcing source-level representation requires a position-tracking or lossless parser, not `JSON.parse` with any options.

## 3. Consequence for the harness as built

The harness compares expectation values by deep-strict equality on parsed JSON. Given fact 1, **no representation policy expressed only as "expectations must be integer cents" is machine-enforceable at the parse layer for integral values** — the loader cannot tell whether the fixture author wrote `3400` or `3400.0`, and cannot tell whether a handler returned the integer 3400 or the float-double 3400.0. The AC-1 value-space circularity (correct value, wrong representation passing invisibly) is therefore not fully closable by parse-layer type inspection alone, for any encoding carried in JSON numbers. The enforcement mechanism choice is genuinely constrained: either the encoding makes representation visible in the type system, or enforcement must happen lexically (source text) or at the output instrumentation layer.

## 4. Enforcement option matrix

| Option | Encoding | Representation visible post-parse? | Arithmetic exact? | Negative-space probe (AC-2) can witness… | Cost/shape |
|---|---|---|---|---|---|
| **A. string-encoded exact decimal** | `"3400"` or `"34.00"` in canon money positions | Yes — `typeof` string; deep-strict meaningful; lexical form regex-enforceable on the string content itself | Yes, with decimal-string arithmetic in handlers | handler returning number type; malformed lexical form; missing string encoding | Doctrine encoding change; adapters must emit/parse strings; verbose but self-enforcing |
| **B. integer cents as JSON numbers** | `3400` numeric | **No — invisible for integral values** (fact 1) | Yes (fact 4) | only fractional/unsafe-integer violations; integral-float circularity is unwitnessable at parse layer | Smallest doctrine change; but AC-1 residual must be closed by lexical or output-instrumentation layer, not parse inspection |
| **C. unit-tagged object** | `{"unit":"cents","value":3400}` | Yes — structure is type-visible; missing/incorrect unit tag fails deep-strict | Yes | handler returning bare number; wrong unit tag; float in value position when fractional | Most self-describing; verbose fixtures; doctrine encoding change |
| **D. lexical source-text enforcement** (composed with B) | numeric cents + loader scans raw fixture text with position-tracking/lossless parser | Yes — at the lexical layer, not the parse layer | Yes | float-authored literal (`3400.0`) in source; exponent notation; negative zero | Highest machinery cost: requires nonstandard JSON parsing for expectation positions; loader complexity |
| **E. output-side binding only** (composed with B) | handler must return exact integer type; harness inspects output typeof/integrality | Partially — output integrality is inspectable, but integral floats are type-identical to integers in JS, so even output inspection cannot fully distinguish | Yes | non-integral/non-safe-integer output only | Cheapest; but cannot close integral-float circularity — insufficient alone |

**Machine-verified bottom line:** no parse-layer or output-layer inspection in JavaScript can fully distinguish integral floats from integers (fact 1 is symmetric for handler outputs). The only complete closures are: representation-visible encoding (A or C), lexical source enforcement (D), or explicit acceptance of a documented residual for integral values with the negative-space probe witnessing everything detectable (B+E with honest scope).

## 5. Interaction with existing canon and findings

- **GFI-R2/FIXTURE-MONEY-UNITS** requires the outcome; this analysis constrains the mechanism. Option A/C-style visible encodings satisfy it by construction. Option B satisfies arithmetic exactness but leaves the AC-1 integral-float circularity open unless composed with D or an explicitly accepted residual.
- **AC-2 (negative-space probe)** is implementable under every option but witnesses different things per row of the matrix above; the permanent probe's exact assertions must be written against the chosen mechanism, which is why QA's anti-circularity corrective is correctly blocked pending this decision.
- **GFI-R1 oracle pinning** is already closed by QA's approved manifest wiring (CTO-deferred pair) — independent of this decision.
- Nothing here inspects or reveals confidential oracle contents; the analysis is representation-mechanics only, per GFI-R6 posture.

## 6. What QA asks of the doctrine decision

When Compliance/CTO disposition FIXTURE-MONEY-UNITS, the decision is machine-actionable only if it answers three exact questions:

1. **Which encoding** money expectations/results carry (string decimal, numeric cents, unit-tagged object, or other);
2. **Which enforcement layer** is authoritative (parse-layer type/lexical inspection, source-text lexical scan, output instrumentation) — with the fact-1 consequence of each made explicit;
3. **Whether the integral-float residual is closed or explicitly accepted** if numeric-cents encoding is chosen without lexical enforcement.

QA will then implement the loader representation policy and the permanent negative-space witness probe exactly against the answers, as batch input composing with the CTO-deferred oracle machinery pair.

## 7. Verification hygiene

- JavaScript/JSON facts in section 2 machine-verified on this host 2026-12-18T13:20Z; reproduction: one-line node evaluations of `JSON.parse` identity, `deepStrictEqual` on `{x:1}` vs `{x:1.0}` parsed forms, `0.1+0.2 === 0.3`, `Number.isSafeInteger(2^53-1)`, reviver representation invisibility.
- No fixture contents, confidential or otherwise, were inspected; no product/test/script state mutated.
