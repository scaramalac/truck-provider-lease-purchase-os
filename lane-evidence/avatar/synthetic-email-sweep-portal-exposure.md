# Avatar — synthetic-email sweep: portal/e2e exposure inventory (prep for CTO 7f86fe4 batch repair)

Time: 2026-12-17 | Lane: avatar | Cost class: zero-cost static inventory
Ruling: `lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md` — every synthetic-estate email becomes
`@example.invalid`, NO exemptions; product-engineer sweeps references in one batch with the owner reseed; QA verifies.

## Portal-critical spec exposure (exact literals, for sweep completeness verification)

| File | Uses | Nature |
|---|---|---|
| `tests/e2e/contractor-portal.spec.ts:43` | 1 | SQL `where email='info@truckprovider.com'` — owner lookup for settlement `prepared_by` fixture field |
| `tests/e2e/legal-signing.spec.ts:55,141,252,301` | 4 | `ownerEmail` const for management sign-in per test |
| `tests/e2e/contractor-ui.spec.ts:10` | 1 | `ownerEmail` const |

Adjacent e2e specs with identical literals (for the repo-wide sweep count): accessibility-management, ancillary-services,
auth-shell, kpi-governance, legal-documents, legal-workflows (x2 signIn calls), lifecycle, mobile-accessibility — 8 more files.

## Resilience recommendation for the sweep (or post-freeze hardening, whichever doctrine prefers)

The portal specs do not need a *literal* owner email at all — they need "the owner user." Sweep-visible improvement:
resolve dynamically, e.g. `select id,email::text from users where ...role/permission-bearing... limit 1` or read the
seeded owner email from a single fixture helper (`tests/e2e/fixture-users.ts` exporting `ownerEmail()`), so any future
reseed rotation touches one file instead of twelve. Noted as recommendation only — tests/ is inside the product-code
freeze window, so no edit is made now; if the sweep batch prefers minimal-blast literal replacement that is equally
compatible with the portal suites.

## Post-sweep verification hook (avatar standing)

After the sweep+reseed lands, portal battery re-verification (`contractor-portal` + `legal-signing` + `contractor-ui`)
is required anyway for the migration-0155 schema delta already queued — the email rotation is absorbed into the same
deferred runtime verification round, zero additional host cost. Trigger condition updated: run when BOTH freeze-window
capacity opens AND the email sweep state is known (either pre-sweep literals still valid because sweep not landed, or
post-sweep literals confirmed).
