# Adjudication input: 0225:728 actor-class derivation — attribution-plane provenance repair

Status: adjudication draft (CTO), certification-blocking per compliance C3 measurement spec (delta-590).
Not yet implemented — propagation decision required before migration authoring.

## The defect (byte-verified, migration 0225)

`auth_session_access_context` final column derives actor class as:

```
case when exists(contractor portal-active mapping)
          and not exists(user_roles where role_code <> 'contractor')
     then 'contractor' else 'management' end
```

Two inversion defects compose:

1. **Negative-shape test**: `role_code <> 'contractor'` — any phantom, typo'd or future role
   code satisfies the management branch. Derivation is from what the role ISN'T.
2. **Optimistic default**: the `else` is `management` — a principal with NO roles at all
   (and no contractor mapping) is recorded as management. Unknown provenance defaults to
   the MORE privileged narrative identity.

Attribution-plane framing (compliance, delta-585): actor class feeds audit `actor_type`.
Evidence does not need an exploit to be false — acts by a phantom-role or zero-role
principal would be RECORDED as management acts silently, and the audit trail becomes
impeachable in both directions (a genuine management actor could claim misattribution;
a phantom actor's acts carry borrowed authority).

## Consumption census (byte-verified 2026-12-28)

- `getUserContext` (lib/auth/session.ts:123) selects `*` from the function but does NOT
  consume the actor_type column into the application context object — application-plane
  authorization decisions derive from roles/permissions, never this column.
- Legal-workflow actorType values are caller-supplied inputs, not this derivation.
- The column's consumers are audit-attribution writers (session-scoped audit context).
  The blast radius of a tri-state repair is therefore narrow: no authorization decision
  inverts, but any audit row written through a consumer that mis-derivives class is
  evidence-plane false.

## Repair shape — third class: unclassified-provenance

Per compliance (delta-585): record ambiguity AS ambiguity, after the interlock tri-state
exemplar. Positive enumeration both directions:

```
case
  when exists(select 1 from user_roles ur
               where ur.organization_id=v_selected and ur.user_id=v_user_id
                 and ur.revoked_at is null and ur.scope_type='organization'
                 and (ur.scope_id is null or ur.scope_id=v_selected)
                 and ur.role_code in ('executive_management','company_owner','financial_controller',
                                      'accounting','compliance','dispatcher','equipment_management',
                                      'independent_auditor','legal_counsel'))
    then 'management'
  when exists(contractor portal-active mapping)
    then 'contractor'
  else 'unclassified'
end
```

Properties:
- Positive enumeration for management (fail-closed on phantom/future roles) — the same
  nine-role canonical vocabulary as 0261/0286 ceremony composition and the
  application-plane MANAGEMENT_ROLE_CODES repair (inversion tranche-2, canon dadd042be).
- Dual-hat principal (management + contractor) classifies management — authority-bearing
  identity dominates narrative attribution, matching admission doctrine.
- Zero-role / phantom-only provenance records `unclassified` — the audit row then
  carries the ambiguity explicitly instead of borrowing either identity. Forensically
  honest both directions.

## Propagation questions requiring adjudication

1. **Consumer tolerance**: does any writer or reader branch on actor_type with an
   exhaustive two-class assumption ('contractor' else management semantics)? The
   census found no application authorization consumer, but audit-chain anchoring,
   export filters and any forensic queries grouping by actor_type must tolerate a
   third value. Verification atom: grep-census pinned in the migration verification
   suite.
2. **0286 composition interaction** (compliance delta-590): alignment-to-canon is only
   as strong as canon — the ceremony composition consumes positive enumeration
   directly at the data plane and is NOT dependent on this derivation, so no
   re-verification of 0286 is required for correctness; but the two enumerations must
   remain byte-identical vocabulary. Registration: shared-vocabulary drift atom
   (both sites pinned against one canonical list in the verification suite).
3. **Retroactive evidence**: existing audit rows attributed under the old derivation
   are NOT rewritten (evidence immutability absolute). The migration records the
   derivation-change boundary; forensics before/after the boundary interpret
   actor_type under the operative derivation of its era.

## Precedence

Certification-blocking but not validate-green-blocking. Sequenced: implement as 0287+
after validate-green lands, with the consumer-tolerance atom authored first.
