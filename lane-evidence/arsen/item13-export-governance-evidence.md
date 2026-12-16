# Arsen lane evidence — export-governance runtime remediation + item 13

Date: 2026-12-16. Branch: devin/phase11-ancillary-election-consent.

## Part 1 — controlled-export runtime architecture remediation (fleet-critical)

NOE relayed the verified failure: heavy CI run 49708252453 red because
`countActorControlledExportEvents` read through systemDb, and production-like
request serving deliberately carries no `DATABASE_URL_SYSTEM` — every guarded
export 500'd, 17 E2E tests down, all heavy validations since ead7e42 red.

Implemented NOE's architecture 1 exactly, following the audit_insert_scoped
precedent (0225/0226/0231):

- `db/migrations/0237_controlled_export_rate_count_scoped.sql`: governed
  SECURITY DEFINER function. Actor class derived only from the registered
  request-runtime role via `runtime_actor_role_policy` (session_user) —
  caller input cannot forge it. Counted actor pinned to the transaction user
  context (`app_current_user_id()`), organization validated fail-closed
  against the transaction organization context, window bounded to positive
  integer minutes within one day, output cardinality only — no rows, event
  content, or chain material. Registered in
  `runtime_security_definer_function_policy` with execution allowed for
  exactly the management and contractor lanes; privileges aligned atomically
  in the same migration; ownership/registration asserted in-transaction.
  RLS correctness: inside definer execution the migration-owner role resolves
  through the 0223 role-derived identity as system class, satisfying the
  forced-RLS select policy — the same mechanism audit_insert_scoped relies on.
- `lib/audit.ts`: `countActorControlledExportEvents` now invokes the governed
  function through `withDbContext` on the actor's own request-runtime
  credential. Zero systemDb usage for enforcement reads; lib/audit.ts returns
  to exactly one systemDb occurrence (the pre-existing fallback insert).
- Inventory rebalances (the scanner end-state is machine-verified):
  - audit-evidence-read-inventory: registration removed — no runtime
    audit_events SQL exists for the path at all; findings 9→8, zero in
    lib/audit.ts; lane union reverted to management-only.
  - cut-call-path-inventory: systemDb-coverage entry removed (nothing to
    cover); `controlled_export_rate_count_scoped` registered in
    approvedGovernedFunctionNames beside audit_insert_scoped; occurrence
    accounting rebalances exactly (lib/audit.ts systemdb:1 = fallback only).
  - docs/CUT_CALL_PATH_INVENTORY.md row removed in sync.
- What was NOT done, per NOE: request-server credential separation untouched,
  guard not weakened, no expected-count editing.

## Part 2 — item 13: export-regime extension + wiring-pin restoration

(a) Regime extended to every remaining attachment-serving route. Beyond the
adjudicated list, three more surfaced during negative-control design:
`legal-documents/version/[versionId]/{pdf,docx}` and
`template/[templateId]/redline` serve the exact artifact bytes the governed
package-zip carries in bulk — leaving them ungoverned would bypass the
boundary member-by-member. Uniform doctrine documented in
docs/export-governance.md: a route is a controlled export iff it responds
with content-disposition attachment; inline rendering is application display,
not export.

- Management bulk (organization grain): reports/performance.{csv,pdf,xlsx},
  legal-documents/package-zip. The package-zip was restructured so the
  contract_package_assemblies row persists only after the guard passes — a
  rejected export now leaves no assembly record, no evidence event, no
  disclosure.
- Contractor self-service (contractor grain): portal/performance-report.pdf.
- Single-artifact downloads (record grain, rowCount 1):
  documents/[documentId]/download (dynamic lane: contractor actors guarded
  and evidenced as contractor, management as management), legal-version
  pdf/docx, redline diffs. profitability-pdf was already record-grain from
  item 8.
- Fingerprints: exact-response-byte sha256 everywhere; document downloads bind
  the integrity-verified object sha256; package-zip binds the assembly hash
  (which is exactly the sha256 of the zip bytes).
- Ordering machine-pinned in every route: guard evaluation → rejection return
  → evidence recording → response bytes.

(b) Wiring-pin restoration — `tests/unit/export-governance-wiring.test.ts`
(9 tests): per-route pins for guard/evidence/purpose/artifact-hash
references, guard-before-evidence ordering, rejection-before-evidence
ordering, adjudicated grain literal and no other; the negative control
enumerates every attachment-serving route file and requires exact set
equality with the controlled inventory (a new unguarded export route fails, a
dropped enforcement fails, a stale inventory entry fails); definer-architecture
pins binding guard → governed helper → migration registration; vacuity
control proving the assertions engage.

## Validation

- Governance ratchets: 15/15 scanner suites (audit-evidence-read-inventory
  5/5, cut-call-path-inventory 10/10), 18/18 across fallback-exception +
  export-governance + wiring pins. Scanner end-state: 8 runtime audit_events
  reads, zero in lib/audit.ts.
- request-system-credential-inventory: exact-inventory ratchets pass; two
  line pins moved 17→29 (download) and 45→59 (package-zip) matching the
  wiring insertions exactly, no new fallback entries. The live-database
  invariant test is environmental-only locally (no DATABASE_URL_SYSTEM in the
  lane shell — identical on a clean tree).
- typecheck 0 errors; secret scan 1169 files clean; lint/build/legal per
  battery.

## Watch items

- Item 12's accounting_system aliasing decision remains documented in
  0413b71 for review.
- The count helper remaining in lib/audit.ts is deliberate minimal-churn: the
  systemDb adjudication that placed it there is moot under the definer
  architecture, but the module remains the coherent home for audit-evidence
  machinery.

## Lane arc addendum — CI-RED cause 1 and items 10–12 (heartbeat consolidation)

- CI-RED cause 1 (`864741d`): systemDb removed from lib/export-governance.ts
  into the governed lib/audit.ts helper with inventory registrations;
  superseded architecturally by the 0237 definer remediation above, which
  eliminates the systemDb dependency entirely rather than relocating it.
- Item 10 (`9cefd71`): CI-gate evidence drift guard — machineReadDocPrefixes
  pinned exactly against the canonical tuple parsed from ci-heavy-gate.py
  with a mutation negative control; upstream 0728e16 had already consumed
  the manual_rerun retraction. 17/17.
- Item 11 (`aa5f50c`): eld_provider/gps_provider provider-neutral adapter
  frameworks — hours-of-service and position projections, reference-mapping
  validation, reconcile dispatch and control-total merge wiring, additive
  fixtures, 26/26 adversarial edge tests, zero regressions (78/78).
- Item 12 (`0413b71`): generic accounting journal-export reconciliation on
  the registered accounting_system key (aliasing decision documented in the
  commit — no fleet adjudication existed for the literal accounting_provider
  key and accounting_system was greenfield). Double-entry-consistent batch
  projection, canonical sorted-tuple line comparison, absent-as-zero amount
  normalization per ledger doctrine, 16/16 tests.
