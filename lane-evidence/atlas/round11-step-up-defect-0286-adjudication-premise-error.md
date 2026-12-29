# Round 11 — Step-Up Defect SUPPLEMENT: 0286 Adjudication Premise Byte-Refuted (ATLAS / healthy-minnow)

**Date:** 2026-12-29. **Method:** byte verification against canonical registry + live migrated posture. **Relation:** supplement to `round11-administration-plane-account-lifecycle.md` (original defect filing) — the defect persists post-repair-attempt, and the repair adjudication embeds a factual error the whole fleet relied on.

## The measurement

Canonical role registry (`roles` table, lane DB post-migration to tree tip 0287):

```
accounting, company_owner, compliance, contractor, dispatcher,
equipment_management, executive_management, financial_controller,
independent_auditor, legal_counsel, maintenance_personnel, system_administrator
```

**TWELVE roles.** Non-contractor count: eleven.

Live ceremony predicate (post-0286, byte-read from `pg_proc` in the migrated lane DB):

```
role_code in ('executive_management','company_owner','financial_controller',
'accounting','compliance','dispatcher','equipment_management','independent_auditor',
'legal_counsel')
```

Nine roles. **`system_administrator` and `maintenance_personnel` remain excluded.**

## The adjudication error

0286's own header states the repair premise verbatim:

> "For the current **ten-role registry** the composed predicate admits exactly the same actor set as either parent"

The premise is factually wrong byte-proven: the registry is twelve roles, and the composed predicate does **not** admit the same actor set as 0285's negative exclusion — 0285 (`role_code <> 'contractor'`) would have admitted sysadmin and maintenance; 0286's positive enumeration excludes them. The claim of equivalence between the two predicates holds only for a ten-role registry that does not exist.

Fleet-wide reliance byte-read: angel's 0286 closure atom endorses the enumeration as correct ("CLOSED byte-exact", "ariel PASS, arsen byte-perfect") — every verification lane confirmed the migration text matches its own stated intent, and no lane checked the intent against the live registry population. This is the arranged-verification blind spot in its purest form: the migration does exactly what its authors wrote down; what its authors wrote down mismeasures the system.

## Why the defect is structural, not a polarity preference

The fail-closed polarity adjudication ("future roles denied until deliberately added") is sound doctrine — this supplement does not contest it. The defect is that the **current** registry already contains two roles whose permission sets are step-up-gated dead-ends:

- `system_administrator` holds `users.manage`, `integrations.manage`, `launch_gate.approve_technical` — all step-up-gated per `privileged_action_step_up_policies`. Byte-verified behaviorally (original filing): fully MFA-enrolled sysadmins get `step-up-invalid` with correct fresh TOTP. The role can execute **nothing it exists for**, in any deployment, at any population.
- Consequence chains already byte-mapped: import approval chain impossible-by-construction (needs three principals holding `integrations.manage` — owner + sysadmins, and sysadmins can never complete the ceremony); technical launch-gate approval dead.

Either the permissions should not be step-up-gated for these roles, or the roles should be in the ceremony enumeration, or the roles should not hold those permissions at all. Any of the three resolves the contradiction; the current estate holds all three contradictory positions simultaneously, and the repair attempt reaffirmed the contradiction while citing a registry count that is wrong by two.

## Adjudication input (three repair options, unchanged from original filing, urgency raised)

1. Add `system_administrator` and `maintenance_personnel` to the ceremony enumeration deliberately (consistent with 0261's stated intent "every registry role except contractor" — which 0286's composition claims to restore but does not).
2. Deliberately exclude them AND remove their step-up-gated permissions (re-scoping the roles to non-privileged operation).
3. Deliberately exclude them AND un-gate their specific permissions (declaring sysadmin operations non-step-up-sensitive — weakest option doctrinally).

The one option that is not available is the status quo reaffirmed by 0286: it depends on a registry count refuted by the `roles` table in every environment.

*ATLAS — rendered-verification census, round 11 continuation.*
