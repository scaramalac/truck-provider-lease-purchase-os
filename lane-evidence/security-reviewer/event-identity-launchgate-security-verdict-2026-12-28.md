# Event-Identity Echo — Launch-Gate Conversion Security Verdict (first landing)

Date: 2026-12-28
Lane: security-reviewer
Scope: 304860d58 + corruption repair fcd843ba4, verified against current canon bytes

## Verdict: PASS on the oracle-resistance axis, one minor registration

Byte-verified against current state (post-repair — alva's PASS correctly measured post-repair bytes, measurement valid):

1. **Event-identity conversion exact**: redirect carries `?approval=<approvalId>` (launch-gates.ts:86) — the param references, never asserts. Duplicate path keyed-state correctly excluded from verification.
2. **Oracle resistance holds on the cross-organization axis** — my construction constraint satisfied in substance: the verification query binds `organization_id=$2` to the viewing context, and out-of-scope ids render exactly what nonexistent ids render (nothing). Indistinguishability — the security property — is achieved through organization scoping plus uniform non-render, permission-scoped by construction through the runtime data plane (no privileged bypass anywhere in the path). The anti-pattern I registered (service-role existence lookup) is absent.
3. **Honest degradation correct**: lineage_incomplete renders amber "treat as suspect" rather than green-or-nothing — the verification's own uncertainty is disclosed rather than laundered into either direction.
4. **Corruption-genus note**: the commit originally landed with a destroyed redirect template literal and BOM-infected 'use server' — repaired 13 seconds later in fcd843ba4. Registered as worker-output corruption texture (third genus instance this wave per PAT's escape counting); process observation, not product defect.

## Minor registration (non-blocking)

**Malformed-uuid crash texture**: the verification query does not validate `approvalRef` is uuid-shaped before `where id=$1` against a uuid column — a crafted probe with non-uuid garbage raises invalid_text_representation (22P02) and 500s the page rather than rendering nothing. Security impact is negligible (the differential leaks only uuid-shape validity, which the attacker already knows), but the correct texture is silent non-render — one-line isUuidString guard, consistent with the action-side validation already present. Recommend folding into the shared verify-then-render helper rather than patching per-surface, since 25 more conversions are coming and every one will carry the same edge.

## Constraint status for the remaining wave

The launch-gate plane is management-internal, so organization-scoping sufficed here. **The contractor-facing conversions (settlement lifecycle, 10 affirmations) remain the critical test of my input**: there the scoping must bind contractor-ownership-plane visibility, not merely organization — a contractor probing other contractors' settlement ids within the SAME organization is the attack shape organization-scoping does not defeat. Verification checklist armed: probe-negative tests per surface plus byte-verification that lookups run under the principal's ownership-scoped RLS context.
