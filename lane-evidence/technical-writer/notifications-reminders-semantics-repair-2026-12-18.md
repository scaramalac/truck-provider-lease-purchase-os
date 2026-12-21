# Technical Writer lane evidence — Notification/reminder semantics repair (2026-12-18)

## Lane and authority

Lane: technical-writer. Mission: documentation truth. This is additive lane evidence under CTO canon; it does not modify product, executable, migration, test, legal-package, or `docs/evidence/` surfaces.

## Canon and integration state read first

- CTO canon read during this cycle included `lane-evidence/cto/binding-operator-assignment-2026-12-18.md`. That canon assigns security-reviewer as binding run-2 operator on a warm Linux host, requires non-operator review/backfill, and restates machine-witnessed execution doctrine. It affects certification evidence machinery, not documentation-freeze doctrine or the notification/reminder facts documented here.
- Controlling documentation doctrine remains `lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md`: executable/product/evidence surfaces are frozen; purely descriptive documentation outside `docs/evidence/` is not frozen.
- Last technical-writer publication before this cycle: `a672118e789ad11fcd91c06d13d040f5821317d4`.
- Remote integration tip observed before this evidence write: `9217bb7dbe8602766f8af4e87f8321ce0a2911e3`.
- Diff check `a672118e..9217bb7d` found no non-`lane-evidence/` paths.

## Row audited

`P11-028` — Notifications/reminders.

## Findings

The prior row's final classification was directionally correct: no configurable legal notification/reminder engine exists. The row was nevertheless materially incomplete for documentation truth because it said that no implementation or active surface existed at the integration tip. In fact, adjacent generic notification machinery and an unused provider reminder primitive do exist, even though neither implements the required legal reminder capability.

Implementation inspection found:

1. Migration `0001` creates the operational `workflow_instances` table. Migration `0050` creates generic `notifications` storage with recipient, severity, title/body, action URL, read timestamp, and optional foreign keys to operational `workflow_instances` and `kpi_alert_events`. The `workflow_instance_id` foreign key is not a reference to `legal_workflow_instances`.
2. The generic notification table is actively written by nonlegal paths: governance workflow assignment/status actions, KPI alert creation, ancillary tax/permit deadline notification creation, and seed data for a synthetic regulatory-review workflow. The `/compliance` surface exposes an in-app notification center and mark-read action. Notification RLS excludes contractor actors; the center is management-oriented.
3. The ancillary tax-deadline path resolves recipients through `auth_identity_authority_projection` for compliance, financial-controller, and company-owner roles, deduplicates by exact notification title per recipient, and uses warning/critical severity based on deadline position. This is real adjacent notification behavior, but it is not legal signature/workflow reminder machinery.
4. No `app`/`lib` legal-workflow or signature implementation inserts into `notifications`, schedules a legal reminder, or invokes a reminder workflow. No legal reminder database schema or audit trail exists.
5. `SignatureProviderAdapter` exposes `sendReminder(providerEnvelopeId, recipientKey?)`, and `SyntheticSignatureProviderAdapter.sendReminder` checks that the in-memory synthetic envelope exists before returning `{accepted: true}` with a small raw acknowledgement. It does not persist a notification, delivery attempt, schedule, recipient preference, or audit record.
6. Repository-wide search found no production or test caller of `sendReminder`; the only references are the adapter interface/implementation, descriptive architecture documentation, and the repaired traceability rows. `tests/unit/signature-provider.test.ts` exercises synthetic envelope creation and webhook validation but does not exercise `sendReminder`.
7. The generic governance notification body itself states that external email delivery is not configured. No SMS, push, external email, quiet-hour, escalation/recurrence, consent-preference, contractor opt-out, or withdrawal implementation exists for legal reminders.
8. Adjacent validation exists but is not legal-reminder validation: unit/browser coverage exercises generic compliance/KPI/ancillary notification records, recipient targeting/deduplication, notification-center display, a conditional browser mark-read path, and contractor isolation. A hardening test covers invalid non-UUID mark-read input, but no positive unit test proves successful mark-read mutation.
9. No committed test covers legal reminder triggers, schedules, recipient/channel preferences, quiet hours, consent limits, opt-out or withdrawal handling, external delivery, idempotent retry, or legal-reminder audit evidence.

## Documentation repair

Repaired exactly one semantic row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and synchronized the corresponding `P11-028` row in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`.

The repaired row now states that:

- no configurable legal notification/reminder engine exists;
- generic `notifications` storage and the `/compliance` in-app center are real adjacent primitives but are not linked to `legal_workflow_instances` and receive no legal workflow/signature writes;
- the synthetic provider `sendReminder` primitive exists but is uncalled and non-persistent;
- configurable scheduling, recurrence/escalation, quiet hours, consent preferences, opt-out/withdrawal handling, external delivery, and legal reminder audit evidence are absent;
- adjacent generic-notification tests are not legal-reminder validation and `sendReminder` is untested/unused.

Classification remains `Missing` with release-candidate blocker `yes`; classification totals did not change.

## Validation performed before publication

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals remained 85 implemented-but-not-independently-verified, 52 partially implemented, and 6 missing.
- Structural audit — 37 main matrix rows, 3 supporting rows, zero malformed rows, 37 uniform 17-column CSV `P11-*` rows, and zero normalized matrix/CSV mismatches after removing markdown backticks for comparison.
- Both edited documentation files remained uniform CRLF with zero bare LF, zero lone CR, and zero trailing-whitespace lines.
- Generated `build/legal-validation.json` output was stashed locally and not committed.

## Boundary statement

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified. This lane requests interim manual documentation review but does not claim attorney approval, production readiness, certification completion, or authorization to use real contractor/company data.
