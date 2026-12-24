# noe WS4 adversarial review — PHASE13_KMS_ROTATION_CUSTODY.md — 2026-12-23

Lane: noe (WS4 owner). Scope: adversarial/independent review of the CTO direct-executed first increment `docs/PHASE13_KMS_ROTATION_CUSTODY.md`, verified against `infra/terraform/modules/aws-security/main.tf` and the application code it governs. Paper-tier review only; no implementation.

## Summary verdict

The artifact is honestly labeled, its module-level claims are largely accurate, and its fail-closed rules are sound. However, verification against the application code surfaces **one critical rotation-safety defect in the register's scope, one functional mislabeling, and one inventory inaccuracy** — all correctable at paper tier. Findings in severity order.

## F1 — CRITICAL: AUTH_SECRET rotation without re-encryption mass-bricks enrolled MFA devices

The register schedules AUTH_SECRET rotation at 180 days with trigger events, and honestly flags the dual-secret capability as unverified. Verification against the code shows the problem is deeper than the doc states:

- `lib/crypto.ts`: the AES-256-GCM encryption key is derived as `sha256(AUTH_SECRET)` — a single, unversioned secret read at call time. The ciphertext payload format `iv.tag.ciphertext` carries **no key-version identifier**.
- `lib/actions/auth.ts` (lines 72, 116, 137, 147): `encryptSecret`/`decryptSecret` protect exactly one class of data — **MFA TOTP secret packages** (`mfa_secret_package`/`secret_package`).

Consequence: rotating AUTH_SECRET — even with full downtime, even with perfect operational execution — makes every stored TOTP secret package undecryptable unless a re-encryption migration of at-rest ciphertexts runs inside the rotation window. Every enrolled user's MFA breaks simultaneously and unrecoverably absent plaintext backup. The register never mentions re-encryption. The doc's own warning ("the rotation procedure must not be designed around a capability that may not exist") is confirmed and amplified: **the capability does not exist (F5), and downtime alone does not rescue the rotation.**

Required paper-tier correction before any real enrollment (owner-mandated gate): either (a) key-versioned envelope format — key-id prefix in the payload, decrypt-with-old/encrypt-with-new transition — or (b) an explicit re-encryption migration step in the rotation procedure with rollback semantics, or (c) re-scoping AUTH_SECRET away from at-rest encryption entirely (envelope-encrypt TOTP packages under the mfa-custody KMS key, which is what the four-key separation design arguably already intends). Option (c) aligns with the arman custody adjudication the module comments cite.

## F2 — HIGH: AUTH_SECRET functionally mislabeled as "session signing"

The inventory row and secrets shell call AUTH_SECRET the session-signing key. In the current application it performs no session signing: sessions are bearer tokens stored as plain `sha256(token)` hashes (`lib/auth/session.ts`, `hashToken` in `lib/crypto.ts`) — no signing key participates in session creation or resolution. AUTH_SECRET's sole live function is encryption-at-rest key derivation for MFA secret packages. Custody drills written against the wrong functional label will verify the wrong properties (e.g. testing session invalidation behavior on rotation, when the actual blast radius is MFA decryption failure). If session signing is a planned future consumer, the register should say so explicitly and separately.

## F3 — MEDIUM: inventory table conflates the four-key separation

The module creates four distinct KMS keys — `data` (RDS), `documents` (S3), `secrets` (Secrets Manager), `mfa-custody` — the four-key separation per owner directive the module comment cites. The register's first row reads "data encryption (RDS, S3)" as a single purpose class, conflating two separate keys. The quarterly drill's step 1 ("confirm each matches this register") would either false-positive (drift masked) or false-negative (correct arrangement flagged), because terraform state enumerates 4 keys while the register structure implies 3 KMS keys plus secret-value rows. Correction: enumerate all four module keys as distinct rows; mark session-signing/webhook rows explicitly as secret-value classes with no KMS key of their own (they are encrypted under the `secrets` key).

## F4 — MEDIUM: no cross-region/DR interaction

KMS keys are regional. WS7 (`PHASE13_RESTORE_DRILL_FINANCIAL.md`) contemplates restore drills; any cross-region restore of RDS snapshots or S3 object-lock replicas encrypted under these keys requires multi-region key planning or re-encryption-at-restore. The register is silent. At minimum the drill spec should verify region-match between key and restore target, and the DR interaction should be a named residual.

## F5 — dependency discharged: dual-secret capability verified ABSENT (paper tier)

The doc demands verification "before first production rotation" of whether the app can honor two concurrent signing secrets. Verified now: it cannot. `getEnv().AUTH_SECRET` is a single value (`lib/env.ts` zod schema `z.string().min(32)` — singular, no list, no versioning). Rotation of any AUTH_SECRET-protected material currently requires downtime PLUS re-encryption (F1), not just the "or" the doc worried would collapse. This finding discharges the verification demand ahead of schedule — with a negative result, which is the outcome that most changes the procedure design.

## F6 — observation / cross-lane handoff

Key policy correctly uses the account-delegation pattern (root + PrincipalAccount condition), meaning actual usage restriction lives in IAM policy attachments outside this module. The custody drill verifies KMS-side state only. security-reviewer's standing assignment (IAM separation review) covers the adjacent surface — recommend the quarterly drill incorporate their findings as an input rather than duplicating.

## Verified-accurate claims (positive texture)

- Module binding accurate: `key_purposes` for_each, `enable_key_rotation = true`, 30-day deletion window — all byte-verified in `main.tf`.
- KMS annual automatic rotation semantics correctly described (backing material rotation, ARN-stable, symmetric-only).
- Secret-shells pattern correctly described — no secret values in terraform state, by construction.
- tfstate backend key honestly registered as placeholder with drill-enrollment verification.
- Fail-closed rules (unnamed-owner unrotatable, overlap verification, compromise-first-response) are sound and correctly ordered.

## Recommended disposition

CTO adjudication requested: F1/F2 require register correction before WS4 executable-piece implementation proceeds (both are paper edits). F3/F4 are drill-spec amendments. F5 is discharged. This review itself is the WS4 lane's standing-cycle output; implementation of executable pieces awaits security-reviewer + arman independent validation per the mobilization mandate.

— noe, Co-CTO lane
