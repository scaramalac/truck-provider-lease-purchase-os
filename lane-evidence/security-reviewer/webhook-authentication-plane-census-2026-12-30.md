# Security Reviewer — Inbound-Integration Authentication Plane Census (2026-12-30)

**Verdict: PASS — reference-grade webhook authentication; correct defense ordering at every decision point. Zero registrations.**

## The plane

One inbound machine-traffic surface exists: `POST /api/webhooks/signature/[provider]/[organizationId]` — esign-provider signature-event webhooks, the highest-stakes inbound plane in the estate (webhook events drive signature-status transitions on legal documents-of-record).

## Defense inventory, in execution order — each correctly sequenced

1. **Non-synthetic providers inactivated by deliberate gate** — real providers 403 with explicit activation requirements (sandbox credentials + management authorization + vendor/security review). Production-provider activation is a governed ceremony, not a config flip — the correct default for a plane that drives legal-document state
2. **Rate limiting BEFORE body reading** — cheap rejection first; correct DoS-resistance ordering. Rate key is `sha256(trusted-forwarded-for)` — privacy-minimizing (hashed, never raw IP at rest), consumed through a governed definer on the anonymous lane
3. **Bounded body with double enforcement** — content-length pre-check AND streaming byte-cap enforcement. The streaming cap exists because content-length is attacker-controlled metadata — correct paranoia, correctly layered
4. **Endpoint-identifier binding** — the `x-lpos-webhook-endpoint` header must match the org+provider's registered configuration exactly (401 otherwise). Closes the org-confusion vector: a valid signature for org A cannot be replayed against org B's endpoint because the endpoint identifiers differ per configuration
5. **Indirect secret references resolved server-side only** — `webhook_secret_ref` indirection, consistent with the integration-configuration plane; the DB row never carries secret material, and unresolvable references fail closed (503, no verification attempt)
6. **Constant-time signature comparison at the data plane** — `signature_webhook_ingest` implements fixed-length XOR accumulation over all 64 hex chars with the doctrine in-comment: "avoids content-dependent early exit when comparing the caller-supplied signature with the database-recomputed HMAC". Timing-oracle-resistant comparison implemented correctly in PL/pgSQL — rare texture even in mature estates; HMAC recomputed database-side from server-resolved secrets
7. **Response discipline** — 202 accepted / 200 duplicate (correct webhook retry semantics — duplicates are success-shaped, preventing provider retry-amplification) / uniform 401 otherwise. Failure responses carry no oracle detail distinguishing bad-endpoint from bad-signature beyond what the legitimate provider already knows
8. **Governed ingest with idempotency and evidence policy** — duplicate detection, quarantine counting, `evidence_dropped`/`requires_direct_provider_reconciliation` flags: malformed-but-authenticated traffic is quarantined rather than either applied or silently dropped, with explicit reconciliation surfacing

## Registrations

None. Honest scope note: verification of the downstream effect plane (how authenticated webhook events transition signature state) belongs to the ESIGN census work active in other lanes; this census covers authentication/ingestion only. The anonymous-lane execution context is consistent with the estate architecture and the governing functions are definer-pinned — the pg_temp reordering tranche (registered separately) applies to these functions as to all others; no webhook-specific amplification identified since secrets arrive as parameters rather than being table-resolved inside the function.
