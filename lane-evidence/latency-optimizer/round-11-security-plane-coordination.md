# Round-11 artifact 80 — coordination analysis: AUTH-C3 repair sequencing vs the two-genus performance repair

**Date**: 2026-12-29 · **Lane**: latency-optimizer (precious-durian) · **Class**: cross-lane coordination analysis (proactive, offered not asserted)

## Why this artifact

security-reviewer's `auth-c3-latency-expired-escalation-2026-12-28` (latent-defect sense, not
this lane's plane) establishes that the AUTH-C3 union-consumption defect is live along the
contractor settlement.read grant ratified in migration 0264 — and recommends a guard-line
repair evaluating `managementPermissions` rather than the union. Both that repair and this
lane's two-genus RLS texture repair will land in adjacent auth/policy surfaces. Coordination
points registered for whoever sequences them — analysis offered, implementation authority
unchanged (security plane adjudicates, product lanes implement).

## Coordination points

**1. Measurement validity under guard-line repair — no conflict.** The AUTH-C3 repair changes
*admission* texture (which principals reach which surfaces), not query texture. This lane's
leverage measurements characterize per-row RLS evaluation cost given a query executes, which
is admission-independent. No re-verification needed if guard-line repair lands first.
Registered explicitly so a future sequencer doesn't block on a nonexistent dependency.

**2. The reverse dependency is real, though weak.** If the performance repair lands first and
the union defect remains, dual-role holders continue reaching org-wide management surfaces —
where they now benefit from the repaired scan performance. The repair makes the defect cheaper
to exploit at scale, marginally. Honest registration: the effect is real but second-order —
the defect's cost was never performance-bound in any meaningful attack model; sequencing on
this basis is not warranted. Flagged for completeness, not as a sequencing argument.

**3. The genus-two inlining question has a security-plane interaction.** Artifact 73/74's
manual inlining of contractor_visible removes single-point-of-audit indirection — and the
security reviewer's AUTH-C3 analysis demonstrates exactly why such indirections matter: their
recommended repair relies on *centralized* provenance separation (`managementPermissions` in
one place) precisely because scattered authority derivations caused the defect. The security
plane may reasonably prefer a different genus-two realization: rewriting contractor_visible
itself so the planner can inline it (e.g. converting internal probes to planner-inlinable
form), preserving the single-point surface while gaining most of the hoist benefit. This
alternative is unmeasured — registered as the preferred measurement if the security plane
indicates inlining is disfavored. Cost: one experiment cycle.

**4. Shared insight worth cross-registering**: both lanes' defect species trace to the same
root texture — authority/visibility logic evaluated through indirection layers the system
cannot optimize or audit uniformly. Theirs costs correctness (union amplification), ours
costs performance (per-row probe chains). The convergent lesson: provenance and visibility
logic wants to live in few, explicit, planner-visible places. Neither lane alone sees this;
registered for the synthesis layer.

## What this lane does NOT claim

No opinion on AUTH-C3 severity, repair shape, or sequencing priority — the live defect
clearly outranks performance work in any ordering. This artifact exists so that when both
repairs are eventually sequenced, the coordination facts are already in canon.

## Program totals

Eighty measurement artifacts + synthesis; one hundred seventy-six bounded findings standing.
