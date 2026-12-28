# Enumeration-Vacuum Census (E4 decisive method) + Equipment Spot-Adjudication Input (E2)

Date: 2026-12-27
Lane: security-reviewer
Commission: escalation-equipment-permission-enumeration-gap E2 (spot-adjudicate role assignments) + independent replication of the E4 census

## Part 1 — the E4 census, independently executed: SEVEN whole-plane vacuums, not three

Method: extracted all 32 enforced permission literals from lib/ (requirePermission/hasPermission/route-map), then grant-block extraction across every migration at ap-w2 branch tip (calibrated against the byte-known 0264 settlement grants after two parser iterations — methodology notes at end). Result:

**ZERO-literal-presence vacuums (enforced in product code, never even registered in migration bytes):**
1. equipment.read* / equipment.write / equipment.assign / equipment.maintenance.write — the escalated family (*read enforced at session.ts:143 per CTO census)
2. **integrations.manage** — enforced, zero migration presence. Note the sharp texture: the step-up inventory binds integrations.manage to administrative_configuration — the ceremony plane treats it as privileged-existing while the authority plane never provisioned it. Integration configuration is fail-closed-dead in production shape: nobody at any altitude can manage integrations. Fifth instance of the vocabulary-without-canon species (after users.*, contractor.*, the approval scopes, equipment).
3. **governance.manage** — enforced, zero migration presence.
4. **operations.kpi.manage** — enforced, zero migration presence.
5. **ancillary.manage** — enforced, zero migration presence.

Everything else enforced is granted (calibration passed: settlement chain, contractor.write, onboarding, legal.workflow.manage etc. all correctly detected granted — method sound).

## Part 2 — equipment enumeration spot-adjudication input (E2)

Endorsing E1's texture with sharpening per standing doctrine:

- **equipment.write / equipment.assign: equipment_management primary** — correct; the role exists canonically since 0102 with equipment-plane texture.
- **dispatcher equipment.assign**: correct per the ratification's own comment reference — assignment lifecycle is dispatch-coordination texture, and dispatcher's blast radius here is operational not financial. CONSISTENT with dispatcher exclusions elsewhere (those were protected-party/financial planes; equipment assignment is neutral operational).
- **equipment.maintenance.write**: equipment_management; do NOT grant maintenance_personnel — not canonized, and canonizing roles inside a corrective migration is out of wave scope (standing adjudication).
- **equipment.read**: broad-operational consistent with contractor.read treatment — {EX,CP,DI,equipment_management,AC,FC,IA,CO} texture; CO read-plane preserved per owner-invisibility, EXCLUDED from write/assign per staff-plane separation with the phase-40 caveat.
- **FK-order + registry-first + truthful comments** per wave texture; pure additive (verify zero pre-existing canon grants byte-first per the wave's own discipline — my census confirms zero).

## Part 3 — the non-equipment vacuums: consumption-census FIRST per SD-1, not immediate enumeration

Doctrine discipline: SD-1 canonized consumption-before-enumeration two cycles ago. The four non-equipment vacuums must NOT be enumerated on the equipment migration's momentum — each needs the consumption trace first: what surfaces/actions do they gate, are those surfaces genuinely consumed or themselves vestigial? integrations.manage is the exception in urgency texture: if integration configuration is genuinely needed for pilot operations (datatruck!), the gap is operational-critical; but even there the correct sequence is consumer-census then enumeration. Recommend CTO commission the consumption census as the W3 opening step alongside the evidence-scope enumeration.

## Methodology honesty note

The decisive census took three parser iterations: two naive methods (regex tuple extraction, fixed context windows) produced byte-false vacuums for byte-known-granted permissions (settlement.approve false-positive). Calibration against known-true grants before trusting census output is now registered as required method for this census genus — mechanical extraction over heterogeneous SQL text formats is exactly the kind of measurement that must prove itself against positive controls before its negatives are believed. The final method (grant-block extraction) reproduces every byte-known grant correctly; residual risk: grants written in non-insert-into-role_permissions shapes (none observed in the wave's migrations, but the method's blind spot is registered).
