# ROB finding — freeze-seed-readiness spec joins owner-only `users` under system lane
Filed: 2026-12-16, against tip 8440361 (regression introduced by fc44bd2 "test(ci): align
seed and protected-table regression expectations")

## Defect
`tests/unit/freeze-seed-readiness.test.ts` (post-fc44bd2) runs the portal-contractor query via
`systemDb` (= `withDbContext({actorType:'system'})`, no org context) with a NEW direct
`join users u on u.id=cu.user_id` + `u.email in (...)` predicate.

`users` is RLS-locked to the migration owner only: single policy
`migration_owner_control_plane` on role oid 10, qual `true`. NO runtime actor lane can read
`users` — verified live:
- as `lpos_runtime_system`, `app.organization_id=''` → `select count(*) from users` = 0
- as `lpos_runtime_system`, org set to ec0f200a → synthetic contractor users still 0
- `contractor_users`/`contractors` are visible to the system lane (15/293 rows) — only
  `users` is owner-only. The governed surface is `auth_identity_user_projection`.

## Consequence
The spec deterministically fails under separated least-privilege CI roles:
`expected [] to have a length of 4 but got 0` — reproduced live on rob fixture DB at tip
8440361 (all four synthetic portal contractors + users present, verified via owner psql).

## Why it went green for QA
QA's own evidence (c45029e lineage) documents running with a workstation-local
`NODE_OPTIONS --require qa-pg-runtime-rewrite.js` runtime-URL shim rewriting the system
lane to the owner — masking the RLS. Canonical separated-role CI will fail the same way
my run did; the shim is non-committed and does not alter the code defect.

## Suggested repair direction (verification lane does not prescribe)
Drop the direct `users` join; derive email distinctness via `auth_identity_user_projection`
(already used later in the same spec) or via `contractor_users` + email stored on contractors
(`c.email` already carries the expected synthetic address — the join adds no coverage).
Also newly unregistered in Gate-C: freeze-seed-readiness systemDb select (line 15) and
contractor-signing-isolation fixture insert (line 86) + 2 unresolved_sql interpolations —
7 violations at 8440361 needing registration or rewrite.

Lane: ROB | refs: tests/unit/freeze-seed-readiness.test.ts:15-36, lib/db.ts:28-44

## RESOLVED upstream — f91a5ad "test(ci): preserve Gate-C pins in hygiene repair"
Dropped the direct `users` join (distinct-on legal_name; c.email carries the synthetic
address; no users-table access at all). Re-verified live at f91a5ad: spec 1/1 PASS under
separated roles, signing-isolation 7/7, Gate-C scan 0-viol ready=true — the unregistered
systemDb select disappeared with the join.
