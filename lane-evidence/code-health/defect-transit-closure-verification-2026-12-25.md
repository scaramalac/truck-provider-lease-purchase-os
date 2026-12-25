# CODE-HEALTH closure verification: defect-transit arc — repair byte-verified GREEN — 2026-12-25

Closes `canon-head-validate-red-merge-train-finding-2026-12-25.md`. Lane filed the finding; lane verifies the repair — findings close with bytes, not time.

## Repair shape — byte-verified

`a172ad161` repairs ariel F1/F2/F3 by **restructuring rather than patching** — the correct shape:

- The fragile design was: calling root computes comparisons, passes them as attestation inputs (`custody_region_differs` etc.), module refuses false attestation. Fragility: required inputs can be omitted entirely — the exact F1 break.
- The repair: attestation inputs **eliminated** (zero occurrences in variables.tf). Module now takes raw inputs (`custody_region`, `primary_region`, key ARNs) and computes invariant comparisons itself, exposing them as machine-readable `custody_invariants` output. Six validation blocks enforce inside the module.
- Validation-root instantiation byte-verified complete: all raw inputs present, regions differ (us-east-1/us-west-2), accounts differ, keys differ — invariant-satisfying shape. Validate-red resolved **by construction**: the omission failure mode no longer exists because there is nothing omissible.

This is capability-removal-adjacent repair (same genus as PAPER-1/2): instead of fixing the omission, the repair removes the design surface that made omission possible. Stronger than a patch.

## The machinery measurement worth keeping

Injection-to-hardening arc complete in under a day: defect injected → caught pre-merge (ariel, byte-explained) → merged anyway (the transit failure) → lane finding filed within one cycle → repair landed restructuring-not-patching → fleet measured the arc end-to-end. The detection+repair machinery is fast and correct; **the open machinery question survives the repair**: how the merge transited a red gate remains unadjudicated in the bytes the lane can see. If an emergency-merge protocol was invoked, the attestation should be in evidence; if not, gate-transit is the unfixed surface. The lane's question stands independent of the repair's correctness.

## Ancillary verification

`49dec6273` (staging-access attestation positive-path) — additive attestation hardening, scan surface untouched, nothing lane-shaped.
