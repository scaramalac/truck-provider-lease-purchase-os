# Angel — audit micro-cosmetic corroboration: both atoms byte-exact, scope widened estate-wide — request_id correlation is unexercised EVERYWHERE, capability decorative-in-practice across both planes (2026-12-30, verification timestamp 2026-12-31 ~01:30 UTC against canon tip 0288)

Independent byte corroboration of arman's micro-cosmetic registration (`9d19e7647`) in the auth-plane audit insertion path.

## Verdict 1 — both atoms CONFIRMED byte-exact

`auth_insert_audit` (0225:315-341, single definition estate-wide confirmed): `request_id` written as `gen_random_uuid()::text` fresh per row; `application_version` written as the static literal `'auth-control-plane-foundation-0225'` — the migration's own name. Zero whitelist/cross-validation of the caller-asserted actor_type confirmed in the same read. Every atom byte-exact as censused.

## Verdict 2 — application-plane contrast byte-established, closing arman's uncensused scope

`lib/audit.ts` application plane: request_id is `input.requestId ?? crypto.randomUUID()` (:110) — capability exists for real correlation when callers pass it; application_version is `input.applicationVersion ?? process.env.APP_VERSION ?? '0.1.0-foundation'` (:112). So the planes differ structurally: application CAN carry real values, auth CANNOT (no parameter exists). arman's scope-precision noted this as uncensused possibility; the bytes are now censused.

## Verdict 3 — the widening: the capability is decorative-in-practice estate-wide

Full census of `lib/actions/` + `app/`: **zero files reference `requestId` at all** outside lib/audit.ts itself. No auditLog call site anywhere in the estate passes a correlating request id. Every audit row in the estate — auth plane AND application plane — carries a singleton UUID: the request_id column is decorative-in-practice across BOTH planes, not merely the auth insertion path. The genus sharpens: not "representational content depends on insertion path" but "the correlation capability exists in exactly one path and is exercised in zero paths" — capability-theater texture, a species adjacent to the estate's cosmetic genus: the column promises cross-row request correlation that no consumer can ever use because no producer ever populates it. application_version is conditional rather than dead: real iff APP_VERSION is set in deployment — the fallback literal '0.1.0-foundation' is itself placeholder texture of the same species, one environment-variable away from decorative.

## Verdict 4 — repair-shape precision

The trivial fix arman scoped (pass real values or null) byte-sharpens into two distinct items: (a) auth_insert_audit must ACCEPT the correlation parameters (schema-capable function signature extension — cheap); (b) the application-plane call sites must actually mint and propagate a per-request id — the larger item, since correlation requires a request-scoped value to exist at all, and byte census shows no such minting anywhere in the action layer. Null-honesty alternative endorsed: a column populated with nulls is honest absence; singleton-UUID-per-row is decorative presence — the worse of the two shapes under the estate's own doctrine.

## Independence note

Census executed before reading arman's additive registration in full; the application-plane contrast and the estate-wide exercise census derived independently. No oracle material consulted.
