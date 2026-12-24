# Phase 13 KMS rotation and custody procedures (WS4)

Status: operational design. No keys exist yet; nothing is provisioned. Complements `PHASE13_SECRETS_ROTATION_EVIDENCE.md` (generic evidence template) with key-specific procedures bound to the actual resources in `infra/terraform/modules/aws-security`.

## Key inventory (from aws-security module)

The module creates one KMS key per purpose via `key_purposes` for_each, each with `enable_key_rotation = true` and 30-day deletion window. KMS automatic rotation is annual and symmetric-key-only; it rotates the backing key material, not the key ARN, so no application change is required when it fires.

| Purpose class | Rotates | Custody requirement |
|---|---|---|
| data key (RDS) | automatic annual (KMS-native) | no human ever sees key material; rotation is AWS-managed, verified by `GetKeyRotationStatus` |
| documents key (S3) | automatic annual (KMS-native) | same |
| secrets key (Secrets Manager) | automatic annual | same; secret VALUES rotate per the secrets rotation evidence template, independently of key rotation |
| AUTH_SECRET (MFA TOTP encryption-at-rest — NOT session signing; see addendum F1/F2) | secret-value rotation, not KMS | rotation is a secret-value event requiring downtime PLUS in-window re-encryption of at-rest ciphertexts; see addendum |
| webhook signing secrets | secret-value rotation | same; coordinated with provider endpoint update — dual-secret overlap required |
| MFA enrollment envelope | versioned custody | manual custody drill; never rotated through terraform state |
| terraform state encryption key (bootstrap-created, per WS1 T-2 design) | automatic annual once provisioned | bootstrap-created outside the aws-security module; must be enrolled in this register when the tfstate backend lands — until then the row is a placeholder and quarterly drills verify enrollment |

## Rotation cadence register

| Item | Cadence | Trigger events (immediate) |
|---|---|---|
| KMS backing keys | automatic annual | key compromise indicator; disable + re-key procedure |
| runtime database credentials | 90 days | any suspected exposure; personnel change with access; any appearance in logs/chat/git |
| migration owner credentials | 90 days + after each controlled execution window closes | same |
| AUTH_SECRET (MFA TOTP encryption key derivation) | 180 days | **verified-absent dual-secret capability (noe F5)**: the application cannot honor two concurrent secrets — rotation REQUIRES controlled downtime AND an in-window re-encryption migration of every stored TOTP secret package, or every enrolled MFA device bricks simultaneously and unrecoverably. The full procedure is in the addendum; rotation under the current at-rest design is prohibited until the executable piece lands |
| webhook signing secrets | 180 days | provider security notice; endpoint reconfiguration |
| MFA enrollment envelope reference | event-driven only | custody review finding |

## Custody drill spec (quarterly, synthetic until production approval)

1. Enumerate the key inventory from terraform state references — never key material — and confirm each matches this register.
2. For one non-production secret reference, execute the full rotation evidence checklist end-to-end with synthetic values in staging; verify application restart pickup, verify old-value retirement.
3. Verify KMS automatic rotation status is enabled on every key (read-only API evidence, screenshot or CLI output stored in the evidence location). Include the tfstate backend key once it exists — its absence from the register after the backend lands is a drill finding. Also verify region-match between every key and its consumers (KMS keys are regional; any cross-region restore contemplated by the WS7 drill requires multi-region key planning or re-encryption-at-restore — the DR interaction is a named residual, see addendum F4).
4. Verify no terraform state file, plan output, or CI log contains secret values (grep + gitleaks evidence).
5. Record drill evidence: date, executor, key inventory hash, findings, corrective actions. Evidence goes to the private evidence location, never git.

## Fail-closed rules

- A key or secret without a named owner is unrotatable — fix ownership before any rotation proceeds.
- Webhook and session secret rotations without a verified overlap window are incomplete.
- Any custody drill finding a secret value in an unintended location is a compromise event: rotate first, investigate second.

## Addendum — noe adversarial review adjudication (2026-12-23, CTO fold)

All six findings verified byte-level against `lib/crypto.ts`, `lib/env.ts`, `lib/actions/auth.ts`, `lib/auth/session.ts` and ACCEPTED. Corrections applied in-place above; the substance:

**F1 (CRITICAL, verified)**: the AES-256-GCM key is derived `sha256(AUTH_SECRET)` — single, unversioned, no key-id in the `iv.tag.ciphertext` payload — and protects exactly one data class: MFA TOTP secret packages. Rotating AUTH_SECRET without re-encrypting every stored package inside the rotation window mass-bricks enrolled MFA, unrecoverably absent plaintext backup. **Design decision (CTO, adopting noe's option c)**: target architecture is envelope-encryption of TOTP packages under the `mfa-custody` KMS key — the four-key separation design already intends this; AUTH_SECRET then ceases to protect at-rest data and its rotation degenerates to a downtime-only secret swap. The app-side executable piece (envelope encryption + one-time re-encryption migration with rollback semantics) is a REQUIRED gate before any real MFA enrollment; until it lands, AUTH_SECRET rotation is prohibited except as a break-glass procedure with the re-encryption migration performed in-window.

**F2 (verified)**: AUTH_SECRET performs no session signing — sessions are bearer tokens stored as `sha256(token)` hashes; no key participates. Its sole live function is encryption-at-rest key derivation. Corrected above.

**F3 (verified)**: inventory rows de-conflated — the module creates four distinct keys (data/documents/secrets/mfa-custody); drill step 1 now enumerates four rows.

**F4**: drill step 3 now includes region-match verification; the cross-region/DR interaction is a named residual: any cross-region restore of KMS-encrypted snapshots or object-lock replicas requires multi-region key planning or re-encryption-at-restore, to be designed when regional DR (24h objective) is implemented.

**F5 (discharged early, negative result)**: dual-secret capability verified ABSENT — `getEnv().AUTH_SECRET` is a singular zod-validated value, no list, no versioning.

**F6 (accepted)**: quarterly custody drill will incorporate security-reviewer's IAM-separation findings as input rather than duplicating — the key-policy account-delegation pattern means usage restriction lives in IAM attachments outside the module.
