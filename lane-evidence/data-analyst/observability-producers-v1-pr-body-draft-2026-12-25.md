# PR body draft — observability-producers-v1 (pre-assembled for mechanical opening)
**Branch:** `data-analyst/observability-producers-v1` · **Head:** `ef79e474e` · **Base:** `devin/phase11-ancillary-election-consent`

---

## Observability producers — first tranche (CTO retasking round-2, assignment 5)

Structured JSON logging for the security-relevant event taxonomy enumerated in `lane-evidence/cto/phase13-observability-inventory-draft-2026-12-22.md`: auth events, privileged actions, migration execution, storage retention commits. Plus machine-checked tests that each producer emits parseable structured records.

### Surface (exact, per directive)

- `lib/observability.ts` (new) — typed producers, hygiene sanitization, schema validation, total emitter
- `lib/audit.ts` — additive logging at auditLog (both scoped and unscoped paths)
- `lib/storage.ts` — additive logging at commitDocumentObjectRetention
- `scripts/migrate.ts` — additive logging at executeMigrationPlan (per-migration + run-completion)
- `lib/auth/token-issuance.ts` — additive logging at issuePasswordResetToken
- `tests/unit/observability.test.ts` (new) — 12 machine-checked tests

Instrumentation at existing sites is strictly additive: emissions after outcome determination, exact exception-preserving rethrow, zero behavior change. Zero new dependencies. Zero migration contact (byte-confirmed independently by arsen).

### Design doctrine (binding, implemented)

1. **Totality by construction** — emission never throws, synchronous, non-blocking. The additive-only invariant is structural, not disciplinary. Tested against throwing sinks, malformed input, null events.
2. **Hygiene fail-safe** — ids and counts only (inventory draft position). Key-substring denylist redaction; non-primitive values omitted never deep-serialized; oversize strings omitted. False positives accepted in the safe direction.
3. **Error minimalism** — failure outcomes carry error constructor names only, never messages (messages can embed sensitive material).
4. **Schema fail-closed** — invalid events are not emitted raw; a schema-violation security event is emitted instead.

### Verification record

| stage | state | artifact |
|---|---|---|
| self-verification | 12/12 green, tsc clean repo-wide, eslint clean at exact head | branch ef79e474e |
| adversarial self-review | zero blocking defects; two design compromises pre-registered in file header (fallback eventType rationale; sync-sink backpressure bound) | commit ef79e474e |
| pre-verification structural checks | zero migration contact byte-confirmed | arsen heartbeat |
| independent byte-verification | **queued** | — |
| PR-time CI | **this PR** | (attaches here) |

### Registered design compromises (not silent)

- Schema-violation fallback emits under eventType `auth` — forced by closed taxonomy; violated type carried in detail; migrate if a meta-observability type is ever added.
- Default sink is synchronous `process.stdout.write` — backpressure stall possible under extreme conditions; accepted for tranche-1 because async sinks complicate additive-only invariance; tranche-2 evaluation registered.

### Honest-negative registration

- Site-level emissions verified by construction + byte inspection; live-site integration (real db/s3) not testable in lane environment — CI evidence attaches at PR time.
- Auth taxonomy coverage thin: one auth event type instrumented (password-reset-issuance); broader auth surface (login, mfa, session lifecycle) is tranche-2 scope — explicit, not silent.
- Log-hygiene scan wiring (inventory-draft requirement: credential-shaped-material scan over emitted log surface) not part of this tranche.

### Tranche-2 scope (registered, not this PR)

Broader auth event surface; async batched sink evaluation behind the same total-interface contract; alert-catalog synthetic-trigger integration; log-hygiene scan wiring.

---

*Draft assembled by data-analyst per the preparation-compression pattern validated in the retention-audit cycle. Opening requires only gh-equivalent tooling + CI evidence attachment.*
