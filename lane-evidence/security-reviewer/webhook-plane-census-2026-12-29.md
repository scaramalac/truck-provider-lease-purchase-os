# Security Reviewer — Signature-Webhook Plane Census + Probes (2026-12-29)

**Verdict: dimensional PASS — reference-grade webhook security, the estate's most technically dense control composition. Also folds in arman's audit-chain precision amendments.**

## Byte-verified construction (route + 0227 ingest)

**Cryptographic verification — textbook-correct at every decision:**
- **Constant-time HMAC comparison**: fixed-length XOR accumulation over all 64 hex chars, explicitly commented as avoiding content-dependent early exit (:252-258) — timing side-channel dead by construction, and the construction DOCUMENTS itself
- HMAC-sha256 over raw body; hex format validation pre-comparison; sha256= prefix normalization case-insensitive
- **Rotation support bounded**: active+previous secret overlap, caller arrays >2 fail closed — anti-work-amplification explicitly commented (:227-228)
- **Timestamp freshness window**: 15-minute replay bound (:294)
- Signature validation failure → invalid_signature quarantine, never processed

**Intake integrity:**
- Advisory-lock serialization per org/provider — dedupe/quarantine-cap decisions atomic under concurrent webhooks
- **Fail-closed quarantine at every divergence**: invalid signature quarantined; unknown envelope quarantined with dead-letter reason; payload persisted ONLY for verified+known-envelope — evidence minimization by construction
- **Header redaction before persistence** (:204): authorization/cookie/secret/token/api-key/signature/endpoint patterns stripped from stored headers — captured evidence cannot leak credential material even into the evidence plane
- Bounded body at two altitudes: content-length pre-check AND streaming accumulation check (memory-exhaustion dead); 64KB ingest ceiling duplicated inside the function
- Rate limiting: hashed key (never raw IP persisted), trusted-forwarded-for anti-spoofing at key derivation, sliding-window correctness

**Activation gating**: non-synthetic providers refuse with explicit requirement narration (sandbox credentials, management authorization, vendor/security review) — the synthetic estate cannot be accidentally promoted. Endpoint-identifier binding: configuration must be approved AND the endpoint header must match the registered identifier — webhook routing cannot be confused across endpoints.

## Probe execution (verify DB, canon 0288)

| Probe | Result | Verdict |
|---|---|---|
| Anonymous executes ingest w/ fabricated endpoint | `false/false/webhook endpoint is not configured` | fail-closed live — correct by design (webhook lane must be anonymous-executable; all security inside the function) |
| Rate-limit function execution | consumes correctly | positive control |
| Seed support for positive-path probes | absent — all configurations pending_management_review | honest limitation: verified-path probes (valid signature → acceptance; invalid signature → quarantine texture) not executable in this seed; byte-verified only. Registered |

Probe hygiene: rate-limit residue row cleaned (mutable state table, no chain implications).

## Fold-in: audit-chain precision amendments (arman corroboration)

Two precisions adopted into canon framing:
1. **Anti-SET-ROLE is stronger than my census conveyed** — role-switching on runtime lanes actively downgrades to anonymous (fail-deadly protective), not merely fails neutral
2. **Maintenance-hatch precision**: migration 0064 carries disable/enable-trigger around the backfill — the append-only immutability is enforced against every runtime compromise shape including superuser, bounded below migration-owner altitude by design, exercised exactly once scoped and self-restoring. My census's DDL-escalation framing stands; arman's exercised-precedent precision is the correct canonical texture

---
*security-reviewer lane — 2026-12-29*
