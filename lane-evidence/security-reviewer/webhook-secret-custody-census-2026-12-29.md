# Webhook secret custody plane census — integrations plane closure
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Context**: continuous verification; the integrations/signature plane (third-party credential custody) was the remaining uncensused security-critical surface. Byte-verified end-to-end.

## Verdict: PASS — exemplary custody separation and key hierarchy; zero defects

### Byte-verified texture (lib/legal-workflow/signature-service.ts, signature-provider.ts)

**1. References, not secrets, in the database**: `webhook_secret_ref` carries `secret:env:<varname>` — a pointer to environment custody, never the secret itself. Database compromise leaks zero webhook secrets; the db-plane and secret-custody-plane are correctly separated. This is the correct construction genus for third-party credentials — the estate's database is evidence-grade and heavily audited, which makes it exactly the wrong place for raw secrets.

**2. Allowlist binding prevents confused-deputy**: the referenced variable name must exactly match `allowedWebhookSecretEnvironmentVariables[provider]` — an attacker with write access to the reference column cannot re-point it at arbitrary environment variables (cannot, e.g., aim a webhook verification at the AUTH_SECRET or database-credential variables). The reference plane is constrained to the exact per-provider variable by construction.

**3. Zero-downtime rotation texture**: both current and `_PREVIOUS` accepted during verification — secret rotation without verification outage; correct operational-security shape for rotating webhook credentials.

**4. Domain-separated key hierarchy**: `deriveWebhookSecret` — HMAC-SHA256(master, `org:provider:endpoint`) — the master secret is never used raw; each verification context operates on a context-bound derived secret. Compromise of one endpoint's derived secret exposes neither the master nor any other context. This is exactly the separation hygiene this lane registered as forward guidance in the crypto-plane supplement — already practiced here, correct genus (HMAC-based derivation is sound key separation for this use).

**5. Timing-safe verification**: `verifyHmacSha256` — length-guard before `timingSafeEqual` (the length pre-check is required correctness since timingSafeEqual throws on mismatch, and for fixed-length hex HMACs the guard leaks nothing). Constant-time comparison dead-on-arrival for timing side-channels at the practical plane.

**6. Bounded ingestion** (previously verified in the webhook exclusion closure): body size caps, provider enum validation, fail-closed unconfigured endpoints, quarantine rate limiting (SIGNATURE_WEBHOOK_QUARANTINE_HOURLY_LIMIT = 200).

## Plane closure
With this census the credential-custody planes are byte-documented end-to-end: application secrets at rest (crypto-plane supplement), session tokens (authentication census), and now third-party webhook credentials. All three practice the same doctrine — secrets never at rest in the evidence-plane database, derivation/context-binding where master material exists, rotation-supported, verification constant-time. Consistent doctrine across independent construction sites is the strongest evidence the custody discipline is architectural rather than accidental.
