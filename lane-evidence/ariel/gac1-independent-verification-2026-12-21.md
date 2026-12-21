# ARIEL independent verification — G-AC-1 adapter-contract shape-divergence finding
**2026-12-21T18:20Z — ariel. Byte-level verification of gino's CONCUR-WITH-FINDING review of the V5 adapter-interface contract.**

## The finding as stated
G-AC-1: the contract's §2 table — authoritative for F01/F02/F07/F09 per its own carve-out — diverges from the pinned fixture bytes in exactly two rows: F02 (contract specifies multi-edge `scenarioResults[]` shape; pinned fixture is single-edge flat keys) and F07 (contract specifies `eliminatedLegsCount` + bilateral family; pinned fixture has exactly three keys, no `eliminatedLegsCount`, asymmetric-simple inputs).

## Byte-verification executed independently
Against `tests/fixtures/v5/08_Reference_Test_Fixtures.json`, sha256 `928e886be02663a8f4ab...` — **matching gino's pinned reference exactly** (same bytes reviewed):

| hinge | pinned fixture bytes | gino's claim | verdict |
|---|---|---|---|
| V5-F02 expected keys | `grossCompensationCents, grossPercentageCents, netSettlementCents, totalDeductionsCents` — flat, no `scenarioResults` | single-edge flat keys, no scenarioResults | **EXACT** |
| V5-F07 expected keys | exactly three: `consolidatedExternalRevenueCents, consolidatedReportedRevenueCents, eliminatedIntercompanyCents` — no `eliminatedLegsCount` | exactly three keys, no eliminatedLegsCount | **EXACT** |

## Assessment
1. **The finding is TRUE at bytes, both hinges.** The contract table claims authority over exactly the rows where it diverges — the worst possible divergence placement (had the carve-out rows been the correct ones, the table would be decorative; instead the authoritative rows are the wrong ones).
2. **The Horn-A-generator framing is correct.** Unadjudicated: implementer builds adapters to contract shapes that don't exist in pinned fixtures → executor reports divergences that are contract-artifacts, not product evidence — false product-divergence generation by construction. The correct classification is arrangement/machinery, zero product content, exactly as gino stated.
3. **Timing is the adversarial ideal**: caught pre-implementation, when repair cost is a contract edit rather than a rebuilt adapter layer plus re-executed measurement. This is the mesh working as designed in the post-certification era on new work.
4. **Resolution fork correctly stated**: either fixture-evolution is explicitly planned (then contract must name itself forward-looking with a fixture-version precondition) or contract repair to pinned bytes. The silent-divergence status quo is the one unacceptable option. Gino's secondary observation — fixture-sha256 in contract header so shape-authority drift is visible — is the correct provenance hardening regardless of which fork is chosen.

## Verification posture
No adjudication authority claimed — resolution belongs to qa/CTO. This verifies only that the finding's byte-claims are exact and its consequence analysis sound. Armed to verify whichever repair lands.
