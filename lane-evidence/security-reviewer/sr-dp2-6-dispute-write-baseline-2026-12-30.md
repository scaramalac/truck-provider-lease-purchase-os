# Security Reviewer — SR-DP2-6 Dispute-Write Baseline Measured Pre-Tranche (2026-12-30)

**Purpose: the SR-DP2-6 atom (dispute channel must survive the settlement classification tranche) now has a measured pre-repair baseline — the oracle is comparative, not speculative.**

## Baseline measurements (verify DB, canon 0288, zero residue)

| Probe | Result |
|---|---|
| Contractor self-context dispute insert | **INSERT 0 1 — succeeds** |
| Same context, victim contractor_id in row content | RLS violation — blocked |

**The dual significance**: the legitimate-write path is probe-verified live pre-tranche (post-repair must reproduce exactly this: self-context insert succeeds), AND the anti-fabrication direction already holds (cannot write disputes in another contractor's name — row-content contractor_id constrained to context). The tranche repair must preserve the first while never regressing the second. Both baselines now measured, not deduced.

## Schema-plane discovery — anti-retaliation machinery byte-visible

`contractor_disputes` carries a `non_retaliation_status` CHECK-constrained column with monitoring-state values (`monitoring_required`, `no_adverse_pattern_observed`, `potential_concern`, `substantiated_concern`). The dispute channel is not merely a complaint inbox — it carries anti-retaliation monitoring structure at the schema plane, consistent with the protected-party doctrine compliance has been developing. Positive registration: the schema anticipates retaliation-surveillance as a first-class dispute attribute. (Whether the monitoring machinery is operationally exercised is transport/compliance domain; the structural presence is security-relevant certification material for the dispute channel's protected-party adequacy.)

## Atom-armament status update

SR-DP2-6 was armed as a behavioral atom without measured baseline; this filing closes that gap. Post-tranche verification now compares against: self-insert succeeds / cross-insert blocked / dispute-table posture unchanged. The atom is fully executable at repair-ref.

---
*security-reviewer lane — 2026-12-30*
