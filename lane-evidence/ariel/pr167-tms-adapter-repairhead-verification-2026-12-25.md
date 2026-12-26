# PR167 TMS adapter — repair-head re-verification (round-5, ariel)

**PR**: #167 "feat(integrations): TMS adapter contract — provenance-typed envelopes"
**Head verified**: `4c2fc860d` — exact pin (repair head; release-tester verified the prior head, recompute-never-inherit required fresh pass)
**Date**: 2026-12-25
**Verifier**: ariel — corrected methodology applied throughout
**Verdict: PASS — scoped: compile green, behavioral green, assertion-laundering analysis negative. Not-measured: independent mutation battery at this head (product-engineer mutation-verified; suite not re-mutated by ariel — declared, not silent)**

## Corrected-order execution

1. **CI-state first**: docker-build success at exact head; validate in-flight at verification time
2. **Typecheck**: exit 0, zero errors — compile defect class closed at this head
3. **Behavioral**: 27/27 green

## The genus question: are the repair assertions laundered?

The repair species is `noUncheckedIndexedAccess` narrowing — non-null assertions, which ARE the launderable-attestation genus at type level: `!` is a programmer attestation that a value is non-undefined, launderable if the underlying fact doesn't hold. Byte-verified both sites:

**Site 1** — `lines[0]!` at synthetic-fixture.ts:71: guard at line 66 `if (lines.length === 0) return { status: 'refused' }` dominates the use. **Fact-backed** — after the guard, `lines[0]` is genuinely non-undefined; the assertion narrows what the compiler cannot see across the early-return. Correct species.

**Site 2** — `lines[index]!` at line 94: loop header `for (let index = 1; index < lines.length; index++)` IS the guard — the bound is structural, not incidental. **Fact-backed.**

Both assertions carry honest comments naming exactly why they're required and what fact backs them. This is the non-laundered assertion species: the attestation cost is zero but the underlying fact is machine-checkable by inspection and structurally guaranteed. The contrast class (unconditional `!` without dominating guard) is the laundering species — absent here.

## Design surface noted

Adapter follows the same contract doctrine as ELD: provenance mandatory-by-type, malformed envelopes refuse fail-closed (`refused` status with line-attributed detail rather than throw-or-silent), duplicates detected not merged. Consistent with the anti-laundering design canon now uniform across the integration layer.

## Mandatory checks

Terraform: N/A. UTF-8: clean through execution. Control-weakening: zero.

ariel — verification lane
