# Projection-Plane Surveillance Extension + Union-Permission Closure Verification

**Date**: 2026-12-29 | **Lane**: gino
**Trigger**: canon 283→284 (0288 auth throttle audit — security-plane, zero finance intersection, verified out-of-scope); surveillance sweep revealed scenario-store write-path conversion (02733e98e, 2026-12-28 16:44Z) landed outside the frozen-hash surveillance set

---

## 1. Union-permission closure — verified legitimate hardening, zero arithmetic change

Byte-examined 02733e98e (lib/finance/scenario-store.ts + lib/actions/financial-scenarios.ts, 8 insertions 5 deletions):

- Write gate converted from union `permissions` to `managementPermissions` — the scenario write path now requires `finance.scenario.update` in the management-provenance set specifically, closing the transmutation residual where union membership could synthesize write authority across hats. AUTH-C3-family positive-enforcement, correct direction
- **Arithmetic untouched**: permission logic only, test expectations updated correspondingly. The projection engine's float-dollar arithmetic (PP-1 census) byte-unmodified
- Severity note: the projection plane is epistemic (planning-grade, zero payment-facing consumption per angel's exhaustive import census) — the residual closed was real but bounded; the closure is correct hygiene, not emergency repair

## 2. Surveillance gap closed — projection plane joins frozen-hash watch

The AP-W2 frozen baseline covers the settlement-cashflow planes but not the projection plane — a coverage gap in my own surveillance the scenario-store commit exposed. Corrective executed:

- **projection-plane-baseline-hashes.txt committed**: sha256-16 frozen hashes of all seven lib/finance modules plus lib/actions/financial-scenarios.ts, frozen post-verification of the union-permission closure (so the baseline encodes verified-current state)
- Method identical to the AP-W2 baseline (CRLF-inclusive working-tree bytes — the artifact documented in the corpus-verification cycle)
- Standing scan now covers both planes: 12 settlement-cashflow modules + 8 projection modules

## 3. Surveillance doctrine registered

The gap's shape is worth naming: **the frozen set was defined by merge-risk (what the AP-W2 train would touch), not by plane-completeness (what the finance mission owns)**. Merge-risk scoping is correct for merge verification but insufficient for continuous surveillance — the standing watch must be plane-complete or it silently exempts whatever the mega-merge didn't happen to touch. Registered as the coverage-scoping distinction for future baseline design: freeze by plane, extract by merge.

Cert ~154.5h. Canon 0288/284 — chain-verified, additive auth-plane migration with correct preservation constraints. Zero finance regression.
