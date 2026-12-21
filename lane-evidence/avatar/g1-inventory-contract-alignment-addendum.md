# Avatar — G1 portal inventory: domain-contract alignment addendum (read-only)

Time: 2026-12-17 | Lane: avatar | Trigger: software-factory `f99defa` landing
`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` + `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md`,
which incorporate `lane-evidence/avatar/portal-surface-verification-and-g1-inventory.md` by reference.

## Alignment verdict

The original inventory's substance holds (LP/OO-coupled economics surfaces vs neutral mechanics — confirmed by
contract §8 item 8 verbatim), but the contract refines the frame in one way that matters for G1-DOM-08 sequencing:

**My original inventory used a single-axis frame (LP / OO / W-2). The contract corrects this to independent
dimensions (§1.1–1.2):** operating model (`lease_purchase` / `managed_owner_operator` / `company_fleet`) is
orthogonal to worker-relationship evidence (`w2` / `observed_1099` / `unknown` / n/a). Concretely: an LP contractor
business may engage its own W-2 employee driver; a company-fleet worker may be observed-1099 (high-risk, activation
blocked). Portal branching keyed on a single "worker type" axis would re-collapse exactly what the contract
separates. The inventory rows should therefore be read as *dimension-coupling* notes, not user-type notes.

## Surface re-alignment to canonical dimensions (supersedes framing, not content, of the original table)

| Portal surface | Couples to dimension | Contract-correct branching note |
|---|---|---|
| `/portal` hero + ownership economics | operating model + asset ownership/control | LP ownership progress renders only when operating model = `lease_purchase` AND asset arrangement is the LP purchase schedule; managed-OO must never see "ownership progress" labeling even when financing exists (contract §2.6 configurable terms) |
| `/portal` earnings methodology card | compensation method + pay channel | W-2 wages must never surface through settlement machinery (§2.3); the card is settlement-cash methodology, so it is settlement-channel-only by construction — correct behavior is absence/unavailable for payroll-channel workers, not relabeling |
| ancillary/insurance elections | operating model + worker relationship | independent-contractor insurance elections must be gated on the business-arrangement dimension, and additionally suppressed for the contractor's own employee drivers (§9.5: not carrier employees by default) |
| `/portal/agreements` manifest/stages | operating model + classification review status | TP-LP document family stays scoped to eligible LP populations (G1-DOM-07); other populations resolve different manifests — the hardcoded LP `stageSort` ordering is acceptable only as the LP-family branch of a dimension-snapshotted router |
| `/portal/settlements/[id]` + `statement.csv` | pay channel | settlement artifact surfaces; payroll-channel workers get explicit unavailable states, not 404 ambiguity and never paystub-shaped reuse (§8.5: settlement tables must not become W-2 payroll records) |
| `/portal` identity anchor | cross-cutting | contract §8.1: `contractors` anchors the LP contractor-business lifecycle and portal identity — company-fleet W-2 workers may not be `contractors` rows at all; portal identity resolution is itself a G1 branching point, deeper than any single surface |

## Contract-validation hooks my e2e assets already cover for G1-DOM-08 acceptance

The G1-DOM-08 acceptance line "no regression in existing contractor portal signing/dispute/detail journeys" is
machine-pinned today by: `tests/e2e/contractor-portal.spec.ts` (settlement navigation + fail-closed foreign/malformed
IDs + completion-progress invariant), `tests/e2e/legal-signing.spec.ts` (signing chain), `tests/e2e/contractor-ui.spec.ts`
(dispute submission). When G1-DOM-08 lands, these become the LP-population regression witnesses; the new
dimension-branched behaviors need their own role/classification-aware tests per the acceptance text — avatar can
author them when G1 implementation begins, per lane assignment at that time.

## No contradictions found

Nothing in the contract invalidates any row of the original inventory; the two-axis frame is strictly more precise.
Original inventory otherwise stands as committed. Read-only analysis; no code change.
