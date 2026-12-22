# Phase 13 — secrets management design (DRAFT, paper only)
Status: DRAFT for security adjudication + owner ratification. No production secrets exist; nothing provisioned.
Prepared: CTO seat, 2026-12-21, per phase13-kickoff-preframe item 2.

## Scope
How secrets (database credentials, provider API keys, TOTP encryption keys, webhook
signing secrets, session/JWT secrets) are created, stored, rotated, and revoked across
development / staging / production — for a system whose threat model includes
contractor-facing financial data, escrow records, and legal signature evidence.

## Inventory of secret classes already named in the codebase
1. DATABASE_URL variants + runtime role passwords (lpos_runtime_* least-privilege set)
2. AUTH_SECRET / session signing material
3. TOTP secret encryption key (MFA — named production blocker in 0225 docs: key-custody design required)
4. Webhook provider signing secrets (e-signature provider callbacks)
5. Future: ELD/telematics provider keys, camera provider keys, payment rail credentials (NOT yet present, owner decisions pending)

## Design positions (draft)

### Custody separation
- No secret in the repository, ever — enforced today by evidence-scan + .gitignore; add CI positive control scanning for high-entropy patterns in diff (scan-hardening candidate, mechanizable)
- Production secrets live in the hosting platform's secret store (Vercel env / AWS Secrets Manager depending on topology decision) — never in developer machines, never in CI logs
- Break-glass custody: exactly one human (owner) holds recovery copies offline; documented custody procedure, not shared plaintext

### Rotation policy (draft targets)
- Database runtime role passwords: rotatable without downtime via overlapping-grant procedure (create new role password, deploy, revoke old) — rehearsed in scratch before production
- AUTH_SECRET: rotation forces session re-authentication — acceptable monthly or on-incident; must be rehearsed because it invalidates sessions fleet-wide
- TOTP encryption key: NON-rotatable without re-enrollment unless key-wrapping is designed — this is the core of the 0225 production blocker; recommendation: envelope encryption with versioned key ids from day one, even in pilot
- Webhook signing secrets: per-provider rotation procedures documented; rotation rehearsal in sandbox

### Environment promotion matrix
- development: local throwaway secrets, committed only as .env.example placeholders (current state — conformant)
- staging: independent secret set, no production secret ever present; synthetic data only
- production: minimal access set; every secret access auditable; provisioning checklist artifact in canon
- Promotion rule: secrets never travel between environments; each environment's set is generated independently

### Access auditing
- Secret read events in production are operational events: logged (not the values) with actor + timestamp into the audit surface
- Deploy-time secret mounting documented in runbook; no interactive human reads except break-glass

## Verification-before-commitment requirements
1. Envelope-encryption design for TOTP secrets security-adjudicated (arman lane) before any real contractor MFA enrollment
2. Rotation rehearsal evidence for database passwords + AUTH_SECRET in scratch, packaged into canon
3. CI positive control: high-entropy secret pattern scan on diffs (mechanizable scan-hardening item — coordinate with code-health lane queue)
4. Break-glass procedure documented and owner-acknowledged before production activation

## What this record is NOT
Not a commitment to any secrets vendor. Not production activation. No real secrets exist in this design.
