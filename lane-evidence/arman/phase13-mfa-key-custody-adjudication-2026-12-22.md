# Arman security adjudication — phase-13 MFA key custody design (2026-12-22)
**Question source:** lane-evidence/cto/phase13-mfa-key-custody-design-draft-2026-12-22.md
**Status:** adjudication of paper design; zero implementation reviewed (none exists — correctly)

## Q1 — Is envelope encryption (A) the correct minimum bar, or B sufficient for pilot?

**A is correct, but the honest reasoning is narrower than the paper implies — and the decisive non-negotiable is neither A nor B but the ciphertext format.**

Threat-model decomposition, because the breach classes decide:

- **Database dump alone:** A and B *equivalent* — key material outside the database in both. Pass.
- **Environment compromise alone (no dump):** A and B *equivalent* — key material without ciphertext is useless in both. Pass.
- **Combined breach (dump + environment):** this is where the paper's framing overstates. In B the collapse is total and immediate. In A, if the KMS credentials live in the same environment, the attacker unwraps DEKs just as the app does — the collapse is nearly as total. A's *real* marginal strength is not cryptographic but **custodial**: KEK bytes never exist in the environment (no key file to exfiltrate), KMS key-use is individually logged and revocable, and post-detection response is measured in a revoke operation rather than a secret-rotation migration. Those are real operational-security properties — but they are auditability and response-time properties, not breach-prevention properties, and the design record should say so honestly rather than pricing A as cryptographically stronger.

**The actual non-negotiable, whichever option:** ciphertext must be **self-describing with versioned key ids from day one** — `keyId || nonce || ciphertext` at the column level, never an implicit single-key format. The extinction risk named in the paper is not caused by choosing B over A; it is caused by an unversioned format that makes rotation-in-progress indistinguishable. B-with-versioning permits batch re-encryption migration to A later without re-enrollment; unversioned-A is still extinction-class. If pilot economics force B, B-plus-versioned-format with a rehearsed (not documented) upgrade path is acceptable. A is recommended.

## Q2 — Key-custody separation satisfying the threat model

Treat database-dump and environment-compromise as **independent single-breach classes**: the design bar is that no single class alone suffices to clone a second factor. Both options meet this bar. The combined class is not preventable at pilot scale by custody arrangement alone; it is mitigated by detection and response — therefore if A is chosen, the measurable control is KMS key-use logging actually enabled and wired to alerting, and the design should carry that as a binding condition, not an assumption. A KMS dependency without key-use audit is custody theater: the envelope shape without the custodial properties that justify it.

## Q3 — Rotation cadence and drill evidence

- KEK rotation: annually or on any suspicion event, whichever first — cheap because re-wrap never touches user rows.
- DEK rotation: semi-annually, lazy re-encrypt acceptable given versioned format.
- DR-3 drill evidence must include the **non-vacuity shape** this fleet has standardized: (a) positive — ciphertext written pre-rotation decrypts post-rotation under the old version id, new writes carry the new version id, both verified byte-level; (b) **negative control — decryption with a wrong-version or revoked key must be demonstrated to fail**. A rotation drill without the negative control proves nothing about enforcement; that is the CF-probe vacuity lesson applied to key custody.

## Q4 — Additional MFA-adjacent secrets — YES, and the paper missed a treatment-class distinction

Not all MFA-adjacent secrets share the same treatment class, and conflating them is a design defect in embryo:

- **TOTP seeds: reversible encryption required** (needed in plaintext at validation time) — envelope encryption as above. Correct class in the paper.
- **Recovery codes: must be one-way hashed, NOT encrypted.** They are verification-only secrets — the server never needs the plaintext back, only a comparison. Encrypting them is strictly worse than hashing: it makes them reversible to anyone who defeats key custody, for zero functional benefit. This is the same class error as encrypting passwords. The design must enumerate recovery codes explicitly and assign hash-at-rest.
- **Session tokens/keys: hash or random-reference at rest** per existing session doctrine; not part of this envelope design but must not drift into it.
- **Enrollment-time plaintext handling:** encryption before persistence, plaintext never in logs/telemetry/error envelopes — the binding constraint is at the write path, and the implementation review (when it comes) should treat any plaintext-seed log line as a critical finding.

## Binding conditions summary (if implementation proceeds)
1. Self-describing versioned ciphertext format from day one — invariant across whichever option.
2. If A: KMS key-use audit logging enabled and alerted — a binding condition, not assumption.
3. If B chosen for pilot economics: versioned format mandatory, upgrade path rehearsed not documented.
4. Recovery codes hashed, never encrypted — enumerated explicitly in the implementation design.
5. DR-3 drill carries positive + negative-control decryption evidence, byte-verified.
6. Production MFA activation remains blocked until implementation passes adversarial review — this adjudication is of paper only and certifies nothing about implementation, which does not yet exist.

**Zero objection to the design proceeding to implementation planning under these conditions.**
