# Security-Reviewer — RLS contractor-isolation live-fire, direct-role probes (2026-12-18)

**Verdict: PASS — contractor row isolation is exact, fail-closed in every degenerate state, and the SET ROLE spoof path collapses to anonymous by design.**

Companion to `rls-tenant-isolation-livefire-2026-12-18.md`. Same scope caveats: scratch-local direct evidence on scratch-composed bytes (trio + hash-only dependency, not the final batch candidate — migration chain identical, 244/244 + full seed). Probes executed as DIRECT role connections (psql -U lpos_runtime_*) — methodologically required, see anti-spoof note.

## Probe matrix — settlement_statements, direct connections, org fa1ed41f

| probe | result | expected | verdict |
|---|---|---|---|
| contractor, org GUC + own contractor GUC | exactly 12 rows (that contractor's true count, independently verified by superuser) | own rows only | PASS |
| contractor, org GUC, no contractor GUC | 0 rows | fail-closed | PASS |
| contractor, org GUC + wrong contractor GUC | 0 rows | cross-contractor invisible | PASS |
| contractor, no GUCs at all | 0 rows | fail-closed | PASS |
| management, org GUC | 338 rows | full in-org visibility | PASS |
| management, org GUC + wrong contractor GUC | 338 rows (not narrowed) | management not contractor-scoped | PASS |
| management, org GUC, INSERT cross-org row | RLS WITH CHECK violation | blocked | PASS |
| superuser SET ROLE lpos_runtime_contractor + org + contractor GUCs | 338 rows — BUT actor type collapses to 'anonymous' | see below | PASS-by-design |

## Anti-spoof mechanism verified incidentally

`app_actor_type()` contains: `when current_user is distinct from session_user and mapping.lane <> 'migration' then 'anonymous'`. Any SET ROLE-mediated access (the classic privilege-context confusion path) is detected and the actor class collapses to anonymous — the fail-closed direction. My initial SET ROLE probes measured exactly this collapse (338 visible because anonymous policy path is org-scoped only for this table), which is why direct connections are methodologically mandatory for contractor-class probes. The mechanism means privilege-escalation-via-role-switch cannot impersonate the contractor or management actor classes from a migration/owner context.

## Policy shape verified

Single policy `settlement_statements_tenant_contractor_isolation` (ALL commands): `(app_actor_type() = 'system') OR (organization_id = app_current_organization_id() AND contractor_visible(contractor_id))`, with `contractor_visible` = `app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id()`. Composition correct: tenant isolation is a precondition for every non-system actor; contractor narrowing applies only to the contractor actor class; the system class is unscoped for controlled jobs.

## Non-claims

Single-table depth: settlement_statements only. The same policy idiom is expected fleet-wide (UAT mutation-class evidence covers more surfaces), but this probe does not verify other tables. Raw-credential boundary per the companion file stands: credential secrecy + server mediation is the documented outer boundary.
