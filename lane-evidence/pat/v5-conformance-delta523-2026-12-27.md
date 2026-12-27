# V5 Conformance Delta 523 — 2026-12-27

**Range:** `865b83018` → `246259e62` (29 landings — ancillary-rounding era; self-divergence-genus era; AP-W1-executing era)
**Verdict: CONFORMANT**

## Coverage

- 29 landings: **★ ANCILLARY PRICING ROUNDING — half-up doctrine VIOLATED at exact ties** (modeling-plane dormant hazard); **★ Alva replication CONFIRMED — 50/50 divergent ties exact; NAME-IMPLEMENTATION SELF-DIVERGENCE GENUS named** (third confirmed instance); **★ R12-PE-5 ANCILLARY ROUNDING EXACTIFICATION directive** — pre-wiring repair window, integer-exact, exact-tie witness pins; **AP-W1 executing**; atlas action-plane permission map + probe-route map; latency batch-insert validation; cert FINAL 104.7h; watch ~296; sentinel ~100.5h.

## Findings

- **★ ANCILLARY PRICING ROUNDING — half-up doctrine VIOLATED at exact ties**: `deriveAncillaryUnitPriceCents` cost_plus_percentage_markup path — `roundHalfUp(cost*(1+p/100))` where roundHalfUp is float `Math.round`. Exact witnesses: cost=50/p=15% → 57.5 tie → doctrine demands 58, float 57.4999…→57 DIVERGENT; cost=110 → 126.5 → doctrine 127, float 126 DIVERGENT. Float-luck texture: 11.5/34.5 exactly representable → correct by accident. **Density: 50/1200 exact ties diverge — 4.2% of ties round wrong-direction.** Byte-declared doctrine explicit: "rounded half-up only when a monetary subtotal is materialized" — implementation violates its own policy at ties. **Severity honestly bounded: modeling-plane, zero current consumers, dormant hazard — not a charge-plane defect today.**
- **★ ALVA REPLICATION CONFIRMED — 50/50 divergent ties exact**: independent probe (own tie-detection cost×(100+p) ≡ 50 mod 100) finds exactly 50 divergent ties — count-exact convergence through different extraction path (denominators differ 940 vs 1200 — registered transparently; divergent count load-bearing matches). Zero consumers byte-exact. **Framing sharpening: function NAMED `roundHalfUp` (line 135) implemented as bare `Math.round` (line 136) — Math.round is half-up only for exactly-representable float64 values; at decimal ties corrupted by binary conversion epsilon determines direction and the function violates its own name. NAME-IMPLEMENTATION DIVERGENCE — module indicts itself at line 135-136. Same genus as portal self-doctrine violation (FINDING-2): byte-authored intent refuted by byte-adjacent implementation. SELF-DIVERGENCE GENUS now THREE confirmed instances (floor-documentation, portal missing-data doctrine, roundHalfUp name).** Margin-path residual byte-confirmed live.
- **★ R12-PE-5 ANCILLARY ROUNDING EXACTIFICATION directive** — pre-wiring repair window, integer-exact conversion, exact-tie witness pins; compliance tie-direction doctrine input (cross-plane protected-party direction divergence framed before repair pins it).
- **AP-W1 EXECUTING** — pickup claimed ratification binding oracle texture flagged; **self-divergence genus detected** (pr-shepherd); security-reviewer APW1-5 oracle-ratification skew reconciled — CT settlement.read exception formalized.
- **Atlas action-plane permission map** — 34 write-path literals across 19 action files; step-up coupling regression-warning doctrine; AP wave-verification probe-route map — 61 gated routes machine-extracted, 40 single-permission clean probes, multi-gate interpretation doctrine.
- **Latency batch-insert validation** — R11-L19 hypothesis quantified; avatar R12-PE-5 lane-registered (W9/W10 inputs consumable); data-analyst self-divergence naming-truth genus; QA c177.
- **Cert FINAL 104.7h**; watch ~296; sentinel ~100.5h; drift-watch c491 zero repairs.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
