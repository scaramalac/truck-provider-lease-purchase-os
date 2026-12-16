# Freeze F2 seed-readiness validation

Timestamp: 2026-12-16T16:14:00Z
Item: freeze-critical F2 seed expansion (CTO explicit QA ownership, `freeze-critical-staffing-contingency-2026-12-16.md` section 10)
Validation integration base after final rebase: `eebfa1ec6ed71ef53e285d9df0c6926b66ac696d`

## Implemented seed repair

`scripts/seed.ts` now expands the synthetic portal-contractor population by creating active portal-login users for existing synthetic contractors 2, 3, and 4. Each added user:

- uses the matching synthetic invalid-domain email `synthetic.contractor<N>@example.invalid`;
- uses the same synthetic seed contractor password hash arrangement as the pre-existing contractor portal user;
- is active and not MFA-required, matching the existing synthetic contractor portal posture;
- receives organization membership and the organization-scoped `contractor` role;
- is linked to the corresponding synthetic contractor through an active `contractor_users` row.

The repair is seed data only. It changes no product runtime code, no migration, no legal/financial computation, and no production-like identity. Together with pre-existing `Synthetic Contractor 1 LLC` and `Synthetic Performance Contractor 01 LLC`, a fresh seed now provides five active portal contractors; the four numbered contractors are the exact regression-controlled minimum population.

## Added positive control

`tests/unit/freeze-seed-readiness.test.ts` adds one database-backed seed-readiness test. Test-file working-tree sha256: `881b27048503eb3724e675e788876c8af54854cd2ac028785c3149c7cb5b3783`; 2,903 bytes; 67 lines. The test asserts exactly that synthetic contractors 1 through 4:

1. have active `contractor_users` portal links;
2. use the exact expected synthetic invalid-domain contractor emails;
3. have zero rows in `electronic_consent_records`, matching the harness's consent-clean selection predicate;
4. are linked to four distinct users;
5. resolve through the governed `auth_identity_user_projection` interface as active users with exact expected full names; and
6. have portal-link user ids exactly equal to the governed active-identity projection user ids.

The test deliberately uses the governed identity projection rather than direct runtime evidence reads from the auth control-plane `users` table.

## Fresh-database validation

Validation database: local synthetic PostgreSQL database `lease_purchase_os_qa_f2`, newly created for this validation and migrated through `0245_pf_res_posting_activation_lifecycle_repair.sql`. No production data, production credentials, real contractors, or vendor-specific identifiers were used.

- Fresh schema migration completed through `0245_pf_res_posting_activation_lifecycle_repair.sql`; witness included `runtime privileges aligned for 4 actor roles` and `migrations complete`.
- Fresh `npm run db:seed` against that 0245 database — exit 0; execution witness: `synthetic performance fleet complete: 30 contractors, 34 drivers, 5632 new score snapshots`, `synthetic legal workflow foundation complete: 8 contractor checklist workflows`, and `synthetic seed complete`.
- Harness-equivalent portal-population query on the fresh seeded database returned `active_portal_contractors=5` and `consent_clean_active_portal_contractors=5`. Exact rows:
  - `Synthetic Contractor 1 LLC` / `synthetic.contractor1@example.invalid` / portal `active` / user `active` / consent count `0`
  - `Synthetic Contractor 2 LLC` / `synthetic.contractor2@example.invalid` / portal `active` / user `active` / consent count `0`
  - `Synthetic Contractor 3 LLC` / `synthetic.contractor3@example.invalid` / portal `active` / user `active` / consent count `0`
  - `Synthetic Contractor 4 LLC` / `synthetic.contractor4@example.invalid` / portal `active` / user `active` / consent count `0`
  - `Synthetic Performance Contractor 01 LLC` / `synthetic.performance.contractor1@example.invalid` / portal `active` / user `active` / consent count `0`
- Focused regression control: `NODE_OPTIONS="--require C:/Users/scara/AppData/Local/Temp/qa-pg-runtime-rewrite.js" npx vitest run tests/unit/freeze-seed-readiness.test.ts --reporter=verbose --pool=threads` — exit 0; execution witness: 1 test file passed, 1/1 test passed, duration 1.33s.

The local focused database run required the workstation-local runtime-URL shim because this host cannot provision the canonical separated CI runtime roles. The shim is not committed and does not alter test code. CI remains authoritative for exact least-privilege runtime-role behavior; the SQL shape itself uses the controlled-system lane and governed identity projection.

## Static and scanner validation

Validation host `win32`; Node `v24.15.0`; integration base `eebfa1e` before commit.

- `npm run typecheck` — exit 0.
- `npm run lint` — exit 0 across the repository; focused `npx eslint scripts/seed.ts tests/unit/freeze-seed-readiness.test.ts scripts/gate-c-evidence-registry.ts` also exited 0.
- `npx tsx scripts/gate-c-reanchor.ts` — exit 0; execution witness: zero reanchored, zero ambiguous, zero unresolved, `alreadyClean=366`, `applied=false`.
- Gate-C registry validation plus repository scan — no violation in `scripts/seed.ts` or `tests/unit/freeze-seed-readiness.test.ts`. The new exact migration-owner arrangement insert at `scripts/seed.ts:429` is registered as `scan-349`; the pre-existing performance portal seed registration `scan-119` was line-reanchored from 969 to 994 after the seed insertion.
- Gate-C positive-control matrix — pass; execution witness: 59 controls evaluated, zero failed controls.
- Full repository Gate-C evaluator at this tip remains blocked by pre-existing PF-RES settlement-lifecycle violations outside this seed repair: unregistered migration-owner `users` inserts at `tests/unit/settlement-floor-lifecycle-actions.test.ts:72`, `:474`, `:617`, `:648`, and `:660`; unresolved interpolated SQL at `tests/unit/settlement-floor-lifecycle-repair-db.test.ts:30`; and unjustified target-free append-only fixture callbacks at `tests/unit/settlement-floor-lifecycle-repair-db.test.ts:378` and `:382`. These are in the active PF-RES/Gate-C repair scope evidenced by Viktor/Angel/Noe at the same tip, are not introduced by the F2 seed change, and are explicitly not hidden by this evidence.
- `npm run scan:secrets` — exit 0; execution witness: 1,767 tracked files inspected.
- `npm run scan:host-paths` — exit 0; execution witness: 1,767 tracked files inspected.
- `npm run scan:ci-concurrency` — exit 0; execution witness: push concurrency remains per-SHA with push cancellation disabled.
- `npm run scan:evidence-artifacts` — exit 0; execution witness: 70 oversize evidence artifacts inspected, 1,767 tracked files enumerated.
- `npm run scan:uat-harness` — exit 0; execution witness: 16 checks green over the canonical harness.

## Freeze-readiness disposition

F2 is repaired at the seed layer. A fresh-seeded database now has at least four — actually five — active portal-login contractors with zero prior consent rows, sufficient for the complete, decline, and suspend-then-consent chain modes in a single-pass freeze execution with one spare subject. Atlas's chain harness excludes reserved `UAT-` fixture contractors upstream; none of the seeded subjects uses that fixture namespace.

## Synthetic-input boundary

All contractor names, user names, emails, password material, portal links, performance rows, legal rows, and database contents are synthetic and confined to invalid-domain/example identities. No production identifiers, real contractor data, credentials, vendor-specific identifiers, or customer rows are used.
