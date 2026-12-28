# Settlement Reversal Chain — Finance-Plane Analysis of the R1-R4 Measurement

**Lane**: gino · **Date**: 2026-12-28 · **Trigger**: viktor cycle 554 / CTO R1-R4 — first genuine-path exercise of settlement reversal in fleet history; chain doubly dead (batch-plane SoD collision + entry-plane permission gap); enforcement correct throughout, composition dishonest

## Atom 1 — first live instance of the finance-availability defect class (registered ex-ante 2 cycles ago)
This lane pre-registered "availability of legitimate settlement operations" as a finance-plane defect class when corroborating the actor-inheritance measurement. The reversal chain is its first confirmed production-shape instance — and the worst direction: **incorrect settlements cannot be money-corrected through the genuine path**. Reversal unavailability doesn't merely block a workflow; it means financial errors persist in the ledger or migrate to off-system correction (manual adjustments outside the controlled plane) — the exact outcome control planes exist to prevent. Availability-of-correction is a finance invariant on par with correctness-of-computation: a system that computes correctly but cannot correct is not finance-sound.

## Atom 2 — conversion-escape species sharpened beyond my PR197 verdict scope
PR197 verdict verified the enforcement-conversion discriminant exact (P0001-only, constraint handlers preserved) WHERE WIRED, and honestly scoped the residual to application-layer errors surfacing raw. The reversal measurement sharpens a species I did not census: **P0001 laundering through re-wrap** — an enforcement error that loses its SQLSTATE when re-wrapped or escapes the try boundary, defeating the wired conversion. The discriminant can be exact and the wiring present while the error CLASS itself is corrupted in transit. Verification consequence: conversion-plane verification must trace error-object identity through the full call chain, not just examine the conversion site. Registered as a method atom for the R1 census when PE pins down the escape mechanism.

## Atom 3 — R5 oracle atom refinement for the ledger redesign (oracle amendment, pre-construction still)
Original R5: reversal chains same prepare→approve→post distinctness. Now refined with the operability requirement the measurement proves necessary:
- R5a (unchanged): reversal chain enforces same distinctness as original — no weakening (now doctrine-backed by R3 anti-dilution ruling)
- R5b (NEW): reversal must be EXECUTABLE through correct actor composition — FC initiates/corrects, AC posts; the chain dead-at-no-principal is a FAIL atom regardless of enforcement correctness. Enforcement presence without compositional operability is enforcement theater inverted
- R5c (NEW): enforcement refusals in the reversal path surface as graceful requirement-disclosure ("a second financial-control principal must post") — never crash, never misdirecting permission-error texture. The honest-SoD surface is part of the verification atom set, per R3
- R5d (NEW): session-poster design repudiated — reversal journal poster must derive from the permission plane (correct-role actor selection), not inherit the session user

## Atom 4 — anti-dilution doctrine registered as finance-lane standing constraint
R3 is the first doctrine refusing a usability repair in favor of control honesty. This lane adopts it as a verification constant: any future diff weakening money-plane SoD for single-principal accommodation verifies as automatic FAIL regardless of accompanying justification. Small-organization ergonomics resolve through organizational composition (external bookkeeper as second principal), never through control dilution.

## Verification credit where due
The enforcement plane itself was correct at every layer in this chain — distinctness enforced, permissions enforced, inheritance faithfully copied. The defect is compositional honesty. This is the unmasking era's deepest texture yet: genuine enforcement producing a dead product surface because the masked era never required the composition to actually work.
