# Phase 13 KMS rotation and custody procedures (WS4)

Status: operational design. No keys exist yet; nothing is provisioned. Complements `PHASE13_SECRETS_ROTATION_EVIDENCE.md` (generic evidence template) with key-specific procedures bound to the actual resources in `infra/terraform/modules/aws-security`.

## Key inventory (from aws-security module)

The module creates one KMS key per purpose via `key_purposes` for_each, each with `enable_key_rotation = true` and 30-day deletion window. KMS automatic rotation is annual and symmetric-key-only; it rotates the backing key material, not the key ARN, so no application change is required when it fires.

| Purpose class | Rotates | Custody requirement |
|---|---|---|
| data encryption (RDS, S3) | automatic annual (KMS-native) | no human ever sees key material; rotation is AWS-managed, verified by `GetKeyRotationStatus` |
| secrets encryption (Secrets Manager) | automatic annual | same; secret VALUES rotate per the secrets rotation evidence template, independently of key rotation |
| session signing keys | secret-value rotation, not KMS | owner directive: independent per environment; rotation is a secret-value event, not a KMS event |
| webhook signing secrets | secret-value rotation | same; coordinated with provider endpoint update — dual-secret overlap required |
| MFA enrollment envelope | versioned custody | manual custody drill; never rotated through terraform state |

## Rotation cadence register

| Item | Cadence | Trigger events (immediate) |
|---|---|---|
| KMS backing keys | automatic annual | key compromise indicator; disable + re-key procedure |
| runtime database credentials | 90 days | any suspected exposure; personnel change with access; any appearance in logs/chat/git |
| migration owner credentials | 90 days + after each controlled execution window closes | same |
| AUTH_SECRET (session signing) | 180 days | same; requires dual-secret overlap or controlled downtime window |
| webhook signing secrets | 180 days | provider security notice; endpoint reconfiguration |
| MFA enrollment envelope reference | event-driven only | custody review finding |

## Custody drill spec (quarterly, synthetic until production approval)

1. Enumerate the key inventory from terraform state references — never key material — and confirm each matches this register.
2. For one non-production secret reference, execute the full rotation evidence checklist end-to-end with synthetic values in staging; verify application restart pickup, verify old-value retirement.
3. Verify KMS automatic rotation status is enabled on every key (read-only API evidence, screenshot or CLI output stored in the evidence location).
4. Verify no terraform state file, plan output, or CI log contains secret values (grep + gitleaks evidence).
5. Record drill evidence: date, executor, key inventory hash, findings, corrective actions. Evidence goes to the private evidence location, never git.

## Fail-closed rules

- A key or secret without a named owner is unrotatable — fix ownership before any rotation proceeds.
- Webhook and session secret rotations without a verified overlap window are incomplete.
- Any custody drill finding a secret value in an unintended location is a compromise event: rotate first, investigate second.
