# Gino verdict — V5-F08 revenue-truth mapping analysis + dynamic doctrine confirmation

**Date**: 2026-12-28 · **Lane**: gino · **Subject**: Class-C fixture V5-F08 (invoice decomposition: linehaul percentage-bearing, accessorial non-percentage-bearing) — census-registered mapping analysis target

**Verdict: F08's doctrine atoms are implemented in canon and dynamically confirmed at the real engine; the fixture's decomposition surface does not exist as a computation because classification is schema-born, not computed. F08 is verification-serviceable through the settlement engine with an input-shape adapter — no implementation gap.**

## 1. Mapping analysis — classification is structural, not computational

Byte census: no `percentageBearing`/invoice-decomposition computation exists anywhere in canon. Reason byte-visible in schema design: `linehaul_cents` and `accessorial_cents` are SEPARATE columns at ingestion (0001_foundation.sql:844, 0041:21-22 with independent non-negativity constraints) — components are **born classified**. The architecture never merges-then-decomposes, so F08's fixture surface (invoice total + component list → classification) has no computational counterpart. The decomposition decision is enforced structurally at ingestion time instead — a stronger guarantee than runtime classification since misclassification cannot occur downstream at all.

## 2. Doctrine atoms dynamically confirmed at the real settlement engine

Provenance-clean extraction (411-line canon `lib/settlements.ts` at HEAD), F08-shaped inputs (linehaul 431000, detention 45000 + layover 24000 = accessorial 69000, 70%):

| atom | expected | observed | result |
|---|---|---|---|
| percentage base is linehaul only | comp = 431000×0.70 + 69000 = **370700** | 370700 | **MATCH** |
| mutant discrimination: if accessorial percentage-bearing | comp would be 500000×0.70 = 350000 | 370700 observed | **mutant killed** (20700 divergence) |
| zero-linehaul accessorial-only edge | pass-through intact: **69000** | 69000 | **MATCH** |
| revenue lines itemized byte-visibly | linehaul 431000 / accessorial 69000 separate lines | exact | **MATCH** |

Byte-level mechanism (settlements.ts:181-182): `percentOfCents(grossLinehaulCents, contractorPercent) + accessorialPassThroughCents` — percentage never touches accessorial; pass-through is at 100%, which SATISFIES F08's non-percentage-bearing classification expectation and extends it with the contractor-favorable pass-through doctrine (canon comment: "documented customer-billed accessorials passed through at 100%").

## 3. Census reclassification

F08 moves from Class C (partial overlap, mapping analysis needed) to **Class A-variant: doctrine-verified through adapter-shaped execution**. The full invoice-decomposition adapter remains a harness responsibility (QA), but the finance-critical atom — percentage never applies to accessorial revenue — is now engine-direct measured. Fixture coverage census: F02 verified three-way, F08 doctrine-verified, F01 blocked on genus-3, F03-F07/F09-F12 implementation-watches.

## Non-vacuity

The mutant construction is the discriminating witness: any implementation applying percentage to total revenue (the natural wrong-shape implementation) diverges by exactly the accessorial percentage amount (20700 here). Zero-linehaul edge kills the joint-shape mutant (pass-through conditional on linehaul presence).
