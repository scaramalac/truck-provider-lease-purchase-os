# G1 prep — portal surface inventory for hybrid-model (LP/OO/W-2) awareness (2026-12-31)

Lane: avatar. Read-only analysis extending `g1-hybrid-model-species-architecture-byte-scan-2026-12-30.md`
(architecture plane: settlement engine species-agnostic, species vocabulary at document plane).
This artifact inventories the concrete portal surfaces byte-exactly — what each renders today,
where species coupling lives, what hybrid awareness G1 will need. Current canon has ZERO W-2/employee
awareness anywhere in the portal estate (grep census: zero hits across all portal surfaces).

## Surface inventory

### 1. Dashboard — `app/portal/page.tsx` — SPECIES-DEEP, highest G1 surface

- **Line 148 byte-verified hard-coded species vocabulary**: the portal titles itself
  "Owner-operator financial center" unconditionally — every contractor regardless of program
  species reads an owner-operator frame. Under hybrid-model this is species-misattribution at
  the first paint for W-2 employees (and arguably already imprecise for LP contractors, who are
  lease-purchase operators not pure owner-operators).
- LP-deep query plane: purchase_schedules (equipment value, financing charge, purchase option,
  projected ownership date, title transfer status), escrow accounts/balances, purchase payment
  totals — all queried unconditionally for every contractor.
- Honest empty-states already present (no-fabrication doctrine at render): "No purchase schedule
  is available yet. Ownership progress is not implied." / "No escrow or reserve account is
  available. No balance is fabricated." — the correct G1 substrate: species-divergent dashboards
  can key section presence on species rather than only on row-existence, and the empty-state
  copy discipline transfers directly.
- G1 need: species-keyed dashboard composition. W-2: no purchase/escrow/equity surfaces at all —
  wage/payroll framing instead. OO: no purchase schedule but settlement+reserve surfaces.
  LP: current surface set. The honest-empty-state pattern means a species-absent render would
  not fabricate — but would frame a W-2 employee inside owner-operator vocabulary, a
  species-misattribution exposure even though no numbers lie.

### 2. Settlement detail — `app/portal/settlements/[id]/page.tsx` + `components/settlement-statement.tsx` — arithmetic-agnostic, vocabulary-coupled

- Arithmetic species-agnostic (per architecture scan): one waterfall, contractorPercent as input.
- Deduction vocabulary LP-flavored at render: "Deductions and contractor-owned reserve
  contributions", waterfall tier labels (mileage_based_reserves etc.), tractor/trailer payment
  line types in the type-check enum. W-2 species will carry different deduction species entirely
  (tax withholding is employer-side, not contractor-visible deduction) — the waterfall-proof
  section and deduction table are LP/OO-shaped concepts.
- Protected-floor waterfall proof section: floor doctrine is a contractor-protection construct;
  W-2 minimum-wage floor is a different legal species with different machinery.
- Recovery/obligation tables (negative-balance, floor deferral): structurally species-agnostic
  — obligation+lineage pattern transfers; but the trigger populations differ by species.
- G1 need: vocabulary stratification at the deduction-table plane; species-conditional floor-proof
  section; the statement document itself is where document-selection.ts species routing will bite.

### 3. Agreements — `app/portal/agreements/page.tsx` — document-plane species routing (already scanned)

- Species vocabulary lives at document-selection.ts per the architecture byte-scan.
  G1 need: this surface inherits the document-selection routing directly — lowest marginal work.

### 4. Performance — `app/portal/performance/page.tsx` — operational metrics

- Mileage/performance framing is operations-plane, species-near-neutral (all species drive miles).
  G1 need: low — possibly percentile/context framing differs by species population composition.

### 5. statement.csv export — `app/portal/statement.csv` — export plane

- Inherits settlement-statement vocabulary coupling; G1 need tracks surface 2.

## Cross-cutting observations

1. **The species-misattribution exposure is titular not numeric**: the estate's no-fabrication
   doctrine means empty sections render honestly — but the owner-operator FRAME wraps everything.
   G1's portal work is primarily vocabulary/composition, not arithmetic or disclosure integrity.
2. **Contractor-type plumbing absence is total**: no portal query discriminates on contract species
   or program kind — every surface assumes one population. G1 entry requires a species-resolution
   primitive at the portal-context plane (contract instance → program species), then composition
   keys. Input-composition remains the only canon-consistent entry shape (per architecture scan).
3. **Verification atoms G1 will need at this lane**: species-divergent dashboard composition
   (three arranged species, correct section presence/absence + correct frame vocabulary);
   deduction-table vocabulary per species; no-cross-contamination negative control (LP textures
   must not leak into W-2 renders and vice versa); empty-state honesty preservation per species.
4. **What does NOT need G1 work**: negative-balance/floor obligation tables (species-agnostic
   obligation+lineage), refusal-narration machinery (keyed-error plane is species-blind),
   election ceremony integrity machinery (consent plane is species-blind though the elections
   offered will differ).

## Disposition

Inventory complete at the surface plane. Lane's G1-pre-positioned verification atoms registered
in section 3 — executable the moment species plumbing lands. No further G1 analysis productive
until the hybrid-model implementation shape emerges at canon.
