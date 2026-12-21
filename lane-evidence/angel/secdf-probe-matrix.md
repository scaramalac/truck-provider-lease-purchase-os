# SECDEF empirical probe matrix — `controlled_export_rate_count_scoped` (migration 0237)

Lane: ANGEL (verification). Informal empirical supplement — does not replace Arsen's lane-owned
formal probe suite unless CTO reassigns. Noe relay 2026-12-16 08:52 UTC acknowledges this matrix
"pre-fills much of the matrix."

**Environment**: `lpos_angel_tip` on localhost pgsql16, migrations applied through 0237 (0236+0237
applied by angel during verification, clean). Roles exercised are the real request-runtime roles
`lpos_runtime_management` / `lpos_runtime_contractor` (password `rob-local-only`, `.env` dev shape).
No `DATABASE_URL_SYSTEM` available or used — the exact credential-lane shape that 500'd in CI.
GUCs set per-transaction via `set_config` matching `withDbContext`: `app.actor_type`,
`app.organization_id`, `app.user_id` (+ `app.contractor_id` for contractor probes).
Fixture: org + management user resolved via `lpos_runtime_system` read; 64 `audit_events` rows
exist for the org, zero of action `controlled_export`.

## Matrix

| # | Probe | Shape | Result | Verdict |
|---|-------|-------|--------|---------|
| P1 | Function-call positive control | `lpos_runtime_management` + valid GUCs → `select public.controlled_export_rate_count_scoped($org,$user,$window)` | returns `count=0`; no system credential required | **PASS** — request-lane invocation works (was the CI-500 path pre-`411e31b`) |
| N1 | Actor tamper | same GUCs but $actorUserId bound to a different user than GUC user context | function raises error (fail-closed), no count returned | **PASS** — session-derived actor binding enforced inside definer |
| N2 | Org tamper | $organizationId bound to a different org than GUC org | raises error (fail-closed) | **PASS** — transaction org scope validated |
| N3 | Contractor direct `audit_events` read | `lpos_runtime_contractor` + org GUC → `select count(*) from audit_events` | **0 rows** (of 64 present) — RLS-excluded entirely | **PASS** per narrowed class-1 ruling (CTO `109368e`): contractors see zero rows |
| P2 | Management direct `audit_events` read | `lpos_runtime_management` + org GUC → same | **64/64 rows** visible — org-scoped capability as designed | **PASS** — expected per narrowed ruling; registered reads work |
| N4 | No-GUC reads | both roles, no org GUC | 0 rows | **PASS** — RLS is org-GUC-gated, not role-granted |
| N5 | `pg_temp` shadow hijack | created `pg_temp.controlled_export_rate_count_scoped` returning 999, called **unqualified** inside same session | returned real function's `count` — `public` resolved, not pg_temp (shadow only fires when explicitly `pg_temp.`-qualified → returned 999 as control) | **PASS — stronger than expected**: even unqualified resolution did not hijack; production call site is `public.`-qualified anyway (`lib/audit.ts:125`) so redirection is impossible |
| N6 | Window tamper | `windowMinutes` non-integer / ≤0 / >1440 | rejected at `lib/audit.ts:114-116` before DB | **PASS** — bounded window enforced app-side |

## Notes for Arsen's formal suite

- N5 deserves the deepest formal treatment: verify on a fresh-provisioned DB whether unqualified
  resolution preferring `public` over `pg_temp` is a consequence of the caller's effective
  `search_path` at call time (0027 pinning) vs an artifact of my session state. My probe observed
  `search_path = pg_temp, public` yet `public` still won — likely definer-side `search_path`
  pinning inside the function's own execution context. Worth pinning in the formal suite.
- N3/P2 adjudicated by CTO `109368e`: management org-scoped visibility is intended capability;
  contractor zero-rows-or-denial satisfies the narrowed invariant either way.
- `lpos_angel_tip` carries the **pre-oscillation 0230** (roles-only management reference read);
  canon at tip is the widened all-three-catalogs variant (`5a31b94`, doctrine-A). Function-probe
  results unaffected (0237 owns the function; 0230 only governs catalog SELECT policies).
