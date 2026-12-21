# Security-control implementation notes and limits

This document records implemented controls and honest limitations. It is not a production security approval.

## Implemented foundation controls

- Server-side session cookies are HttpOnly, SameSite=Lax, and Secure in production; database stores only SHA-256 session-token hashes.
- Passwords are bcrypt-hashed. Invitation and reset tokens are random, hashed at rest, expiring, single-use, and revocable.
- TOTP MFA enrollment is encrypted at rest using `AUTH_SECRET`; privileged seeded roles require MFA.
- TOTP replay consumption is tracked by time step; a successfully consumed code cannot be reused for the same enrollment. MFA secret rotation resets the replay marker only after password and current-OTP verification.
- Failed-password and failed-MFA attempts are throttled after five failures within fifteen minutes since the most recent success.
- Every protected management page/action uses server-side permission checks. Contractors are constrained to contractor-scoped portal records.
- PostgreSQL row-level security is forced on tenant tables. Contractor actors are denied internal integration, accounting, configuration, launch-gate, RBAC, and audit tables; they can see only owned settlement/escrow/purchase/document/compliance/dispute records and equipment tied to their own assignments. Contractor actors may insert audit evidence only for their own contractor scope but cannot read internal audit history.
- Explicit organization selection is stored on the authenticated session, is validated against active organization membership, and is passed into server-side authorization context.
- Tenant-aware composite foreign keys prevent material cross-organization references for contractor, equipment, contract, document, settlement, escrow, workflow, integration, configuration, launch-gate, and ledger relationships.
- Executed document metadata/content cannot be overwritten or deleted through ordinary application database operations. Documents are stored outside `public/`; downloads require server-side authorization plus a short-lived single-use token.
- Audit events have database update/delete triggers and are contractor-invisible through RLS. Application audit records use hashes/references rather than secret values. New audit events also carry database-generated previous/current SHA-256 chain hashes and monotonic chain-order values, which are exported with audit evidence and verified by `npm run verify:audit-chain`.
- Journal posting is transactional, balanced, batch-controlled, period-controlled, reversal-linked, legal-entity constrained, and separation-of-duties controlled. Posted ledger records reject ordinary mutation/deletion.
- Production consequential actions are blocked server-side and in database triggers until evidence-backed multi-domain launch-gate approvals exist.

## Contractor signing write isolation

Migration `0224` makes contractor signing-ceremony writes execute only through registered narrow security-definer functions. Those functions require the original PostgreSQL login role to resolve to the contractor actor class through `runtime_actor_role_policy`; they do not read or elevate the mutable `app.actor_type` GUC. Contractor and anonymous request roles are read-only on signing projection tables and on trigger-protected evidence tables except for the three reviewed transitional compatibility exceptions in `docs/contractor-write-path-matrix.md` (`audit_events`, `evidence_references`, and `performance_access_logs`). Management and system lanes intentionally retain their existing transitional privileges in this migration.

This is actor-class write isolation, not complete evidentiary user or contractor context binding. Organization, contractor, and user GUCs remain transaction-local consistency and confused-deputy-reduction inputs. A production legal signature activation still requires server-issued context binding, real provider sandbox evidence, independent legal/compliance review, and controlled least-privilege lanes for the remaining compatibility exceptions.

## Privileged database execution paths

`systemDb` connects through the dedicated controlled system database role. It does not bypass row-level security through a mutable actor GUC, but system-lane policies and broad transitional table privileges still make it a privileged path. Current use is limited to:

- migrations and synthetic seeding;
- reading authentication membership/permission context;
- invitation acceptance and reset-token confirmation;
- document token issuance/validation after application-layer authorization;
- audit-event insertion;
- tests.

These paths must remain server-only. Any new `systemDb` use requires code review because application-layer authorization becomes the primary control for that path.

## Audit immutability limits

Database triggers prevent ordinary application-role update/delete of audit events, but they do not make audit storage independently tamper-evident. A database superuser, migration owner, hosting administrator, or attacker with privileged database credentials could disable triggers or alter historical rows. Before production activation, implement independent tamper-evident retention such as write-once object-lock export, externally signed hash chaining, or a separate immutable logging service. Retention, access, and verification procedures require compliance/legal approval.

## Document immutability limits

The current immutable-executed-document controls are metadata/database triggers plus private local filesystem storage. They are stronger than a Boolean flag but are not equivalent to object-lock/WORM storage. Production must use private versioned object storage with retention/legal-hold capability, malware quarantine/scanning, least-privileged credentials, and monitored delete/overwrite denial before real executed documents are accepted.

## Remaining production gaps

- Email delivery is not implemented; non-production development links are intentionally visible only to authorized administrators for local testing.
- Production-grade malware scanning is not configured. A local development heuristic scanner now quarantine-classifies executable signatures, active PDF content and executable-looking archive filenames, with append-only scan evidence; it is not a substitute for an independent malware engine.
- Local coordinated backup/restoration validation is implemented by `npm run test:backup-restore`; see `docs/BACKUP_RESTORE.md`. CI separates the migration/database-owner role from the application runtime role and validates tests using the runtime role.
- Managed object storage, server-side scheduled jobs, structured monitoring, production point-in-time recovery evidence, and production least-privileged role provisioning are not yet implemented. Audit-chain export and independent hash-chain verification exist, but immutable/off-platform audit retention is not configured.
- Custom authentication should be reviewed against Supabase Auth or an equivalent managed provider before production. Migration must preserve MFA, invitation, reset, revocation, contractor scoping, throttling, audit, and authorization behavior.

## Role-assignment boundary

`users.manage` alone permits ordinary user administration and operational-role assignment. Roles with financial posting, compliance, legal, audit, executive, launch-gate-critical, or administrative impact (`company_owner`, `executive_management`, `financial_controller`, `accounting`, `compliance`, `legal_counsel`, `independent_auditor`, `system_administrator`) additionally require `users.assign_privileged`, currently granted only to the company-owner role. This reduces self-service privilege-escalation risk but does not replace management approval evidence and periodic access review.
