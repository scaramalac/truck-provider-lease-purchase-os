# Phase 13 signature webhook control-plane extraction

Status: synthetic-only database function surface implemented by migration `0227_signature_webhook_control_plane.sql`. This document is design/validation evidence only; it does not authorize production deployment, real provider activation, contractor activation, settlement posting, escrow movement, or binding legal execution.

## Scope boundary

`0227` adds governed database functions and focused registry corrections for signature webhook extraction. It intentionally does **not** edit the integrated `0225` auth migration, application route code, auth core, audit fallback/compatibility code, or AUTH-B enforcement. The currently integrated application service path is not cut over in this slice; controlled-system direct table privileges therefore remain transitional until the separate application CUT lane.

Only the synthetic provider is activated. Other providers fail closed at configuration resolution and ingest even if a caller supplies well-formed input.

## Governed function interfaces

| Function | Anonymous execution | Interface evidence |
|---|---:|---|
| `public.signature_webhook_consume_rate_limit(text, integer)` | yes | Accepts only a lowercase SHA-256 hexadecimal rate key prehashed by the server, applies the existing 60-second fixed-window semantics, and returns only a boolean. Non-SHA-256-shaped input or invalid limits fail closed, so raw IP/header material never enters the database function or table. |
| `public.signature_webhook_resolve_configuration(uuid, text, text)` | yes | Returns configuration metadata only for an exact approved synthetic endpoint in the same organization. Wrong endpoint, pending/disabled/rejected configuration, and non-synthetic providers return no row. It returns the secret **reference**, not secret material. |
| `public.signature_webhook_ingest(uuid, text, text, jsonb, text, text[])` | yes | Accepts organization/provider/endpoint, original headers, exact raw body, and server-derived validation secrets. There is deliberately no caller-supplied `verified` or approval boolean. |

Anonymous execution is required because webhook ingestion is a public pre-authentication request path. Consistent with the auth control-plane threat model, the anonymous database credential remains server-held deployment defense-in-depth, not an internet-exposed credential.

## Independent validation evidence

The ingest function does not trust application validation state. It independently:

1. requires an approved exact-endpoint synthetic configuration before writing any intake evidence;
2. accepts only up to two SHA-256 hexadecimal derived endpoint secrets (active plus previous rotation overlap) as validation material;
3. recomputes HMAC-SHA256 over the exact raw body inside the database using pgcrypto;
4. compares fixed-length normalized signatures with XOR accumulation rather than content-dependent early-exit equality;
5. parses the exact raw body as JSON and enforces required `eventId`, `envelopeId`, `eventType`, and parseable `occurredAt` fields;
6. enforces the existing 15-minute freshness window;
7. accepts active/previous derived secrets when both are supplied by the server-side resolver;
8. preserves the existing 64 KiB body cap, redaction, quarantine, replay/dedupe, envelope status progression, reconciliation-run, and processing-event semantics in one database call/transaction. A per-organization/provider advisory transaction lock serializes the intake decision so concurrent webhooks cannot interleave quarantine-cap counting, dedupe insertion, and postprocess evidence.

The database cannot read process environment variables, so secret resolution remains a server-side controlled input. The function boundary therefore requires derived endpoint-specific validation material, never a master secret and never a verification decision. A future controlled-worker or key-custody redesign can replace that input path without changing the evidence model.

## Table governance classification

Anonymous and contractor runtime remain `no_access` for `signature_webhook_rate_limits`, `signature_provider_configurations`, `signature_webhook_intake`, and `signature_webhook_processing_events`; `0227` narrows the latter from an inherited broad/read posture because no verified request-path consumer exists. Management is read-only for webhook processing evidence. Existing controlled-system rows for intake/rate-limit/provider/envelope/reconciliation tables are explicitly transitional because the application CUT lane is separate and must not break the currently integrated route.

## Focused database evidence

`tests/unit/signature-webhook-control-plane.test.ts` exercises the functions through the anonymous runtime lane and verifies through the controlled system lane:

- valid signature on a matching envelope is accepted and atomically writes processed intake, signature event, terminal envelope status, reconciliation run, and processing event;
- invalid signature, stale timestamp, and malformed JSON are quarantined without any caller verification input;
- replayed provider event identifiers return duplicate evidence without inserting a second intake row;
- the 200-row hourly quarantine cap drops additional evidence atomically;
- 60 fixed-window rate-limit calls are accepted and the 61st is rejected while only the SHA-256 rate key is stored;
- anonymous direct table access to webhook rate-limit, configuration, intake, and processing-event tables is denied;
- configuration resolution returns only approved exact-endpoint synthetic configuration and other providers fail closed.

## Remaining boundaries

1. The application route still uses the integrated pre-CUT service implementation; route extraction is a separate controlled lane.
2. AUTH-B enforcement is not implemented here.
3. Controlled-system direct table privileges remain transitional until CUT integration.
4. Production use and non-synthetic provider activation remain blocked pending external legal, security, provider, and production authorization.
