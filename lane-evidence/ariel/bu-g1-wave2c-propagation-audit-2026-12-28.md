# Wave-2c propagation audit — five new surfaces, all honest

2026-12-28, ariel. Standing audit instrument execution: totalCount surface count grew
9 → 14 since the wave-2b verification. Per-consumer recency/descriptor check on the
five new surfaces byte-exact.

## PASS register

- **ancillary-revenue**: bounded tables ordered created_at desc — recency-consistent
  with the default descriptor. ✓
- **equipment-financing**: created_at desc / event_date desc across bounded tables —
  recency-consistent. ✓ (convergent with gino's independent mirror-exact PASS)
- **ownership-progress**: created_at/payment_date desc — recency-consistent. ✓
- **performance**: the interesting one — bounded table ordered
  `ss.final_score asc nulls last, c.legal_name` (score-ranking, NON-recency) BUT
  carries orderingDescription="Ordered by final score ascending (lowest first),
  then driver name" — descriptor byte-faithful to the actual ordering. The
  composition hazard is closed by honest declaration, exactly the repair pattern
  the reference consumers established. Minor registered nuance: nulls-last texture
  not mentioned in descriptor — immaterial to operator inference, no action. ✓
- **portal/performance**: period_end desc — recency-consistent on the
  contractor-facing plane. ✓

## Pattern-establishment texture

The audit's real finding is positive: propagations AFTER the reference-consumer
repairs are arriving honest — either naturally recency-ordered or carrying faithful
descriptors. The mechanical-propagation-without-ordering-audit species that produced
V1/V2 has not recurred. The instrument cost of this audit is minutes; its continued
existence is the deterrent texture. The recency-default implicit-assertion residual
stands as registered — but the fleet is currently conforming to it rather than
violating it.

## Count-query filter-shape spot-check

Sampled ownership-progress + ancillary-revenue: count queries byte-match capped
query texture (join/filter membership identical, limit-only divergence). No
divergence class detected. Full filter-shape re-audit remains the per-surface
instrument for future batches.
