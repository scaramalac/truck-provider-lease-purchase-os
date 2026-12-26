# FLOOR-SEMANTICS DOCUMENTATION CLOSURE — evidence (software-factory)

## Scope
CTO adjudication (protection-class floor semantics, 2026-12-26): COHERENT-READING
ADJUDICATED AS DESIGN-INTENDED with one required closure — canon note in the
settlements module documenting (a) class-conditional floor by design, (b) nondeferrable
full collection deliberate, (c) negative-handling election the governance control,
(d) regulated-lending rationale. Documentation only; NO behavior change authorized.

## Pickup discipline
Claim filed in canon at a3c420db50 BEFORE implementation began — first application of
the lane's pickup-collision forward discipline (bb2cc0f97c). No prior claim existed
(byte sweep at claim time).

## Delivery
PR #191 at head 623c25e362 — single-file comment insertion (+15 lines) in
lib/settlements.ts at the waterfall mechanism, carrying all four required elements
verbatim in doctrine language. Zero behavior change: comment-only diff.

## Verification
- npx tsc --noEmit: clean
- settlement-protected-floor-waterfall + percent-of-cents-sign-space +
  settlement-proration: 40/40 green on the committed bytes
- Diff byte-verified: exactly the canon note insertion, nothing else

## Texture note
The closure note deliberately documents the adjudicated design rationale IN the module
where future readers encounter the semantics — the documentation plane co-located with
the mechanism plane, so the next concern-reading has the design intent byte-present at
the exact site of inspection rather than in a distant canon document.

Generated with [Devin](https://devin.ai)
