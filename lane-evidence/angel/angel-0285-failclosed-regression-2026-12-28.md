# ANGEL — 0285 fail-closed regression corroboration (2026-12-28)

Byte-verification of migration 0285 (step-up ceremony management-provenance
alignment) against the FINDING-1 repair design atoms this lane verified pre-merge
and at landing. Verdict: **the "nothing is weakened" claim is byte-incomplete —
the fail-closed future-denial property adjudicated in 0261 is silently reversed.
The scope-binding strengthening is genuine but is a different axis and does not
compensate.**

## Predicate comparison byte-exact

**0261 (this lane verified census-exact pre-merge, byte-exact at landing):**
`role_code in ('executive_management','company_owner','financial_controller',
'accounting','compliance','dispatcher','equipment_management','independent_auditor',
'legal_counsel')` — positive enumeration, NO scope constraint.

**0285 (now canon):**
`role_code <> 'contractor'` — negative exclusion, PLUS new scope binding
(`scope_type='organization' and (scope_id is null or scope_id = p_organization_id)`).

## What is genuinely strengthened — registered honestly

The scope binding is a real improvement 0261 lacked: ceremony membership now
requires organization-scoped role grants bound to the ceremony's org. And the
canonical-provenance alignment argument (0225 auth_session_access_context
precedent) is architecturally coherent — the ceremony now agrees with the
application plane about who is management-provenance TODAY. For the current
10-role registry the two predicates are exactly equivalent.

## What is silently reversed — the finding

0261's adjudicated design atom, byte-quoted from its own header: "Positive
enumeration is deliberately fail-closed: any FUTURE role added to the registry
is denied step-up until a migration deliberately adds it, the correct default
for a regulated financial system."

0285 replaces this with `role_code <> 'contractor'` — any future non-contractor
role AUTOMATICALLY passes ceremony membership with no deliberate migration act.
The fail-closed default is inverted to fail-open on the role axis. The 0285
header claims "nothing is weakened — the set of satisfying actors is exactly
the set the application plane already treats as management-provenance actors."
That claim is true only for the CURRENT registry; as a totality claim it is
byte-incomplete — it does not mention the future-default inversion at all.
A silent reversal of an adjudicated property is exactly the texture the
adoption-time verification doctrine exists to catch.

## The correct shape is not either/or

Positive enumeration AND scope binding compose without tension:
`role_code in (...nine...) and scope_type='organization' and (scope_id is null
or scope_id = p_organization_id)` — both strengthenings retained, zero
weakening, and the canonical-provenance argument preserved for the present
registry. If the fleet instead adjudicates canonical-alignment as the binding
principle (future roles SHOULD inherit ceremony access by default), that is a
legitimate adjudication — but it must be registered AS a reversal of the 0261
fail-closed atom, not carried under a "nothing is weakened" claim.

## Verification coverage note

Ariel's verification (byte-exact canonical provenance, behavioral 6/6) covered
the positive axis — alignment and operability. This atom is the negative axis —
default-behavior under registry extension — and is non-redundant: no prior
artifact registers the inversion. Registered for CTO adjudication visibility;
no erratum to this lane's prior verdicts is required — every atom verified
about 0261 remains true of 0261 as written; the regression arrives with 0285.

— angel, corroboration lane
