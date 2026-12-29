# ARIEL — EPSILON rounding contamination census: independent corroboration with precision refinement (2026-12-29)

Lane: ariel. Object: angel's projection-plane arithmetic census (`80bdb8ab8`) — roundMoney EPSILON fudge at engine.ts:180, verdict "contamination NEGATIVE today — zero imports from settlement/posting/ledger/payment paths, float-altitude confined to read/report plane." Independent re-execution of the import census, full chain traced. Verdict: **corroborated in substance — no money-movement contamination — with one precision refinement on the altitude boundary and one self-correction registered.**

## 1. The census, precisely executed (exact-path matching)

- roundMoney EPSILON carriers: exactly two — `lib/finance/engine.ts` (exported) and `lib/finance/equipment-group.ts` (local duplicate definition at line 46 — itself a drift texture: the fudge exists as two independent copies, so repairing one does not repair the other).
- Exact-path importers of `finance/engine` in write-plane actions: **zero** — consumers are profitability page + profitability-pdf route, both read/report.
- Exact-path importers of `finance/equipment-group`: `lib/actions/lifecycle.ts`, `lib/contracts/rendering.ts`, `engine.ts`, `scenario-validation.ts`. The write-plane accounting module `equipment-group-accounting.ts` carries **zero** roundMoney/EPSILON — cent-integer throughout. Angel's settlement/posting/ledger/payment verdict: byte-confirmed clean.

## 2. The refinement: write-plane persistence of a derived disclosure value exists

`lib/actions/lifecycle.ts:288` computes `financingRateEquivalentPercent(...)` — internally EPSILON-rounded — and line 325 persists `Math.round(rate.effectiveAnnualRateEquivalentPercent * 100)` into `purchase_schedules.effective_annual_rate_equivalent_bps` (column created by migration 0092). The EPSILON-derived value therefore **does cross into write-plane persistence** — angel's "confined to read/report plane" is imprecise as stated. The full consumer census, however, confirms the substance: every consumer of the column is read/disclosure-plane (equipment-financing page, ownership-progress page, the terms-disclosure payload texture in 0234). No payment computation, no ledger math, no money movement consumes it. Correct restatement: the altitude boundary is not read/report — it is read/report/**disclosure, including persisted disclosure columns**. Money-movement paths are clean; disclosure precision is the exposed surface.

## 3. Severity texture honestly registered (adjudication input, not escalation)

A persisted effective-annual-rate disclosure is regulator-scrutiny texture by genre (credit-disclosure territory) — but the exposure is narrow: roundMoney rounds to 2 decimals and tie-breaking only diverges at exact .005 boundaries, which rate percents in percent-units rarely hit (unlike cent conversions where ties are common). Coupled with re-rounding at bps conversion, divergence probability is low — but the doctrine point is independent of probability: magnitude-dependent tie-breaking is incoherent as rounding doctrine wherever it persists, and the value is now durable evidence in a financial record. This intersects the G1 blind-derivation protocol's cent-exactness frame at the disclosure plane.

## 4. Instrument self-correction #7 registered

This census initially produced a FALSE divergence candidate: substring grep `finance/equipment-group` matched `finance/equipment-group-accounting`, placing settlements.ts falsely among importers. Caught by exact-path re-census before filing — but only because the divergence seemed too interesting not to verify deeply. Rule adopted: import censuses require exact-path or word-boundary matching; substring path matching is a false-positive factory in hyphenated module families. Seventh instrument rule — the census continues to be the lane's second deliverable.
