# Crypto plane supplement — secret-at-rest encryption (auth census completion)
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Context**: the authentication-plane census referenced `decryptSecret` without verifying the encryption construction. Completing the arc.

## Verdict: PASS — correct construction at every layer; one marginal hardening note

### Byte-verified texture (lib/crypto.ts, lib/env.ts)

1. **Algorithm correct**: AES-256-GCM — authenticated encryption; `decryptSecret` sets the auth tag before decryption, so ciphertext tampering fails loud at the GCM verification rather than decrypting garbage. Correct genus choice for secrets-at-rest (TOTP secret packages)
2. **IV discipline correct**: fresh random 12-byte IV per encryption (crypto.randomBytes(12)) — nonce-reuse structural impossibility under correct usage; iv.tag.ciphertext composition standard
3. **Key derivation acceptable**: sha256(AUTH_SECRET) — for a machine-generated high-entropy secret this is sound key derivation (KDF stretching is a password concern, not a machine-secret concern); no key-reuse texture in-tree — AUTH_SECRET's sole consumer is this derivation (sessions are server-side random+hash, no signing involvement)
4. **Entropy floor enforced at boot**: zod `AUTH_SECRET: z.string().min(32)` (env.ts:12) — deployment cannot boot with a trivial secret; fail-closed at startup rather than weak-at-runtime. Correct enforcement altitude
5. **Payload format validation**: decrypt refuses malformed payloads before any crypto operation — correct error ordering

### Marginal hardening note (not a defect)
SHA-256-of-secret as direct key derivation is acceptable but not ideal hygiene: HKDF with a domain-separation info string would give cryptographic separation if AUTH_SECRET is ever repurposed in-tree later, at trivial cost. Registered as forward guidance for any future second consumer — at which point separation becomes mandatory rather than marginal. No action required today.

## Arc closure
With this supplement the authentication plane is census-complete at every layer: session lifecycle (verified), cookie posture (verified), MFA machinery + OTP monotonic consumption (verified 0286), demo-bypass fail-closed isolation (verified exemplary), and now secret-at-rest encryption. The plane underlying all authorization verdicts is byte-documented end-to-end.
