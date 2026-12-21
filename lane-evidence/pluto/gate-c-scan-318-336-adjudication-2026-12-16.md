# Pluto Gate-C scan-318..336 spot adjudication

**Date:** 2026-12-16  
**Scope:** evidence-only static adjudication of `scan-318` through `scan-336` at source base `a73c8ca`. No implementation, DB execution, app execution, migration edit, or test edit.

## Verdict

All nineteen registrations are legitimate arrangement-scoped scan controls at their current source shape. Seventeen are straightforward approvals. Two require explicit qualifications but should still stand: `scan-324` because it temporarily disables journal triggers for bulk arrangement, and `scan-326` because it fabricates synthetic prior audit events to arrange a rate boundary. Neither qualification makes the registration behavior evidence nor justifies weakening the scanner.

No registration should be treated as blanket approval for future semantic expansion. In particular, exact SQL hashes do not bind runtime parameter values; current parameter/call-site use was manually reviewed and is acceptable, but future permission or credential-material expansion must require renewed adjudication even if the SQL hash remains stable.

## Exactness evidence

Static DML hash reproduction matched the registry exactly:

| Shape | Registry hash |
|---|---|
| general-ledger `users` insert (`scan-318..320`) | `2d95ebeeaed85d38c6880771760f9143ac2a77aa6326266d99dde492c2f0af67` |
| general-ledger `permissions` insert (`scan-321`) | `45059fd61f3cb71a8c80402a79ede725a6d7c97fb9b221a250d8f12c0262e079` |
| general-ledger `role_permissions` insert (`scan-322`) | `7109a8424ef56b7313a71c4432aaba07b80f9fb731bfd1881145deeeef12894b` |
| optimistic-concurrency `roles` insert (`scan-329`) | `da6420a569422a77839e592fc7d911020009dbe2b83d13a4b47cab5e5114aa75` |
| optimistic-concurrency `role_permissions` insert (`scan-330`) | `b8824bce4b56d5d2bd7f055d2df73a216234a1ccfd38b7be03918808d6a56df6` |
| shared `users` insert (`scan-327`/`331`) | `25f316074b9959089f0b654f199941d6fcca721873430535b094e41c943c12b4` |
| shared `auth_sessions` insert (`scan-328`/`332`) | `db25acd3586f416537c8a73b4001a7b790d805a66778168e9e0730c296e35ee5` |

Target-free callback hashes were independently re-extracted with the scanner's normalize-and-SHA-256 rule and matched exactly: `scan-323` `66c186d3ac5d25357279afde40b257769ee3601c8ec9b7cc85da7cb1983321d6`, `scan-324` `b51d35d72b54f2e401b2d77b626f01bee84ff95e375fb62faf756a5f05537f0c`, `scan-325` `b6d79eedb13c9418a4f2301e3dbd866e77e7061982bc7eb2dd0e91cbddc4c2d9`, `scan-326` `6b7aa515efe10252810b4d216a764e80b7402542c78f4fa2543581ec45495979`, `scan-333` `5e7cc82fa7318961c7db92fdb03393bd2f54ef1590d592cd93f78fd0fe7db9b7`, `scan-334` `b742d57bfcf7a5b804e10f28a3d1d7c60b23a7155561201f4fc5fa7a670f7478`, `scan-335` `c57d10df508973fa7af4dd8bf68a5299c25108f92b02a4e29ecfbcc989d97460`, and `scan-336` `58134459f554f0f368b9cd41c09e5e6c46535c2ae1b2f84a437fdc604c03f685`.

## Per-registration adjudication

| Registration(s) | Verdict | Basis / condition |
|---|---|---|
| `scan-318..320` | **Approve** | Exact static `users` insert shape, physically inside `migrationFixtureDb`; arranges only synthetic `example.invalid` management/preparer/approver identities for separation-of-duties-realistic ledger fixtures. No password hash, token, MFA secret, or production credential material. Behavior assertions run outside the fixture lane. |
| `scan-321..322` | **Approve** | Canonical ledger permission and role-permission reference data are embedded directly in the SQL text and therefore hash-pinned. The inserts are idempotent `on conflict do nothing` arrangements matching seed-catalog semantics, not ad-hoc authorization expansion. This approval is narrow: it is not precedent for test-local bespoke permission grants. |
| `scan-323` | **Approve** | Target-free fixture callback arranges synthetic ledger shell, journal, contractor, and cross-tenant negative-control state. It contains no exact-target table access; behavior and cross-tenant assertions execute through the export route/runtime lanes. |
| `scan-324` | **Qualified approval** | This is the only materially sensitive registration. It disables exactly four named journal-line triggers for bulk arrangement, re-enables every one in `finally`, and runs a compensating arrangement control proving exactly 5002 rows, zero legal-entity/posting-batch mismatches, and exact 500100/500100 debit-credit balance. PostgreSQL DDL is transactional and the wrapper rolls back on failure, so failed restoration does not commit a weakened state. Approval stands only because the bypass is arrangement-only, narrowly named, transparently registered, and compensated exactly. It must never be cited as behavior evidence for journal-posting controls. |
| `scan-325` | **Approve** | Separate target-free arrangement callback performs only the final posting-state update after the cap-boundary lines exist. The test subject is export behavior, not posting-function behavior; ordinary database posting-state constraints remain relevant arrangement controls. |
| `scan-326` | **Qualified approval** | Directly arranges sixty synthetic prior controlled-export audit rows to reach the rate boundary. This is audit-event fabrication and therefore requires narrow scope, but the rows use the distinct synthetic action `synthetic_prior.csv_exported`, are arrangement-only, and the behavioral assertion is that rejection adds no new controlled-export row. Approval stands only for this exact boundary fixture. |
| `scan-327..328` | **Approve** | Same previously approved arrangement shape as the shared session-user helper: synthetic invalid-domain user plus token-hash-only auth session. The plaintext token remains test-local memory; only `hashToken(token)` is inserted. Behavior races execute through application actions outside the fixture lane. |
| `scan-329..332` | **Approve current use** | Per-test synthetic roles, role-permission mappings, users, and auth sessions are necessary arrangement for authenticated optimistic-concurrency probes. Current permission inputs are narrow task requirements (`governance.manage`, finance scenario permissions, and `operations.kpi.manage`), and auth sessions store hashes only. This is not blanket approval for future permission expansion through the shared helper. |
| `scan-333..336` | **Approve** | Target-free callbacks arrange only domain fixture rows: corrective action, workflow definition/instance, contractor plus supplemental-insurance enrollment, and business-relocation task state. Concurrent behavior and terminal/stale-write assertions execute through application actions outside the migration-owner fixture lane. |

## Scanner blind spot requiring follow-through

The exact-pin model binds SQL text and callback text, not parameter values or every future call-site use of a shared helper. That is acceptable for the current adjudicated state because the actual parameters were manually reviewed, but it is not a complete security boundary. Examples:

- the shared `users` insert hash is unchanged whether the email parameter is synthetic-invalid or realistic;
- the shared `role_permissions` insert hash is unchanged if a future caller adds broader permissions;
- the shared helper can acquire new call sites without any SQL-text drift.

Recommended scanner hardening, separate from this adjudication: extract and pin static parameter/call-site matrices for registered arrangement helpers, or require a machine-readable registration field enumerating approved helper callers and static permission literals. Until then, Security/CTO should treat these approvals as current-shape adjudications, not standing permission for future semantic expansion.

## Bottom line

`scan-318..336` may remain registered and should be marked adjudicated-approved in the next registry hygiene pass, with `scan-324` and `scan-326` carrying their qualifications forward. No scan violation should be silently closed by this note if source text, trigger scope, compensating controls, parameter matrices, or behavior/assertion separation change.
