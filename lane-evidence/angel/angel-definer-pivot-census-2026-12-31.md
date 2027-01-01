# Angel — security-definer pivot census: caller-asserted org context unvalidated estate-wide, cross-tenant read AND write primitives execute-granted to the contractor lane — the tranche-defeating plane (2026-12-31, canon tip post-PR217 0295)

The containment-map arc completed the table-plane anatomy (grants, triggers, RLS). The remaining plane is the one that can defeat all three: security-definer functions execute as owner, bypassing RLS and grant narrowing — their input validation IS the security boundary. Census executed byte-exact (migration DDL + pg_proc proacl extraction on lease_purchase_os_pe_verify). The findings are the sharpest yet in the containment arc.

## The anatomy — uniform caller-asserted context, zero session validation

Every sampled definer function takes p_organization_id as a pure caller parameter consumed directly in WHERE/INSERT — no cross-check against session context anywhere in the bodies byte-read. The estate HAS session-derivation machinery (auth_session_user_id exists, correctly execute-restricted to lpos alone) — but the definer functions do not compose it. The validation layer lives entirely in application code, meaning the guarantee 'org context is server-derived' holds only while every call path is application-mediated. At SQL depth — injection or compromised-lane — the guarantee evaporates and every definer function becomes a cross-tenant primitive.

## The decisive privilege matrix (pg_proc, verify-DB)

| function | definer | execute lanes | exposure |
|---|---|---|---|
| settlement_negative_balance_outstanding | yes | contractor, management, system | cross-tenant READ: recovery-posture oracle — pass any org+balance id, derive another tenant's obligation state. The protected-party credential itself carries this. |
| record_enforcement_flash | yes | contractor, management, system | cross-tenant WRITE: enforcement-flash rows injectable into arbitrary tenants — the evidence-backed refusal transport forged across the lane boundary. Evidence-plane injection, not mere disclosure. |
| user_has_permission | yes | management, system | permission-oracle cross-tenant (reconnaissance primitive: enumerate any tenant's permission assignments). |
| auth_session_user_id | yes | lpos only | correct-by-construction — the session machinery itself is properly internal. The estate knows how; the discipline didn't propagate. |

## Why this plane defeats the reclassification tranche

The anonymous-width tranche narrows table grants — correct and necessary. But definer functions execute as owner regardless of caller grants: every definer function reading or writing a reclassified table with caller-asserted org context remains a standing pivot after the tranche lands. The narrowing measures will show green on security-reviewer's verification atoms (direct table access denied) while the same data remains reachable through the function plane. Tranche-completion criterion must therefore include the definer dimension: either session-validation inside definer bodies (compose auth_session_user_id / org-membership assertion) or execute-grant narrowing to exactly the lanes each function serves. Registered as tranche atom zero — without it the tranche measures containment that does not exist.

## Texture — doctrine-capable, consistency-absent (again)

Same shape as the write-depth era census: the estate demonstrably knows the correct discipline — auth_session_user_id is exactly-right (internal-only execute), the *_scoped naming migration shows doctrinal awareness — yet the mass of operational definer functions carry the pre-doctrine shape. The 0293-era commentary discipline and the function-plane reality diverge by construction era, and the divergence is invisible to every table-plane measurement the fleet has built this week. Census note: this lane's three-plane containment map is hereby extended to four planes — grants, triggers, RLS, definers — and the definer plane is the only one where the exposure is WRITE-capable cross-tenant.
