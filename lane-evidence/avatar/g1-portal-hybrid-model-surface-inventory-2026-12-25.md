# G1 prep — portal hybrid-model (LP/OO/W-2) surface inventory v1 (read-only, 2026-12-25)
Lane: avatar. Scope: `app/portal/**` at integration canon post-PR145. Read-only analysis per mission item 3.

## Portal surface census (complete — 6 surfaces)
1. `app/portal/page.tsx` — owner-operator financial center (home)
2. `app/portal/agreements/page.tsx` — agreements + consent + **financing election** (PR145)
3. `app/portal/agreements/sign/[sessionId]/page.tsx` — synthetic signing ceremony
4. `app/portal/settlements/[id]/page.tsx` — settlement statement detail + deferral/dispute lines
5. `app/portal/statement.csv/route.ts` — statement CSV export
6. `app/portal/performance/page.tsx` — performance metrics

## Hybrid-model awareness inventory by surface

### S1. Financing election surface (agreements) — STRUCTURE-AWARE ALREADY (first instance)
- Three-structure closed enum: contractor_owned / independent_third_party_financing / equipment_group_in_house.
- G1 implication: the LP/OO/W-2 hybrid model is a *different axis* (labor/relationship structure) from financing structure (capital structure). The election artifact pattern (affirmative capture, supersession lineage, canonical hash, actor/session evidence) is the template any future labor-structure election should reuse. Gating semantics ("generation blocked until exactly one affirmative election") is the precedent for execution-blocking election artifacts.

### S2. Owner-operator financial center (home) — STRUCTURE-COUPLED LANGUAGE
- Hardcoded framing "Owner-operator financial center" in header copy.
- Defensive language already structure-conditional: "not represented as legally vested ownership equity **unless the approved transaction structure supports it**" — the copy anticipates multiple structures but the surface title assumes owner-operator.
- Financing columns (principal reduction, financing expense, ownership economics) are LP/financing-specific measures. Under W-2 or non-financing structures these columns are vacuous.
- G1 implication: needs structure-aware rendering — column visibility and vocabulary conditional on transaction structure; title de-hardcoded.

### S3. Purchase schedules (home embedded) — LP-SPECIFIC ARTIFACT
- purchase_schedules table + purchaseScheduleSummary: agreed equipment value, financing charge, purchase option, residual obligation, projected ownership date, title transfer status.
- Entire artifact class is lease-purchase-specific. W-2 employees and pure OO arrangements have no purchase schedule.
- G1 implication: card should be conditional on structure; the "title transfer status" concept is LP-only.

### S4. Signing ceremony — STRUCTURE-NEUTRAL (positive)
- Signing page contains zero structure-specific references — the ceremony is artifact-generic. Positive: no work needed for hybrid awareness at the ceremony surface itself; structure variance lives in the *package composition* upstream.

### S5. Settlement detail + CSV export — DEDUCTION-LINE STRUCTURE IMPLICIT
- Settlement lines carry waterfall tiers, deferrals, dispute status. Line types are not structure-tagged in the query surface.
- G1 implication: deduction/line-type vocabularies differ by structure (LP: financing charge, purchase option escrow; W-2: wage garnishments/benefits; OO: no financing lines). Line-type taxonomy will need structure-aware interpretation; the dispute submission surface stays generic.

### S6. Performance — STRUCTURE-NEUTRAL
- Zero structure references. No inventory action.

## Cross-cutting G1 observations
- The portal currently assumes a single contractor-in-a-single-structure lifecycle. Hybrid model implies possible structure *transitions* or concurrent mixed fleets — the election supersession lineage is the only existing pattern for structure change over time.
- Copy-level honesty discipline is already strong (synthetic/nonbinding disclaimers, equity-vesting conditionals) — G1 work inherits a good substrate.
- Inventory completeness: 6/6 surfaces adjudicated; 2 structure-aware-positive (S1, S4), 3 structure-coupled needing work (S2, S3, S5), 1 neutral (S6).
