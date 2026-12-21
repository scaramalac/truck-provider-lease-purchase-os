# Technical writer lane evidence — legal deadline engine semantics repair

Date: 2026-12-18
Lane: technical-writer
Cycle: 33
Requirement row: P11-031 Legal deadline engine
Integration branch: devin/phase11-ancillary-election-consent

## Canon and integration state read

- Read `lane-evidence/cto/operator-liveness-escalation-2026-12-18.md`, the newest CTO canon at the time of repair. It concerns binding-run operator liveness, security-reviewer escalation, witness-git-trust repair, and run-2 sequencing. It does not alter documentation-freeze doctrine or the implementation facts in this row.
- Compared the integration tip after cycle 32 (`c502b3e19a2d8649585e62248a5c1048e664766c`) with the current origin tip before repair (`aa4f2dcc7c3067f6025cffc1e78c782f417e0cab`). Intervening integration movement was lane-evidence-only; no product, migration, test, script, legal-package, or documentation-implementation input changed outside lane evidence.
- Rebased the documentation lane onto `aa4f2dcc7c3067f6025cffc1e78c782f417e0cab` before publication.

## Documentation drift found

The prior P11-031 row was directionally correct that the legal deadline engine is missing, but it was materially under-specified and overbroad in its “nothing exists” implication. It reduced the implementation to an unused table and dashboard count without defining the schema/control boundary, and it did not distinguish absent legal-deadline machinery from adjacent non-engine deadline behavior elsewhere in the product.

Specific drift:

1. The row did not state the actual `legal_deadlines` shape: workflow/required-document links, free-text `deadline_type`, `due_at timestamptz`, open/met/overdue/waived_not_permitted/cancelled status, blocking flag, JSON evidence, RLS, and an organization/due/status index.
2. The row did not state the decisive negative fact precisely: no migration, seed, service, route, job, or test inserts, updates, or computes a `legal_deadlines` row.
3. The row did not state that `/legal-workflows` only displays a management open-row count labeled `deadline engine foundation present`; it has no deadline queue/detail surface. Migration `0106` gives management/system control over the table but creates no contractor read policy for `legal_deadlines`.
4. The row omitted manifest posture: all 49 manifest entries still say `pending counsel-approved deadline matrix`; 48 say expiration is not currently specified, while Insurance Elections and Certificates alone says insurance/policy expiration must be tracked.
5. The row omitted adjacent non-engine behavior that can be mistaken for the legal deadline engine: transaction input validation requires payment/title/escrow deadline entries and rendering carries them as document text; escrow closure computes 30/45-day refund dates on `escrow_accounts`; `/escrow-reserves` and `/operating-kpis` surface refund deadline/overdue visibility; ancillary tax and shared operational workflows have separate nonlegal deadline/notification machinery.
6. The validation column was true but too compressed to distinguish absent engine tests from adjacent tests that exercise contract deadline inputs, escrow refund lifecycle behavior, KPI refund timing, or ancillary tax notifications without testing `legal_deadlines`.

## Implementation facts verified

Read/inspected these sources without modifying them:

- `db/migrations/0106_legal_workflow_foundation.sql`
- `db/migrations/0040_settlement_escrow_operational_accounting.sql`
- `app/(authenticated)/legal-workflows/page.tsx`
- `app/(authenticated)/escrow-reserves/page.tsx`
- `app/(authenticated)/operating-kpis/page.tsx`
- `lib/actions/escrow.ts`
- `lib/kpi.ts`
- `lib/actions/contracts.ts`
- `lib/contracts/field-dictionary.ts`
- `lib/contracts/rendering.ts`
- `lib/actions/governance.ts`
- `lib/ancillary/tax-deadline-notifications.ts`
- `legal-package/phase11-legal-document-manifest.json`
- `tests/unit/contract-generation.test.ts`
- `tests/unit/contract-rendering.test.ts`
- `tests/e2e/settlement-escrow.spec.ts`
- `tests/unit/kpi-operating-calculations.test.ts`
- `tests/unit/recipient-resolution-cutover.test.ts`

Relevant verified behavior:

- Exact-source inspection finds `legal_deadlines` only in migration `0106` and the `/legal-workflows` summary count. No seed, service, action, route, scheduler, job, or committed test writes or computes rows in that table.
- The command-center count is a literal count of open rows. Because the application contains no writer, that count is structurally zero in ordinary application operation even though manual database manipulation could create rows.
- `legal_deadlines` is included in the management/system RLS loop, but no later contractor select policy exists for it. Contractors therefore have no portal-visible legal deadline surface.
- Contract generation validates that `contractualDeadlines` are present and includes payment/title/escrow deadline keys; rendering writes those values into generated document text. That is static transaction input/document language, not a legal deadline engine.
- Escrow closure writes `termination_date + 30 days` as the internal refund target and `termination_date + 45 days` as the applicable legal refund deadline on `escrow_accounts`; refund KPI/page surfaces use those fields. This is domain-specific escrow refund tracking and does not instantiate `legal_deadlines` or create escalation/blocking behavior.
- Operational `workflow_instances` and ancillary tax/permit notifications have deadline concepts, but they are separate nonlegal systems. Their existence does not implement the Phase 11 legal deadline engine.

## Validation evidence assessment

- No direct legal deadline engine test corpus exists.
- `tests/unit/contract-generation.test.ts` covers required contractual-deadline input validation but not a persistent legal deadline record.
- `tests/unit/contract-rendering.test.ts` supplies deadline values to rendering fixtures but does not test deadline calculation or monitoring.
- `tests/e2e/settlement-escrow.spec.ts` exercises the escrow close/refund flow and final accounting document creation but does not assert exact computed 30/45-day dates.
- `tests/unit/kpi-operating-calculations.test.ts` covers refund-cycle timing, and `tests/unit/recipient-resolution-cutover.test.ts` covers ancillary tax-deadline notification targeting/deduplication. These are adjacent domain tests, not legal deadline engine evidence.
- No committed test covers legal deadline calculation, jurisdiction/timezone behavior, automatic met/overdue transition, escalation, blocking behavior, waiver/override governance, expiration or renewal automation, contractor visibility, or deadline evidence integrity.

## Repair performed

- Rewrote only the P11-031 row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`.
- Rewrote only the P11-031 row in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` and synchronized its implementation, dependency, interface, test, evidence, status, next-action, blocker, defect, approval, and audit-note fields.
- Kept P11-031 classified as `Missing` and kept it marked as a release-candidate blocker; classification totals remain 84 implemented-not-independently-verified, 54 partially implemented, and 5 missing.
- No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified.

## Validation results for this repair

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — passed, 31/31 tests.
- `npm run validate:legal` — passed with execution blockers: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations; canonical LF manifest SHA-256 `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; counts included 84 implemented-not-independently-verified, 54 partially implemented, and 5 missing.
- Structural audit — 37 main matrix rows, 3 supporting rows, zero malformed rows, 37 uniform 17-column CSV `P11-*` rows, and zero normalized matrix/CSV mismatches after accounting for intentional Markdown backtick formatting.
- Both edited documentation files remained uniform CRLF with zero trailing-space or trailing-tab lines.
- Generated `build/legal-validation.json` output was stashed locally as `cycle33 generated legal-validation artifact` and was not committed.

## Boundary

This is a documentation-truth repair only. It does not implement the legal deadline engine, approve a counsel deadline matrix, create deadline/escalation behavior, or authorize production use.
