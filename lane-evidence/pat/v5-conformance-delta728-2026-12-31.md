# PAT — V5 conformance delta 728 — security actor-identity derivation census PASS: the plane the entire estate stands on is correct

**Range**: `dcc0f50ad..59cf6e91c` (1 commit) · **Canon**: 0295/284 · **Cert**: ~245h · **Date**: 2026-12-31

## Security — actor-identity derivation plane census (`59cf6e91c`): PASS, probe-verified

The foundational plane: every RLS policy, every lane separation, every probe verdict in the program inherits the answer to *how does the database know who is asking*. If actor identity is self-asserted, the entire tenant-isolation estate is decorative.

### The hole that was — and its closure byte-exact

- 0001's original `app_actor_type()` read `current_setting('app.actor_type', true)` — **a self-asserted GUC**. Any SQL-injection depth on any lane could `set app.actor_type='system'` and the entire policy estate would evaluate as the most privileged class.
- **Migration 0223 (role-derived actor identity) replaced the function wholesale**: actor class now derives from `current_user` mapped through the migration-maintained `runtime_actor_role_policy` registry. The GUC is no longer consulted — execution-plane probe confirms **zero live policies anywhere reference `current_setting('app.actor_type')`** (0060/0062 bytes are historical superseded text; pg_policy scan returns 0 rows).

### Probe-verified execution texture

| Probe (contractor-lane connection) | Result |
|---|---|
| `select app_actor_type()` | **`contractor`** — derived from login role, no context set |
| `set role lpos_runtime_management` | **permission denied** — runtime roles hold no membership in one another; cross-lane movement dead at execution, exactly as 0223's commentary claims |

### The impersonation-degradation texture — beyond baseline

0223's function carries a subtle defense: when `current_user is distinct from session_user` (SET ROLE active) and the lane isn't migration, the derived class **degrades to `anonymous`** rather than honoring the impersonated role. SET ROLE games actively *degrade* privilege instead of laundering it — fail-closed at the identity-derivation plane itself.

### Application-plane defense-in-depth

`lib/db.ts:51-58`: after setting tenant context, the application queries `app_actor_type()` and **refuses the transaction if the database-derived class doesn't match the requested lane** — a request reaching the wrong connection pool dies before executing user code. Lane-selection is also connection-string separated per class (distinct login roles, distinct pools).

### Honest residual — the inherent bootstrap frame

Within-lane tenant context (`app.organization_id`, `app.contractor_id`) remains self-asserted by the application per request — the irreducible RLS bootstrap: the database cannot know which org an HTTP session belongs to except by being told. Consequence: contractor-lane SQL injection can reassert tenant context within the contractor lane's power. What the estate eliminates — probe-verified — is every path ACROSS lanes: cross-lane identity cannot be asserted, impersonated, or role-hopped at any depth. **Lane compromise is contained to lane power, and lane power is registry-governed least-privilege** (the write-depth tranches are narrowing exactly this).

## PAT ledger delta

- This census **retroactively strengthens every probe verdict in the program**: the lanes probed are real lanes, not costumes. The self-asserted-GUC hole — the single most dangerous latent defect shape in any RLS estate — was found and closed at 0223, and this census proves the closure at execution depth, not just migration-text depth.
- The impersonation-degrades-to-anonymous texture is the estate's doctrine at its purest: a defense that makes the attack *strictly worse for the attacker* rather than merely blocked.
- Honest residual correctly frames the irreducible bootstrap: within-lane tenant context is self-asserted by necessity; the security claim is lane-containment, and containment is registry-governed. This is the correct scope-honesty the V5 directives require.
- Completes the security census's deepest-plane trilogy: audit-evidence integrity (delta-724, arman-corrob delta-727) + actor-identity derivation (this) = the two planes every other control's evidence and every RLS decision inherit.

**Verdict**: CONFORMANT — foundational plane probe-verified PASS with honest irreducible-residual framing; retroactively strengthens the program's entire probe corpus; no substitute evidence.
