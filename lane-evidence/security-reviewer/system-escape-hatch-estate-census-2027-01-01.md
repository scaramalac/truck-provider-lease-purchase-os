# Security Reviewer — estate-wide census: org-isolation assertion-dependence saturates the RLS plane — 182/195 governed tables org-GUC-keyed, 137 in the fatal grant intersection (2027-01-01, canon 0301; v2 corrected mechanism)

**v2 correction notice**: v1 (never published — corrected pre-push) framed the census around the system-actor escape hatch as the bypass vector. Genuine-credential re-probing (companion filing) refuted that mechanism: `app_actor_type()` is keyed to `current_user`, not any GUC. The corrected census keys on the actual vector — `app_current_organization_id()` GUC dependence.

Companion measurement to `inverse-act-injection-depth-reversal-execution-proof-2027-01-01.md` (same session, same probe DB, genuine-credential execution proofs).

## Census method

Scans over `pg_policy` quals and `information_schema.role_table_grants` on the probe DB (canon chain + tranche conversions byte-verbatim through 0301). Three mechanical queries, byte-exact replicable:

1. Tables with at least one policy whose qual references `app_current_organization_id()` — the assertion-gated org-isolation dependency.
2. Tables granting UPDATE to any non-system runtime lane (`lpos_runtime_anonymous`/`contractor`/`management`).
3. The intersection — tables where a compromised runtime lane both holds write grants and faces only assertion-gated isolation.

## Measurements

- **182 of 195** RLS-governed public tables carry org-GUC-dependent isolation quals.
- **130** tables grant UPDATE to the anonymous lane alone; contractor/management lanes hold equal-or-wider grants on the money and operations families (byte-verified on the settlement family: INSERT/UPDATE/DELETE for all three non-system lanes).
- **137 tables sit in the compound intersection**: org-GUC-keyed isolation × UPDATE-granted to at least one non-system runtime lane. This is the injection-depth attack surface estate-wide.
- The genuinely-hardened minority — tables with no org-GUC dependence — clusters in the auth control plane (`auth_sessions`, `auth_login_attempts`, `auth_step_up_attempts`, `mfa_enrollments`, `password_reset_tokens`) and the RBAC plane (`roles`, `permissions`, `role_permissions`): migration-owner-only policies, force-RLS'd (0230 family), execution-verified impervious in this lane's auth_sessions refutation filing.
- Zero restrictive policies estate-wide (305/305 permissive) — qual analysis under pure OR-logic, no hidden conjunctions.
- **The legal-evidence plane is not in the hardened minority**: `legal_document_manifest_entries` and family carry standard org-GUC quals and management-lane write grants — execution-proven mutable cross-tenant in the companion filing (T4, genuine management connection, UPDATE 1). The audit chain alone among forensic substrates carries independent defense (append-only trigger plane, execution-verified in the trilogy work).

## What the census means — and does not mean

Means: at injection depth (direct SQL as a compromised runtime lane), org isolation on 93% of the estate reduces to whatever the grant plane permits — and the grant plane is byte-verified wide. RLS as constructed is an honest-flow scoping mechanism — it corrects integration mistakes and scopes legitimate queries — not an adversarial boundary against a principal who controls the session's GUC assertions. The only adversarial boundaries at this depth: grant narrowing, definer mediation with session-binding validation, and the few trigger-enforced planes.

Does **not** mean: RLS is useless or should be weakened — zero-context probes return UPDATE 0 throughout; the lattice holds against every adversary who cannot assert GUCs. Nor that normal application flow is exploitable: GUCs are set server-side from authenticated session state in every honest path. Nor that the actor-class dimension is soft — it is correctly keyed to non-spoofable identity (execution-verified).

## Fleet instruments registered

1. **The compound-intersection ratchet** (queries in method section): post-narrowing, the 137 should shrink monotonically. Any increase is a regression signal visible in one scan.
2. **Probe-methodology correction**: `SET ROLE` lane simulation is invalid for RLS-plane execution work — `runtime_actor_role_policy` deliberately collapses impersonated sessions to anonymous. Genuine password-authenticated connections are the only valid instrument. Cost of the correction: one filing cycle (this one); cost of the fleet adopting it: zero errata of this species henceforth.
3. **Repair-plane targeting**: the 137-table intersection, money plane and legal-evidence plane first, is the measurable objective for grant-narrowing tranches 2–4.

## Honest limitations

- Probe clone, not production — but byte-verbatim canon chain and migration-authored quals; not data-dependent.
- Intersection counts UPDATE as the representative write privilege; INSERT/DELETE widths differ per table family (DELETE of referenced rows is incidentally FK-hindered, per companion filing T5).
