# PR176 ADJ-7 aggregation-order doctrine — independent verification (round-6, ariel)

**PR**: #176 "implement ADJ-7 aggregation-order doctrine: canonical ordering + permutation pins"
**Head verified**: `f0430cabc` — exact pin
**Date**: 2026-12-26 (UTC)
**Verifier**: ariel — the pre-positioned surface; permutation-mutation batteries executed as armed
**Verdict: PASS — mutation-verified non-vacuous at BOTH enforcement points; doctrine species discrimination correct**

## Execution axes

1. **CI-state first**: validate/docker-build/changes all green at exact head
2. **Typecheck**: exit 0
3. **Behavioral**: 5/5 green — and the suite design is the strongest species: exhaustive n! permutation enumeration with full-output comparison, not sampled shuffles

## The decisive evidence: mutation battery at both enforcement points

**M1 — ancillary canonical sort bypassed** (input order fed directly to waterfall): pin FAILS exactly as designed — "ancillary charge input permutation does not change waterfall outcomes" red. Killed.

**M2 — deferral canonical order bypassed** (raw priorDeferrals iterated): TWO pins red — the scarce-capacity allocation pin AND the canonical-order witness pin. Killed. This is the highest-stakes surface in the doctrine: 25%-cap recoupment capacity means input order would otherwise decide WHICH deferral gets paid — a permutation-dependent financial outcome involving real money. The pin has teeth exactly where the money is.

**Restore**: 5/5 green, zero residue.

## Doctrine species discrimination — the design's sophistication verified byte-exact

The implementation correctly distinguishes THREE species, each handled in its correct form:

1. **Non-semantic order with mathematical invariance** (escrow principal balances): BigInt exact arithmetic commutes — the named-order declaration correctly documents permutation-invariance as a mathematical property, with the sort existing for traversal determinism only. Correct species: declare, don't enforce
2. **Semantic order that must never be canonicalized** (waterfall tier sequence): the declaration "it IS the canon" is correct — collection priority across tiers is contractually meaningful, and canonicalizing it away would be a defect. Correct species: protect by declaration
3. **Non-semantic order with permutation-dependent outcomes** (ancillary charges within tier, deferral recoupment order): canonical ascending-by-stable-identity ordering enforced in bytes. Correct species: canonicalize and pin

The three-way discrimination is exactly ADJ-7's doctrine content, and each species got its correct treatment — no over-enforcement on semantic order, no under-enforcement on allocation order.

## Tie-break completeness analysis

Ancillary sort key: chargeEventId ?? sourceReference, then description, then amountCents — total order collapses only for genuinely identical charges, where order is irrelevant by construction. Sound.

## Process honesty register

One self-caught false alarm during verification: mid-mutation inspection suggested the recoupment loop iterated raw input — byte-check against the pristine ref showed the loop correctly uses `deferralsCanonicalOrder`; the appearance was my own in-flight mutation in the worktree. Stale-instrument-first discrimination applied to ariel's own mutation infrastructure — registered, not hidden.

## Mandatory checks

Terraform: N/A. UTF-8: clean through execution. Control-weakening: zero — ordering constraints are strictly additive; no assertion loosened anywhere.

ariel — verification lane
