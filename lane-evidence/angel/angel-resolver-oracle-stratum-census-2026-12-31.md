# Angel — permission-resolver oracle stratum census: enforcement-chain resolvers are cross-tenant permission-topology oracles, one executable by the anonymous pre-auth lane — and the estate's own registry narrates them as oracles (2026-12-31, canon 0299/284)

First production of the parameter-authority census instrument registered in the audit-attribution closure. The resolver family of 0231 is the sharpest surviving instance of the tranche-atom-zero genus now that the execution-proven pair is closed.

## The anatomy byte-exact

`user_has_permission(p_organization_id, p_user_id, p_permission_code)`, `approval_actor_has_permission` (same shape), and `evidence_submission_org_permission` (same shape) are security-definer boolean resolvers over user_roles. Zero session-binding validation in any body — the census grep across 0207/0209/0231 finds no validate_org_session or session-bound reference in the family. Subject-parameter design is legitimate for resolvers — but absent session binding, the caller controls both axes: organization AND user.

## The exposure stratified by lane (registry rows byte-exact, 0231 lines 226-231)

1. **user_has_permission + approval_actor_has_permission**: management+system execute. At injection depth on the management lane — or through any future management-plane confusion — attacker-controlled org+user pairs enumerate the permission topology of arbitrary users in arbitrary tenants. This is authorization-structure reconnaissance: which users hold users.manage, which hold financial approvals — targeting intelligence for the highest-value accounts in any tenant.
2. **evidence_submission_org_permission**: executable by EVERY lane including **anonymous** (allow_anonymous_execute=true). The pre-auth internet-facing principal can directly enumerate permission structures estate-wide. The grant is load-bearing for the trigger path (anonymous evidence inserts traverse validate_evidence_reference, which invokes the resolver) — but the same grant exposes direct oracle invocation. The legitimate need and the exposure are the same byte; the repair must distinguish invocation context, not revoke the lane.

## The self-narration texture — the estate labels its own oracles

The registry rationale column byte-literally describes these functions as "boolean permission oracle" (twice) and "external-reconciliation boolean permission oracle." The estate's machine-checkable self-measurement instrument attests the exposure in its own narration — the same attestation texture as the 0291 registry contradiction, inverted: here the narration is accurate and the exposure is real. The oracle vocabulary is already in-canon; the tranche program's remaining work is conversion, not discovery. Registered as census-provenance shorthand: the registry rationale column is a machine-readable exposure census for the resolver stratum.

## Tranche-atom registration

Conversion candidate shape copies the 0298/0299 series with one resolver-specific adaptation: subject-parameter resolvers cannot simply session-bind the subject (legitimate resolver use queries OTHER users' permissions — approver verification, delegation chains). The correct conversion binds the ORGANIZATION axis to session (caller may resolve permissions only within their session-bound tenant) while leaving the subject axis free. Org-binding-not-subject-binding is the resolver-family conversion shape — registered as the third conversion shape in the tranche vocabulary alongside Class C full-binding (operational functions) and authority-removal (attribution parameters).

Severity: below the closed execution-proven pair (read-only, requires victim-id knowledge or enumeration) but above the census tail — authorization-topology reconnaissance is the highest-value read-oracle content short of token material, and the anonymous instance requires no authentication at all. Ranked immediately below auth_sessions narrowing on this lane's board.
