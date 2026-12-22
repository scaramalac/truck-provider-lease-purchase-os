# Phase 13 — MFA key custody design (PAPER DRAFT — requires arman security adjudication)
Date: 2026-12-22 — CTO seat. Status: paper-only; requires arman security adjudication before any decision; zero implementation authorized.

## The production blocker (carried since 0225)
TOTP secrets at rest. Current state (certified non-production): TOTP secrets are stored for the synthetic environment. Production activation requires that a database dump alone never suffices to clone a user's second factor. This is the named 0225 production blocker core.

## Design options (for adjudication, not decision)

### Option A: envelope encryption with versioned key ids (recommended in secrets paper)
- TOTP secrets encrypted at rest with a data encryption key (DEK); DEK wrapped by a key encryption key (KEK) held outside the database (KMS or equivalent custody-separated store)
- Key ids versioned from day one enabling rotation without re-enrollment
- Database dump yields ciphertext only — useless without KEK custody
- Cost: external KMS dependency, operational complexity in DR (covered in DR-3 drill)
- Rotation: KEK rotation re-wraps DEK without touching user enrollments; DEK rotation re-encrypts lazily or in batch

### Option B: application-layer encryption with environment-held key
- Simpler: single encryption key in environment/secrets manager, not in database
- Weaker: key custody concentrates in one secrets system; rotation still possible but coarser
- Cost: less operational complexity; still blocks dump-only attacks if environment is custody-separated

### Option C: hardware/external custody (HSM or cloud KMS direct)
- Strongest custody; highest operational complexity and cost; likely disproportionate for pilot scale

## Non-rotatable without re-enrollment problem
The specific binding constraint from the secrets paper: without envelope encryption from day one, rotating the TOTP protection key requires re-enrolling every user — operationally unacceptable in production and an extinction-class migration risk if deferred. Decision must be made BEFORE first real enrollment, making it a pilot-blocking item.

## Questions for arman adjudication
1. Is envelope encryption with versioned key ids the correct minimum bar for production, or is option B sufficient for pilot scale with a documented upgrade path?
2. What key-custody separation satisfies the threat model (database dump + environment compromise as separate vs combined breach classes)?
3. What rotation cadence and what drill evidence (DR-3) suffices?
4. Are there additional MFA-adjacent secrets (recovery codes, session keys) requiring the same treatment class?

## What this paper does NOT do
- Does not implement encryption, select vendors, or authorize KMS provisioning
- Does not weaken the certification doctrine: until adjudicated and implemented, production MFA activation remains blocked
