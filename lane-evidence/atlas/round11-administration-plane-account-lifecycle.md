# ATLAS round-11 census atom — administration plane: account lifecycle + permission-ceremony discontinuity (structural, launch-blocking)

## Scope
Rendered-verification census of `/administration` account-lifecycle machinery (47-form plane): invitation creation, invitation acceptance, MFA enrollment — plus the byte-level root cause of the import-chain blockage found while arranging sysadmin principals. All probes against the genuine rendered interface, byte-confirmed in `lease_purchase_os_atlas`.

## PASS: invitation creation (byte-confirmed)
- Probe: owner invited two `system_administrator` users through `InviteUserForm` (useActionState progressive-enhancement form, hidden `idempotencyKey`).
- Byte: rows in `auth_invitations` with `token_hash` (**hash-only storage — raw token never persisted**), `expires_at`, `invited_by` lineage, `contractor_id` null for management-scope, pending (`accepted_at`/`revoked_at` null).
- Contract enforcement byte-read at `lib/actions/admin-users.ts:56-57`: contractor role REQUIRES contractor scope; non-contractor roles REFUSE contractor scope — anti-scope-confusion at input-contract depth.
- Idempotency: `status='duplicate'` absorb returns success with operator guidance ("use the original invitation link; no second invitation was created") — honest idempotency with remediation instruction.
- PII discipline: 23505 conflict path audit-logs `hashToken(email)` — the email is **hashed even in audit evidence references**.

## PASS: honest synthetic-delivery substitution (native disclosure)
- Success message byte-captured: "Invitation created. Copy this one-time development link; production email delivery is not configured." The system honestly discloses the synthetic-environment delivery substitution in the success texture itself rather than pretending email was sent — same genus as `Record synthetic event` labeling. No silent fixture anywhere in the lifecycle.

## PASS: invitation acceptance (byte-confirmed ×2)
- `/accept-invite?token=` surface: token + password (minLength 12 enforced) → `auth_claim_invitation` security-definer ceremony, anonymous-actor context, bcrypt(12) app-side. Error conversion correct: invalid/expired claims convert to operator-comprehensible refusal, not 500.
- Both sysadmin acceptances byte-confirmed; redirect `?reset=accepted`.

## PASS: mandatory MFA enrollment at first login — deepest enrollment doctrine censused
- First login redirects to `/mfa-setup` unconditionally — no unenrolled account reaches any surface.
- Two-stage enrollment byte-visible in surface copy: **"Viewing this page does not create [a secret]"** — the surface does not pre-mint secret material; **"The unconfirmed secret package is created only after password verification"** — proof-of-possession gates generation; OTP confirmation gates activation.
- `mfa_enrollments` byte: `secret_ciphertext` (secrets encrypted at rest, decrypted app-side only at verification), `last_otp_step` monotonic consumption column.
- Both sysadmins enrolled end-to-end through the rendered surface; confirmation redirects into permission-scoped home.

## STRUCTURAL DEFECT (launch-blocking, novel genus): permission-ceremony discontinuity — `system_administrator` and `maintenance_personnel` can never execute any privileged action

### Root cause byte-mapped
1. `record_privileged_step_up_ceremony` (0286 canon tip) validates the caller holds one of nine positively-enumerated roles: executive_management, company_owner, financial_controller, accounting, compliance, dispatcher, equipment_management, independent_auditor, legal_counsel.
2. The live role registry carries **twelve** roles — the enumeration omits `system_administrator` and `maintenance_personnel`.
3. Migration 0261's adjudicated intent byte-read: "positive enumeration of the management-plane roles that exist in the registry — **every registry role except contractor**". Migration 0286's header asserts "for the current **ten-role registry** the composed predicate admits exactly the same actor set" — factually wrong against its own estate: the registry carried twelve roles before 0286 landed (system_administrator present since 0225). The fail-closed default silently bit two extant roles, not future ones.

### Behavioral proof (this session)
- Both sysadmin users: full lifecycle genuine (invited → accepted → MFA-enrolled → logged in). Step-up ceremony at `/administration?error=privileged-step-up-required` with fresh-window TOTP: **`?error=step-up-invalid` both times**. Byte cross-check: enrollments confirmed, secrets correct (logins succeed consuming monotonic steps), yet ceremony refuses — the membership predicate, not cryptography.
- The catch-all in `recordStepUpAction` (`catch { evidenceId = null }` → step-up-invalid) **masks the membership refusal as an invalid-code signal** — the operator is told their MFA code is wrong when the truth is their role is structurally barred. Second instance of the misattribution species this round (first: integrations upload csv-validation-failed).

### Blast radius byte-mapped
- `system_administrator` holds exactly: `integrations.manage`, `launch_gate.approve_technical`, `launch_gate.read`, `users.manage`. Every one is step-up-gated. The role therefore cannot execute **any** of the functions it exists for: user administration, import review/approval, technical launch-gate approval. Inert-by-construction in every environment.
- **Import approval chain impossible-by-construction** (upgrades the round-11 population-lattice finding to structural certainty): reviewer≠uploader, approver≠both, all must hold `integrations.manage` — held ONLY by company_owner + system_administrator. Since sysadmin can never step up, at most ONE integration-managing principal (the owner) can ever act — but the chain requires three. No population arrangement completes it. Not a lane artifact, not a fixture gap — unreachable in any deployment.
- `maintenance_personnel` (equipment.maintenance.write) — same bar; maintenance write paths requiring step-up are dead for their natural role.
- Launch-gate technical domain: fleets that delegate technical approval to sysadmin cannot complete four-domain launch-gate approval.

### Adjudication input (CTO/PE)
Repair options: (1) migration adding both roles to the ceremony enumeration per the 0261 adjudicated intent — minimal, honors fail-closed future-default; (2) if exclusion is deliberate doctrine (sysadmin as non-executing auditor), then the permission grants themselves contradict it and must be revoked — either way the current state is internally inconsistent; (3) the catch-all masking must be repaired regardless: membership refusals must surface distinctly from invalid codes (step-up-not-authorized vs step-up-invalid) or every future operator hits the same misdirection.

## Conversion-escape register additions
- Twelfth instance: `reviewDatatruckImportAction`/`approveDatatruckImportAction` do not catch `PrivilegedStepUpRequiredError` (unlike assignUserRoleAction which converts correctly) — bare 500, no redirect to ceremony surface. Measured live: review POST → 500.
- Misattribution species instance 2: ceremony membership refusal masked as step-up-invalid (above).

## Methodology honesty
- Sysadmin credentials/secrets are census-arranged synthetic principals (disclosed); lifecycle chain itself entirely genuine — every stage through the rendered interface, no byte-plane shortcut.
- The review-500 measurement is confounded (step-up refusal vs evidence-depth refusal indistinguishable post-hoc because the ceremony bar precedes); registered as escape by code-read certainty, not behavioral isolation.
- First sysadmin invitation token lost (probe-capture gap — measured, not hidden); re-invitation with fresh emails used instead. The orphaned invitation row remains pending in the lane DB — harmless, honest residue.

## Program status
Round-11 aggregate: 13 planes censused. Structural defects now 2 (matrix doctrine-contradiction; permission-ceremony discontinuity) — both launch-blocking, both invisible to arranged testing, both caught only by rendered verification. Conversion escapes 12 + misattribution species 2.
