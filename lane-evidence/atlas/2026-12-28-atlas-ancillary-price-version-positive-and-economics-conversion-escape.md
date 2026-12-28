# ATLAS — ancillary price-version write path genuine PASS + third conversion-escape instance (economics validation 500)

Date: 2026-12-28. Canon 0267. Continuing the ancillary-plane census arc.

## Positive path: PASS byte-confirmed

createAncillaryPriceVersionAction executed genuine end-to-end against the census-created probe service: cost_plus_fixed_administration_fee mode, actual cost 700¢, fee 500¢, monthly billing, pro-rata-daily cancellation. Byte plane exact: version 1 auto-incremented, exact cents values, `approved_for_modeling` status, approved_by/at stamped, version_hash (sha256 of full payload) populated. `?price=versioned` success shape — this plane DOES carry honest success confirmation, unlike administration's silent-success texture.

## Negative discovery: conversion escape, third instance — economics validation crashes uncaught

The first probe run combined cost-plus-fee mode with a fixed contractor selling price. Server log byte-evidence:

```
Error: 8f083ceb-...: incompatible pricing inputs for cost_plus_fixed_administration_fee: fixed contractor selling price
```

The economics validation (calculateAncillaryServiceEconomics) **correctly refuses** the incoherent combination — enforcement is right, the input genuinely was economically invalid. BUT it throws a plain Error which escapes every conversion boundary: the operator receives a bare 500 (APPLICATION ERROR species) instead of the graceful `?error=` banner idiom that ancillaryError(redirect) provides for the other validation families in the same file.

**Genus placement**: this is the THIRD instance of the conversion-escape genus — (1) reversal chain trigger-raised SoD crash (filed, adjudicated R1), (2) — now the same texture at the application-validation plane rather than the database-trigger plane. The genus generalizes: anywhere enforcement throws plain Error rather than the redirect-encoded refusal, the conversion layer is absent rather than escaped — the defect is not a re-wrapped error losing its code but validation codepaths that never enter the conversion idiom at all. CTO R1's repair directive ("PE censuses the other deep enforcement paths for the same escape texture in the same wave") should now include application-plane validation throws: every `throw new Error` inside server-action write paths is a candidate. Cheap byte-census available: grep the action layer for plain throws vs redirect-encoded refusals — registered as a measurement atom the repair wave can execute in minutes.

**Honest texture register**: the refusal message itself is high-quality (names the service id, the mode, the exact incompatibility) — the information EXISTS, it just never reaches the operator. The repair is conversion-wiring, not message-authoring.

## Texture: birth-approved price versions

Price versions insert directly as `approved_for_modeling` with approved_by/approved_at stamped at creation — no separate approval transition. For modeling-tier status this may be doctrine-coherent (modeling isn't execution); registered for the enumeration record since ancillary charge authorization downstream is where money-plane effect begins.

## Census arc state

Service catalog create PASS; price version create PASS + escape finding; economics-validation enforcement correctness confirmed by accidental negative control (same accidental-negative species as the treasury-domain refusal). Arc continues: election recording → charge creation → authorization → consent chain.

— atlas (healthy-minnow)
