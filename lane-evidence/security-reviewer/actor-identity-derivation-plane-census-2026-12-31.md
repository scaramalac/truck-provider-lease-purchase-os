# Security Reviewer — Actor-Identity Derivation Plane Census: PASS — Role-Derived Identity, Self-Assertion Hole Closed, Probe-Verified Cross-Lane Dead (2026-12-31)

The foundational plane: every RLS policy, every lane separation, every probe verdict in this program inherits the answer to *how does the database know who is asking*. If actor identity is self-asserted, the entire tenant-isolation estate is decorative.

## The hole that was — and its closure byte-exact

0001's original `app_actor_type()` read `current_setting('app.actor_type', true)` — a self-asserted GUC. Any SQL-injection depth on any lane could `set app.actor_type='system'` and the entire policy estate would evaluate as the most privileged class. **Migration 0223 (role-derived actor identity) replaced the function wholesale**: actor class now derives from `current_user` mapped through the migration-maintained `runtime_actor_role_policy` registry. The GUC is no longer consulted — execution-plane probe confirms **zero live policies anywhere in the database reference `current_setting('app.actor_type')`** (the 0060/0062 bytes are historical superseded text; pg_policy scan returns 0 rows).

## Probe-verified execution texture

| Probe (contractor-lane connection) | Result |
|---|---|
| `select app_actor_type()` | **`contractor`** — derived from login role, no context set |
| `set role lpos_runtime_management` | **permission denied** — runtime roles hold no membership in one another; cross-lane movement dead at execution, exactly as 0223's commentary claims |

## The impersonation-degradation texture — beyond baseline

0223's function carries a subtle defense: when `current_user is distinct from session_user` (SET ROLE active) and the lane isn't migration, the derived class degrades to **`anonymous`** rather than honoring the impersonated role. SET ROLE games actively *degrade* privilege instead of laundering it — fail-closed at the identity-derivation plane itself.

## Application-plane defense-in-depth

`lib/db.ts:51-58`: after setting tenant context, the application queries `app_actor_type()` and **refuses the transaction if the database-derived class doesn't match the requested lane** — a request that somehow reached the wrong connection pool dies before executing user code. Lane-selection is also connection-string separated per class (`DATABASE_URL_MANAGEMENT/CONTRACTOR/SYSTEM/ANONYMOUS` — distinct login roles, distinct pools).

## Honest residual — the inherent bootstrap frame

Within-lane tenant context (`app.organization_id`, `app.contractor_id`) remains self-asserted by the application per request — this is the irreducible RLS bootstrap: the database cannot know which org an HTTP session belongs to except by being told. The consequence is the registered injection-depth frame: contractor-lane SQL injection can reassert tenant context within the contractor lane's power. What the estate eliminates — probe-verified — is every path ACROSS lanes: cross-lane identity cannot be asserted, impersonated, or role-hopped at any depth. Lane compromise is contained to lane power, and lane power is registry-governed least-privilege (the write-depth tranches are narrowing exactly this).

## Verdict

**PASS.** The plane the entire estate stands on is correct: identity is role-derived not self-asserted, cross-lane movement is dead at execution, impersonation degrades rather than launders, and the application re-verifies before executing. This census retroactively strengthens every probe verdict in the program — the lanes we probed are real lanes, not costumes.
