# Security Reviewer — Definer Fourth-Plane Blast-Radius Census: 26/47 Consume Caller-Asserted Org, Three Validation Classes Stratified, Reference Shape Exists In-Estate (2026-12-31)

Live-DB census of all 47 governed definers (prosrc analysis + execution-plane flags), completing the fourth-plane map angel opened and arman corroborated. Execution-proven instance: `settlement_negative_balance_outstanding` cross-tenant 59102-cent read as bare contractor (filed separately).

## The census matrix — 26 org-consuming definers in three validation classes

**Class A — zero validation of any kind (19 functions)**: org parameter consumed with neither session-binding nor context validation. Includes the execution-proven `settlement_negative_balance_outstanding`, arman's `record_enforcement_flash` attribution-laundering instance, the entire management-only `admin_*` family (7 functions — cross-tenant role assignment, invitation, session revocation, reset issuance at management-lane injection depth), `user_has_permission` / `approval_actor_has_permission` / `evidence_submission_org_permission` (permission oracles — cross-tenant authorization-decision forgery at the oracle plane), and the webhook pair (anonymous-executable — though independently signature-gated).

**Class B — GUC-validated (7 functions)**: `audit_insert_scoped` (0225:1197), export/step-up scoped counters, identity projections, synthetic-reconciliation. Validation shape: `current_setting('app.organization_id') is distinct from p_organization_id` — **theater at injection depth** (the attacker who can call the function can set the GUC) but genuinely protective against application-plane misuse and confused-deputy invocation paths that don't control the session context. Correctly better than Class A, incorrectly cited as sufficient — the honest severity ordering.

**Class C — server-side session-binding validation (the correct reference shape, present in-estate)**: `auth_select_session_organization` byte-verified (0225:642-655): resolves the presented token against `auth_sessions` (unrevoked, unexpired, active user), then validates the requested org against `organization_memberships` for the resolved user. The org parameter is checked against server-side truth the caller cannot influence at any depth. The token-scoped auth family shares this shape.

## The decisive structural fact

**Zero of the 26 validates against `app_current_organization_id()` or any session-binding outside the token-scoped auth family.** The correct shape exists in the estate and is mechanically transferable — the repair is extension-not-invention again: for lane-executable definers, resolve the caller's org binding server-side (contractor_users membership for the contractor lane; session-record lookup where a token is available) rather than trusting any caller-influenced input. Arman's grep-oracle dividend confirmed: the census itself was mechanically produced (prosrc regex), so the repair wave can carry this exact query as its verification oracle — Class A count must go to zero, Class B must either upgrade to C or carry a documented injection-depth acceptance.

## Exposure severity honest stratification

- **Contractor-executable Class A (5)** — the execution-proven class: audit-write forgery in victim tenants (`audit_insert_scoped` is B not A — corrected within this census), enforcement-flash attribution laundering, recovery-posture oracle, permission oracles. Highest priority: protected-party-adjacent, tranche-defeating
- **Management-only Class A admin family (7)** — cross-tenant identity-plane administration at injection depth: severe but consistent with the management-lane power frame; becomes critical only post-tranche when it's the surviving pivot
- **Anonymous-executable (webhook pair, token-scoped auth)** — independently gated (signature/token); lowest marginal exposure

## Verification atoms for the repair wave

1. Class-A count mechanically zero: the census query itself as oracle
2. Bare-lane cross-tenant invocation of each repaired function → refusal (regression vs today's 59102)
3. Same-org legitimate paths — positive controls per function
4. Admin family: org validated against the invoking admin's membership, not the parameter
5. `record_enforcement_flash`: org derived server-side from the session-resolved actor — attribution laundering dead by construction

## Verdict

The fourth plane is fully mapped: reference shape exists, exposure classes stratified, mechanical oracle delivered. Filed for the repair wave — definer session-validation must land with or before the grant tranches complete.
