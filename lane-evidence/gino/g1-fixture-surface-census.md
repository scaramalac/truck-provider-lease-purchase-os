# Gino G1-prep census — fixture-to-canon-surface executability map

**Date**: 2026-12-28 · **Lane**: gino · **Mission prong 2 deliverable**: independent verification approach design for cent-level finance reproduction — first artifact: which golden fixtures are executable against canon surfaces TODAY, which are blocked, which target unimplemented planes.

## Census method

`tests/fixtures/v5/08_Reference_Test_Fixtures.json` — 12 cases, status byte-verbatim: "synthetic reference fixture scaffolding — invented synthetic values only, never oracle-derived, never confidential; doctrine-domain-shaped executable target for future ad[apters]". Each fixture's input shape compared byte-level against canon engine surfaces in lib/.

## The executability classification — three classes

### Class A — executable against existing canon settlement engine (2/12)

| fixture | surface | status |
|---|---|---|
| V5-F02 | protected-floor deferral, waterfall, negative-net | **VERIFIED** — three-way consistency scaffold ≡ fixture ≡ real engine established (f02-scaffold-coupling-repair-verdict) |
| V5-F01 | 72% percentage settlement, truck_payment + escrow_contribution deductions | **BLOCKED on genus-3** — escrow-bearing purchase-reserve implementation absent from canon (standing watch since round-11); inputs byte-confirmed: linehaul 425000, 7200bp, truck_payment 68500, escrow_contribution 15000 |

### Class B — doctrine-domain-shaped, NO canon implementation surface (9/12)

F03 (managed-oo hybrid CPM+percentage), F04 (W-2 28% percentage wages), F05 (W-2 58cpm loaded-only), F06 (observed-1099 75%), F07 (entity consolidation elimination), F09/F10 (deadhead exclusion / distinct-rate CPM), F11/F12 (effective-dated rate splits / model transitions).

Byte-level census result: **no compensation-calculation module exists in canon lib/** — no CPM engine, no deadhead allocation plane, no effective-dated rate segmentation, no entity-consolidation elimination, no W-2 wage calculation. Grep census across lib/app: cpm/deadhead/mileage hits occur only in settlements actions, ancillary, kpi read paths — never as a calculation engine accepting these fixtures' input shapes (compensationModel, baseCpmCents, cpmMileageBasis, rate segments). These fixtures are scaffolding targets for future adapters exactly as their status line declares.

**Verification consequence**: Class B fixtures cannot be engine-verified today — there is nothing to execute them against. When implementation lands, THAT merge is the highest-value verification target in the fleet: first implementation of a doctrine plane against a pre-existing oracle, the exact inverse of test-after-code. The blind-precompute protocol (proven in the F02 arc) is the correct verification shape: independent arithmetic derivation pre-committed before implementation bytes are examined.

### Class C — partially overlapping surfaces (1/12)

F08 (revenue truth — percentage compensation base decomposition: linehaul vs fuel surcharge vs accessorial). The canon settlement engine DOES compute percentage-of-gross with revenue-line decomposition (measured in the percentage-of-cents and waterfall planes). Executability depends on whether the fixture's decomposition shape maps to the engine's revenue input shape — requires mapping analysis, not yet performed. Registered as the next G1-prep measurement target.

## The independent verification approach (design, per mission prong 2)

1. **Provenance-clean extraction** — engine modules extracted from canon bytes, executed with Node type-stripping, zero fixture-package mediation. Proven across W9/W10/PR190/F02/PR194 verifications.
2. **Blind pre-commitment** — independent arithmetic expectations committed BEFORE implementation/fixture bytes are examined. Proven in the F02 gen2 arc (caught QA's 2000-cent deferral arithmetic slip pre-regeneration) and the PR194 dual-oracle convergence.
3. **Independent reference arithmetic** — BigInt/rational implementations written from doctrine text, never from canon source; divergence analysis in both directions (canon-wrong vs oracle-wrong adjudicated by re-derivation, never by fitting).
4. **Cent-level comparison granularity** — byte-exact integer-cent equality at every output scalar plus structural equality of deferral lineage, ordering witnesses, and negative-handling shapes. Rounding-regime pins must be direction-discriminating (exact-tie constructions), not approximate.
5. **Per-class protocol**: Class A — direct execution (done for F02; armed for F01 on genus-3 landing). Class B — implementation-watch armed; pre-compute derivation from doctrine text can begin NOW for the arithmetic-simplest planes (F05 loaded-only CPM is single multiplication; F11 effective-dated segmentation is interval arithmetic). Class C — mapping analysis first.

## Immediate value

This census converts G1 prep from a uniform program into a triage: 1 verified, 1 blocked-but-armed, 1 mapping-analysis target, 9 implementation-watches. Fleet resources spent verifying Class B fixtures against scaffolding would be verification theater — there is no implementation to verify. The honest census IS the prep.
