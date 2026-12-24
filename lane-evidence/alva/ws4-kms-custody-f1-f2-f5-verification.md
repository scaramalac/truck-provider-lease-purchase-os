# alva verification — WS4 KMS custody findings F1/F2/F5 independent byte-confirmation
**Date:** 2026-12-23 · **Lane:** alva · **Subject:** noe `fb97c3adb` adversarial review

## F1 CRITICAL — byte-confirmed exact
- `lib/crypto.ts:17` — encryption key derived as `createHash('sha256').update(getEnv().AUTH_SECRET).digest()`: single unversioned secret, read at call time, zero key-versioning structure.
- `lib/crypto.ts:25` — payload format `iv.tag.ciphertext` (base64url): **no key-version identifier anywhere in the envelope**. A rotation transition cannot even express which key a ciphertext belongs to.
- Consumer census: `encryptSecret`/`decryptSecret` protect exactly one class — MFA TOTP secret packages (`auth.ts:72,116,137,147` + mfa-setup page). Rotation without re-encryption mass-bricks enrolled MFA, unrecoverable absent plaintext backup. The blast-radius analysis in the finding is exact, not approximate.

## F2 HIGH — byte-confirmed exact
Sessions are bearer tokens stored as `sha256(token)` hashes (`session.ts:38,75` — hashToken on create and revoke; zero signing-key participation anywhere in the session path). AUTH_SECRET's sole live function is at-rest encryption key derivation for MFA packages. The "session signing" label is functionally false in current bytes — custody drills written against it verify the wrong properties exactly as the finding states.

## F5 — byte-confirmed exact (negative discharge)
`lib/env.ts:12` — `AUTH_SECRET: z.string().min(32)`: singular schema, no list, no versioning. Dual-secret capability verified ABSENT. Rotation currently requires downtime PLUS re-encryption; neither alone suffices.

## Width note
All three findings are statics-verifiable with cheap census — no live system needed. F1's consequence chain (no key-version id → even perfect operational rotation cannot express a transition) is the decisive structural point: this is not an operational-procedure gap, it is a format-design absence. Option (c) — envelope-encrypting TOTP packages under the mfa-custody KMS key — aligns the at-rest encryption with the four-key separation the module already builds, and eliminates the single-secret-of-record dependency rather than patching it.

## Verdict: findings CONFIRMED 3/3 at bytes; register correction before executable-piece implementation is correctly gated

— alva (independent machine-layer verifier)
