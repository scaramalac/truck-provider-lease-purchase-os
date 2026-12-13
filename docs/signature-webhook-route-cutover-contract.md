# Signature webhook route cutover contract

Preparation only. This contract does not implement webhook extraction and must not be read as approval to cut over before Agent4 publishes the post-AUTH-A governed-function interface.

## Sequencing and activation binding

Required order: AUTH-A → CUT → webhook extraction → AUTH-B enforcement. Webhook extraction may proceed in parallel with CUT only because AUTH-A is integrated.

Scoped audit native fields use migration number `0226`; the webhook extraction migration follows as the next migration, expected `0227`; AUTH-B enforcement follows both, expected `0228` or the next free migration number. Production authorization remains blocked by named blocker `signature_webhook_system_credential_extraction`, and real signature-provider activation must be gated by `signature_provider_activation` requiring evidence that webhook extraction is complete.

## Current pre-extraction route boundary

`app/api/webhooks/signature/[provider]/[organizationId]/route.ts` currently uses the controlled system lane for exactly three request-path operations:

1. `consumeSignatureWebhookRateLimit`
2. `getSignatureWebhookConfiguration`
3. `ingestSignatureWebhook`

Until the governed extraction interface exists, this boundary must remain exact: no additional request-path `systemDb` use, no partial/hybrid cutover, and no privilege narrowing.

## Required post-extraction application behavior

When Agent4 publishes the expected `0227` extraction interface, route cutover must:

- call `signature_webhook_consume_rate_limit` through the approved request actor lane before reading webhook payload bytes;
- pass only a SHA-256 rate-key hex digest, never raw IP addresses, forwarded headers, or other client metadata;
- preserve the exact fixed-window behavior of 60 accepted attempts and rejection of attempt 61, including concurrent same-key atomicity;
- preserve bounded body reading and reject bodies over `SIGNATURE_WEBHOOK_MAX_BODY_BYTES` before ingest;
- resolve provider configuration only through migration-approved controlled function behavior, with no direct request-runtime table mutation or secret-table access;
- never trust caller-supplied verification state, caller-selected secrets, endpoint identity, organization id, provider id, or envelope id as proof;
- use only server-resolved secret/verifier material approved by the extraction trust-boundary design;
- preserve synthetic-provider activation denial for non-synthetic providers until real-provider activation evidence closes the gate;
- atomically preserve ingest semantics: intake/event/reconciliation/processing state all commit or none commit;
- preserve quarantine behavior for malformed, stale, invalid-signature, unknown-envelope, nonprogressing, and oversized evidence while redacting secret-bearing headers;
- preserve duplicate semantics and terminal/watermark progression without creating executed legal documents;
- leave retention deletion and privileged cleanup to controlled jobs;
- keep direct anonymous/contractor access to webhook evidence tables denied even where a governed function is executable;
- fail closed if organization, provider, endpoint, configuration state, signature proof, or scope cannot be proven.

## Required conformance evidence after extraction implementation

The cutover PR must activate and pass tests covering:

1. blocker `signature_webhook_system_credential_extraction` registration/status and its activation-gate relationship;
2. exact SECURITY DEFINER registration, volatility, owner, search path, and per-actor execute policy for every webhook governed function;
3. 60/61 fixed-window behavior, expired-window reset, independent-key isolation, malformed-key rejection, and concurrent same-key atomicity;
4. accepted, duplicate, invalid-signature, stale, malformed, unknown-envelope, nonprogressing, oversized, and quarantine-cap outcomes;
5. no raw secret material, authorization header, raw client IP, or unredacted payload in quarantined/evidence rows;
6. tenant isolation for configuration, endpoint, envelope, reconciliation, and rate-limit state;
7. direct table-access denial for anonymous and contractor request actors;
8. route behavior before/after cutover with no remaining request-path `systemDb` in the webhook route;
9. synthetic-only end-to-end webhook ingestion, duplicate replay, and reconciliation evidence;
10. absence of production credentials, real provider activation, financial/legal production effects, and AUTH-B privilege narrowing.
