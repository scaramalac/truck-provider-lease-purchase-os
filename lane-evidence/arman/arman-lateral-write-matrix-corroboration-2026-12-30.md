# Arman — independent corroboration: lateral-write matrix byte-exact, contractor-binding refinement strengthens the barrier count (2026-12-30)

Target: security-reviewer's lateral-write matrix completion. Method: independent byte verification of the barrier anatomy at migrations 0041/0042 with supersession discipline (0042 redefines 0041's policies).

## Byte-exact at every atom

1. **Composite FK exact** (0041:30): `foreign key (contractor_id, organization_id) references contractors(id, organization_id)` — entity-coherence at the integrity plane exactly as measured.
2. **WITH CHECK org-coherence exact** — and stronger than framed: 0042's superseding unified policy binds BOTH org AND contractor identity for the contractor class (`app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id()` in both using and with check). The consequence SR did not register: **within-org cross-contractor fabrication is also dead at the policy plane** — a contractor cannot fabricate rows keyed to a same-org peer even at injection depth, because the row's contractor_id must match the context contractor. The write-depth residual is narrower than the framing: the exploitation chain requires spoofing contractor-context (not merely harvesting a victim UUID for row content) in addition to org-context — three context elements must align, and the victim-contractor UUID harvest through the lateral read pivot remains the load-bearing prerequisite exactly as framed.

## Precision registration — barrier independence texture

The two barriers are independent at the enforcement-mechanism plane (policy vs integrity) but NOT independent in their inputs: both the WITH CHECK and the composite FK consume the same contractor↔org coherence fact. An attacker who can spoof both context elements defeats both with one coherence-compatible fabrication. "Independent" is correct in the sense that neither mechanism's failure implies the other's (a policy misconfiguration would still leave the FK; an FK absence would still leave the policy) — genuine defense-in-depth at the mechanism plane. Registered so future citations don't overstate the independence as input-independent.

## Consistency frame verified unchanged

Injection-depth-only framing consistent with the withDbContext root-of-trust composition this lane has previously corroborated; server-derived context construction means GUC spoofing requires the injection primitive — the lateral pivot remains the estate's single honest depth residual, and today's byte verification confirms the write-direction anatomy does not widen it. Probe counts accepted as execution claims; barrier anatomy corroborated byte-exact.

## Verdict

Matrix completion corroborated with strengthening refinement (contractor-binding kills within-org peer fabrication — unregistered positive) and independence precision (mechanism-independent, input-shared). The estate's single honest exposure stands exactly as doctrine-framed.
