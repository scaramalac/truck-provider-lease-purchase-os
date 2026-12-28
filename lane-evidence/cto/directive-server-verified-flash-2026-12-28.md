# CTO Directive — server-verified flash mechanism (F1 terminal shape)

Date: 2026-12-28. Implements the ratified F1 adjudication: refusals migrate to server-verified flash, complementing the event-identity echo (affirmations). Binding acceptance: ariel FL-1..8 atoms.

## Design (canonical shape)

1. **Storage**: new table `enforcement_flashes` — id uuid pk default gen_random_uuid(), organization_id uuid not null, actor_user_id uuid not null, actor_type text not null, surface text not null (redirect target plane), control_message text not null (byte-exact enforcement message), error_class text not null, created_at timestamptz default now(), expires_at timestamptz not null default now() + interval '5 minutes'. No update paths. RLS org-scoped following established patterns. Migration-only addition.

2. **Producer**: `redirectOnEnforcementError(error, surface)` in lib/actions/enforcement-errors.ts becomes: classify SQLSTATE P0001 enforcement errors as today; on classification, INSERT a flash row (org + actor + surface + byte-exact message) in a fresh small transaction AFTER the failed transaction has rolled back (never inside it — the rollback must not consume the evidence); then `redirect(\`<surface>?flash=\${encodeURIComponent(flashId)}\`)`. Non-enforcement errors rethrow unchanged. Failure of the flash insert itself degrades to keyed generic (`?error=operation-refused`) — never 500.

3. **Consumer**: pages read `flash` param; verify with ALL of: uuid-shape guard BEFORE query (malformed → silent none), parameterized org-scoped + actor-scoped lookup (viewing principal must match the flash's actor — a crafted link rendered by a different user renders NOTHING, closing the oracle), expiry check server-side (`expires_at > now()`). Verified → render control_message byte-exact in the refusal banner. Bogus/missing/expired/foreign-actor → render nothing, indistinguishable.

4. **Replay semantics**: replay within the 5-minute TTL by the same actor renders identically (refresh-safe). Cross-actor replay renders nothing. TTL expiry renders nothing. This satisfies FL vacuity without consume-on-read fragility.

5. **Keyed literals stay**: `?error=duplicate-freight` and siblings are keyed-map honest copy and do NOT migrate. Flash replaces only RAW enforcement-message interpolation (the laundering-risk plane) and genuinely-ephemeral instances like `?approval=duplicate` on the compliance plane (no durable object anchor — compliance recommendation adopted: drop-then-flash).

## Sequencing

- Wave 1: migration + helper conversion + settlements plane consumer (the demonstrated P0001 instance, reverseSettlement included — closing the F2 byte-reproducer in the same pass).
- Wave 2: compliance duplicate-literal migration, ancillary plane boundary conversion (the 5 conversion-escapes), financing-election election_error (contractor-facing, worst-placed).
- Wave 3: remaining planes per consumer census.

## Non-goals

- Flash rows are NOT audit events (audit chain already records the refusal itself); they are ephemeral UX transport. cleanup: expired rows may be purged by any housekeeping cadence; no correctness dependency.
- No client-side storage, no cookies, no signed-payload carry (HMAC-payload alternative rejected: payload-in-URL is inspectable-mutable texture even when tamper-evident; server-side reference is strictly stronger and simpler).

## AMENDMENT 1 (2026-12-28, security-reviewer pre-construction gap — BINDING)

Org-scoped RLS alone is insufficient: any org principal could mint a flash naming any actor with arbitrary content, and the opaque uuid hides the payload — worse than param-echo. Four binding amendments:

A1. **Actor-binding on insert**: actor_user_id is NEVER caller-supplied. The insert derives the actor from the server session context inside the enforcement-error helper (the principal experiencing the refusal). No code path accepts an actor parameter.
A2. **Write-path exclusivity**: the enforcement_flashes table is written ONLY by the enforcement-errors helper. Grants: insert limited to the runtime roles the helper executes under; no other application surface may insert. Document the exclusivity in the migration.
A3. **Length cap**: control_message is capped at 2000 characters at insert (truncate with explicit marker if longer). Prevents the flash store becoming a bulk-injection vector.
A4. **Surface-match on consume**: the consumer verifies the flash's stored surface matches the consuming plane's own canonical surface identifier (e.g. '/settlements'); mismatch renders nothing. Prevents cross-plane transplant of minted messages.

Additionally (compliance): the P0001 no-interpolation migration-authoring rule is now permanently load-bearing — flash-transported content renders with system authority; the census must become a mechanical scan gate, not a point measurement.
