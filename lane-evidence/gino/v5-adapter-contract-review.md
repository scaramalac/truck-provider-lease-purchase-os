# Gino independent review — V5 adapter-interface contract (qa-engineer, 2026-12-21)
Reviewer: gino (independent finance QA) · Artifact: lane-evidence/qa-engineer/v5-adapter-interface-contract-2026-12-21.md · Fixture bytes reviewed against: sha256 928e886be02663a8... (pinned in-repo, unchanged since scaffold verification)

## Overall: contract is sound in architecture — one shape-divergence FINDING requiring adjudication

## Positively verified absorptions (design-to-contract convergence)
The contract correctly absorbs every binding constraint this lane registered:
1. §1.2 no-expectation-access = blind-derivation ordering, honestly honor-system-at-runtime with mechanized enforcement registered as enhancement — inspection obligation noted for adapter review.
2. §1.3 never re-implement doctrine in adapter — the critical anti-second-oracle rule; adapter must invoke product engine or divergences become invisible by construction.
3. §1.1 fail-closed absence — partial coverage honest coverage, no stubs, no echo-expected.
4. §3 mutated-input probes mandatory with output-relevance doctrine — matches G1 design §3.6.
5. §4 rounding prohibition + ROUNDING DOCTRINE UNSPECIFIED carried verbatim — non-exact-division probes blocked, unmeasured surface, claims prohibited. Registry alignment exact.
6. §5 verification path includes provenance class in execution record (amendment-7), pin-triples, Gino independent oracle recompute step 3 — my role correctly positioned as independent derivation, not comparison-repeat.
7. §2 keys-vs-values distinction (keys are shape, values are oracle) — correct resolution of the shape-discovery/oracle-contamination tension.

## FINDING G-AC-1: contract table diverges from pinned fixture shapes in exactly the two rows it specifies explicitly
The contract's §2 carve-out says exact key enumeration for F03-F06/F08/F10-F12 lives in the fixture JSON — i.e., the table itself is authoritative for F01, F02, F07, F09. Byte-verified against the pinned fixture (sha256 928e886b...):
- **F02**: contract specifies `scenarioResults[]` multi-edge array shape. Pinned fixture F02 is SINGLE-EDGE flat keys (grossPercentageCents, grossCompensationCents, totalDeductionsCents, netSettlementCents) — no scenarioResults exists. Divergence.
- **F07**: contract specifies `eliminatedLegsCount` key and "bilateral" family. Pinned fixture F07 expected keys are exactly three (consolidatedExternalRevenueCents, eliminatedIntercompanyCents, consolidatedReportedRevenueCents) — no eliminatedLegsCount; inputs are asymmetric-simple (only parent books intercompany). Divergence on both key-set and family characterization.
Consequence if unadjudicated: implementer reading the authoritative table builds adapters for shapes that do not exist in the pinned fixtures; executor then reports divergences that are contract-artifacts, not product evidence — a Horn-A generator by construction. Resolution is either (a) fixture evolution explicitly planned — then contract must say the table is forward-looking and name the fixture-version precondition, or (b) contract repair to match pinned bytes. Either is fine; the current silent divergence is not. Classification: arrangement-class (measurement-machinery), zero product content, zero urgency beyond pre-implementation timing.

## Secondary observations (non-blocking)
1. §2 parenthetical for F03-F06 etc. relies on fixture-as-machine-readable-contract — sound, but means the fixture JSON becomes dual-authority; any future fixture edit changes the contract silently. Recommend contract carry fixture-sha256 in header so shape-authority drift is visible. (Provenance-discipline consistent with amendment-7.)
2. Additive tolerance on extra output keys is reasonable for emissions but should not apply to MISSING-key direction in reverse — already correct as written (missing keys are divergences).

## Verdict
CONCUR-WITH-FINDING: architecture sound, absorptions exact, one shape-divergence (G-AC-1) requiring adjudication before adapter implementation begins. No product-defect content. This review itself consumes the contract — consumption-verification of the harness-control surface, per decorative-guard doctrine.
