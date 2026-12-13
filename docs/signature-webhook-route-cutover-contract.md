# Signature webhook route cutover contract

This contract records the implemented application-route cutover onto the integrated `0227` webhook control-plane extraction. Further route changes must preserve this boundary unless a new reviewed migration and conformance lane explicitly amend it.

## Sequencing and activation binding

Required order was AUTH-A → CUT → webhook extraction → AUTH-B enforcement. Scoped audit native fields are integrated as migration `0226`; webhook control-plane extraction is integrated as migration `0227`; Agent4 owns `0228_auth_identity_projections.sql` and `0229_auth_admin_identity_console_projection.sql`; AUTH-B enforcement follows these allocations in `0230` or the next free migration number.

`signature_webhook_system_credential_extraction` is closed for the webhook-extraction scope by the existing machine-readable evidence registered below. That closure is limited to removal of request-path `systemDb` from this webhook route and use of the integrated governed database interfaces. It does not close broader AUTH-B/request-runtime extraction, does not register production activation evidence, does not activate any real provider, and does not satisfy `signature_provider_activation`, which remains a separate open production gate.

## Webhook extraction closure evidence registration

The webhook-scoped extraction closure is registered by existing machine artifacts rather than by a new migration or registry mechanism. Integration commit `c4f1733bd457a965cbe6f41660baf29e9904db69` is the reviewed integration point for the governed route cutover evidence.

The closure evidence set is exactly:

1. the zero-`systemDb` static route ratchet in `tests/unit/signature-webhook-route-cutover-contract.test.ts`, which proves the route uses only the three governed interfaces, hashes the rate key, consumes rate limit before payload bytes, and reads the bounded body before governed ingest;
2. the database conformance evidence in `tests/unit/signature-webhook-control-plane.test.ts`, supplemented by route/service hardening evidence in `tests/unit/signature-webhook-hardening.test.ts`, covering independent HMAC/freshness proof, exact endpoint resolution, dedupe, quarantine/redaction, rate limiting, concurrency, tenant isolation, atomic ingest/reconciliation/processing evidence, watermark progression, and anonymous direct-table denial;
3. the governed CUT completion entries for `signature-webhook-rate-limit-system-lane`, `signature-webhook-configuration-system-lane`, and `signature-webhook-ingest-system-lane` in `lib/cut-call-path-inventory.ts` and `docs/CUT_CALL_PATH_INVENTORY.md`, integrated at commit `c4f1733bd457a965cbe6f41660baf29e9904db69`.

This closure registration is evidence-only and synthetic-only. It does not activate a real signature provider, does not supply or authorize provider credentials, and does not change legal, financial, settlement, escrow, or production launch authorization. `signature_provider_activation` remains an open production gate that requires separate reviewed evidence before any non-synthetic provider activation.

## Exact governed interface

The route must use only these migration-owned governed interfaces for webhook control-plane work:

```sql
public.signature_webhook_consume_rate_limit(p_rate_key_sha256 text, p_limit integer default 60) returns boolean
public.signature_webhook_resolve_configuration(p_organization_id uuid, p_provider text, p_endpoint_identifier text)
public.signature_webhook_ingest(
  p_organization_id uuid,
  p_provider text,
  p_endpoint_identifier text,
  p_headers jsonb,
  p_raw_body text,
  p_validation_secrets text[]
)
```

The exact policy identities are:

```sql
public.signature_webhook_consume_rate_limit(text, integer)
public.signature_webhook_resolve_configuration(uuid, text, text)
public.signature_webhook_ingest(uuid, text, text, jsonb, text, text[])
```

Anonymous execution is allowed because public webhook ingestion is pre-authentication; management, contractor, system, and runtime execution remain denied by policy alignment. Direct evidence tables remain closed.

## Implemented application behavior

The route must:

- call `signature_webhook_consume_rate_limit` through the anonymous request lane before reading webhook payload bytes;
- leave `app.organization_id`, `app.contractor_id`, and user context empty in that anonymous lane; organization and endpoint identity are untrusted function inputs, not request context;
- pass only a lowercase SHA-256 rate-key hex digest derived from the existing logical rate key, never raw IP addresses, forwarded headers, or other client metadata;
- preserve exact fixed-window behavior of 60 accepted attempts and rejection of attempt 61, including concurrent same-key atomicity;
- preserve bounded body reading and reject bodies over `SIGNATURE_WEBHOOK_MAX_BODY_BYTES` before ingest;
- resolve configuration only through `signature_webhook_resolve_configuration` using exact organization, provider, and endpoint identity;
- never trust caller-supplied verification state, caller-selected secrets, endpoint identity, organization id, provider id, or envelope id as proof;
- resolve at most the active and previous validation secrets server-side from approved environment references and pass them only to the governed ingest function;
- rely on `signature_webhook_ingest` to reproduce HMAC proof and the 15-minute freshness rule in the database;
- preserve fail-closed denial for non-synthetic providers while the separate open `signature_provider_activation` production gate remains unsatisfied;
- atomically preserve ingest semantics: intake/event/reconciliation/processing state all commit or none commit;
- preserve quarantine behavior for malformed, stale, invalid-signature, unknown-envelope, nonprogressing, and oversized evidence while redacting secret-bearing headers;
- preserve duplicate semantics and terminal/watermark progression without creating executed legal documents;
- confine retention deletion inside governed ingest to expired nonverified quarantined rows exactly as implemented in `0227`; broader privileged cleanup remains controlled-job behavior;
- keep direct anonymous/contractor access to webhook evidence tables denied even where governed functions are executable;
- fail closed if organization, provider, endpoint, configuration state, signature proof, or scope cannot be proven;
- contain no remaining request-path `systemDb` in the webhook route.

## Required conformance evidence

The cutover lane must preserve tests covering:

1. exact SECURITY DEFINER registration, volatility, owner, search path, and per-actor execute policy for every webhook governed function;
2. 60/61 fixed-window behavior, expired-window reset, independent-key isolation, malformed-key fail-closed denial, and concurrent same-key atomicity;
3. accepted, duplicate, invalid-signature, stale, malformed, unknown-envelope, nonprogressing, oversized, and quarantine-cap outcomes;
4. no raw secret material, authorization header, raw client IP, or unredacted payload in quarantined/evidence rows;
5. tenant isolation for configuration, endpoint, envelope, reconciliation, and rate-limit state;
6. direct table-access denial for anonymous and contractor request actors;
7. route behavior with no remaining request-path `systemDb` in the webhook route;
8. synthetic-only end-to-end webhook ingestion, duplicate replay, and reconciliation evidence;
9. absence of production credentials, real provider activation, financial/legal production effects, and AUTH-B privilege narrowing;
10. webhook-scoped `signature_webhook_system_credential_extraction` closure registration through the existing artifacts named above, while `signature_provider_activation` remains open and unsatisfied before any real signature-provider activation.
