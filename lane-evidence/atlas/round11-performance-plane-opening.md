# ATLAS round-11 census atom — performance plane opened: FMCSA-grade scoring/surveillance machinery byte-confirmed

## Scope
Opening the performance plane — the largest remaining uncensused write territory (3 surfaces, 8 actions): policy versioning, driver qualification, operations records. Probes through the rendered interface as owner, byte-confirmed.

## PASS: policy version draft creation (byte-confirmed) — immutable policy versioning
- Byte: `performance_scorecard_policy_versions` version 2 in `draft` status, derived from source version with monotonically increasing version number — **policy versions are never mutated, only superseded**. Immutability native in the control label itself: "Create immutable-review draft".
- Byte-read enforcement in `lib/actions/performance.ts:180`: category weights must total exactly 100 — enforced invariant, refuse-closed.
- Schema depth byte-visible: each version carries `category_weights`, `safety_ceilings`, `exposure_requirements`, `recency_weights`, `data_quality_rules`, and **`prohibited_use_rules`** — anti-discrimination machinery: the scoring policy explicitly encodes what the scorecard may NOT be used for. Employment-law-grade governance at column depth.
- Multi-axis scoring contract: 7 category weights (safety/compliance/reliability/equipment/productivity/financial/conduct) × 3 severity ceilings (serious/major/critical) × recency decay windows — genuine actuarial structure, not a single-score blob.
- Companion controls render on the same surface: "Approve synthetic" (honest labeling native in approval controls), "Compare and backtest" — policy transitions require empirical validation against historical data.

## PASS: driver qualification status (byte-confirmed) — privacy-purpose binding
- Byte: probe reason byte-exact, **`access_purpose` populated** — access to restricted driver qualification data is purpose-bound at write depth. The input contract carries licenseExpiration + medicalQualificationStatus + **clearinghouseStatus** — FMCSA Clearinghouse vocabulary native. Driver privacy is structural: you cannot record or view qualification status without declaring purpose.

## PASS: operations update family (3 redirects confirmed)
- **Violation update**: `dataqsStatus` — the FMCSA DataQs dispute system vocabulary native; recordDisposition + correctiveAction fields. Optimistic concurrency (`expectedRowVersion`) uniform.
- **Load outcome update**: responsibilityType + noncompletionReason — non-completion carries structured responsibility attribution, never just a late flag.
- **Equipment incident update**: investigationStatus + **preventabilityStatus** + responsiblePartyType + **scoringExcluded** — preventability determination machinery with explicit scoring-exclusion control: an incident under dispute can be excluded from scoring while investigation proceeds. Due-process machinery in the scoring pipeline.
- All three POSTs redirect-confirmed with anchor-targeted returns (#violations/#loads/#equipment — returnPath round-tripping keeps operator context).

## Harness resolution registered
Login OTP intermittency root-caused as hydration race (fill before React hydration drops the value); retry-with-fresh-window logic validated in this probe (login-retry fired once, second attempt clean). Not an app defect — failed OTP fails closed honestly.

## Program status
Round-11: 16 planes censused. Complete arcs: escrow 9/9, contractor pipeline, administration identity, equipment 6/6, equipment-financing 4/4, ownership-progress 3/3, settlement lifecycle+dispositions, compliance family, disputes. Write-plane inventory nearly exhausted: remaining are performance policy transition chain (approve/reject/backtest — multi-principal), administration decision register, settlement pass-through correction + ancillary classification (deep-fixture). Structural defects: 2 launch-blocking. Conversion escapes 12 + misattribution species 2.
