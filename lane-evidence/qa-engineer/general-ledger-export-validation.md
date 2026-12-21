# General-ledger export route and evidence validation

Timestamp: 2026-12-16T10:21:38Z
Item: 2, area 2 (general-ledger export route + controlled-export evidence)
Validation integration HEAD: `d7628508c8930fdeb22686c5b824b913699ccaef`

## Added coverage

`tests/unit/general-ledger-export.test.ts` adds 6 database-backed boundary tests with 42 assertion expressions. Test-file working-tree sha256: `50c49c35f7dfa7633a7310fee79c25b13886553ea6a221a0f18cb59074e28ea6`; 23,923 bytes; 445 lines. The suite covers:

1. Exact organization-scoped CSV bytes and content-bound controlled-export evidence, including exact response headers, exact CSV header/order/escaping, entry-date ordering, same-entry-date `created_at` ordering, journal-line ordering, contractor joining, formula-like text preservation, and cross-tenant negative controls (`CROSS_TENANT_EXPORT_MARKER`, `CROSS_TENANT_LINE_MARKER`, `CROSS_TENANT_BALANCING_MARKER` absent).
2. Empty-ledger export returning exactly the header and recording exact zero-row evidence.
3. Exact 60-per-60-minute management controlled-export rate boundary: status 429, exact rejection text, and no 61st evidence row.
4. Exact 5000-data-row cap: 5001 total CSV lines including the header, cap lines 1 and 5000 present, line 5001 absent, and evidence recording `rowCount: 5000` with exact content hash/byte length.
5. Missing `reports.export_scoped` permission preventing all controlled-export evidence writes.
6. Exact `exportPurpose` control-character stripping, whitespace collapsing, truncation to 120 characters, non-string coercion, empty fallback, and management-review fallback.

The positive export evidence assertions compare `audit_events.after_hash` with the sha256 of the exact response bytes and compare `after_reference` exactly with artifact `general_ledger`, format `csv`, normalized purpose, organization grain, row count, byte length, and `contentFingerprinted: true`. The standard fixture deliberately inserts the same-date entries and same-entry lines contrary to their `created_at` ordering so the exact output cannot pass accidentally through insertion order when ordering keys are regressed.

## Fixture/control-plane arrangement

Ledger arrangement requires database-enforced separation of duties. The fixture creates distinct active synthetic users and organization-scoped roles for poster/preparer/approver, and defensively upserts the canonical ledger permission and role-permission rows because the fresh validation database is not seed-dependent. Posted journal entries are arranged as draft entries, then balanced lines, then posting-state updates so the database posting validator executes.

The 5000-row cap fixture is intentionally performance-optimized arrangement, not behavior evidence: inside one migration-owner arrangement transaction it temporarily disables exactly `enforce_journal_line_legal_entity_trigger`, `validate_journal_line_legal_entity_trigger`, `prevent_posted_journal_line_insert_trigger`, and `enforce_journal_balance_trigger`; re-enables every one in `finally` before commit; then performs a compensating arrangement control proving exactly 5002 rows, zero legal-entity/posting-batch mismatches, and exact balanced debit/credit totals of 500100 cents each. A separate arrangement transaction performs the posting update, so ordinary posting validation still executes before export behavior. This arrangement is transparently registered for security spot adjudication.

Gate-C scan-control registrations `scan-318` through `scan-326` pin the exact users/permissions/role-permissions inserts and the target-free migration-owner fixture callbacks used by this suite. They are arrangement-only registrations pending security-reviewer spot adjudication; behavior and post-state evidence assertions execute outside `migrationFixtureDb`.

## Validation results

Validation subject: QA worktree at integration commit `d7628508c8930fdeb22686c5b824b913699ccaef`; host `win32`; Node `v24.15.0`; synthetic isolated database `lease_purchase_os_qa3`, migrated through `0240_lifecycle_submission_idempotency.sql` (schema migration rows also include `0239_launch_gate_approval_identity.sql` and `0238_org_scoped_pending_invitations.sql`); no production data or credentials.

- `NODE_OPTIONS="--require C:/Users/scara/AppData/Local/Temp/qa-pg-runtime-rewrite.js" npx vitest run tests/unit/general-ledger-export.test.ts --reporter=verbose --pool=threads` — exit 0; execution witness: 1 test file passed, 6/6 tests passed, duration 124.72s under concurrent fleet load. Individual witnesses included exact-byte/evidence test 20.041s (explicit 30s fixture timeout) and cap-boundary test 27.472s.
- `npm run typecheck` — exit 0.
- `npx eslint tests/unit/general-ledger-export.test.ts scripts/gate-c-evidence-registry.ts` — exit 0.
- `npm run scan:secrets` — exit 0; execution witness: 1611 tracked files inspected.
- `npm run scan:host-paths` — exit 0; execution witness: 1611 tracked files inspected.
- `npm run scan:ci-concurrency` — exit 0; execution witness: push concurrency remains per-SHA with push cancellation disabled.
- Gate-C repository evaluator plus positive controls — exit 0; execution witness: 0 repository violations, positive controls passed, 59 controls evaluated. The command used `analyzeRepository`, `evaluateGateCRepositoryScan`, and `runGateCPositiveControls` and failed closed on any violation or positive-control failure.

## Local lane caveat

The workstation's pre-existing PostgreSQL cluster does not expose administrator authority to provision the documented CI runtime roles, and those pre-existing synthetic role passwords are unavailable to this lane. Focused local execution therefore used a non-committed driver-level shim for request-runtime database URLs, mapping them to the local migration-owner login while preserving the logical actor type/organization/user transaction context. Arrangement remained on `migrationFixtureDb`; route behavior and evidence assertions used the management request-runtime lane. This validates organization-scoped behavior, RLS-visible row selection, controlled-export evidence, and transactional database behavior, but it does not prove authentication as the exact least-privilege CI runtime logins. CI provisions the canonical separated runtime roles and remains the exact-lane gate.
