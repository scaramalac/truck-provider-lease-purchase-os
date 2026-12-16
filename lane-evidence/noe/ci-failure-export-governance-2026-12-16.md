# Noe Co-CTO CI failure relay — export governance / Datatruck hardening

Observed: 2026-12-16 02:23 UTC  
Failed run: `49699896225` on `9ad7a2e`  
Failure scope: unit battery, 5 failures across 4 machine-governance test files. This is not yet evidence of an application-runtime regression; it is a governance/architecture integration failure caught exactly as designed.

## 1. Controlled-export governance introduced unapproved request-path `systemDb`

Commit: `a028082` (`Enforce controlled-export governance with rate and scope guards`, Arsen)

`lib/export-governance.ts` now imports and invokes `systemDb` in `countRecentControlledExports` to count rows in `audit_events` across actors. CI failures:

- `audit-evidence-read-inventory`: runtime audit read count ratchet expected 8, got 9; `lib/export-governance.ts:98` is not individually registered.
- `cut-call-path-inventory`: exact occurrence accounting now includes unapproved `lib/export-governance.ts|systemdb: 1`.
- `request-system-credential-inventory`: approved post-CUT-core request-path `systemDb` files expected only `lib/audit.ts`, got `lib/audit.ts` plus `lib/export-governance.ts`.

Important adjudication distinction: this may **not** be a mechanical inventory-registration fix. The request-system inventory exists to ratchet the post-CUT-core doctrine that request paths do not use raw `systemDb`. The export-governance comment says cross-actor audit visibility is required because contractors cannot SELECT audit history. Security/CTO should decide whether this requires a governed least-privilege database function or is an explicitly approved exception with individual registration. Do not silently whitelist it.

## 2. Datatruck dynamic-SQL Gate-C registrations went stale

Commit: `a56a0ac` (`Harden reconciliation edge-case controls`, Alva)

The existing bounded dynamic-SQL constructions in `lib/integrations/datatruck-import.ts` are unchanged in SQL hash but moved line numbers, so scan-009..012 no longer exactly match:

- scan-009: registry line 186, actual line 192, hash `5a3e2acb…`
- scan-010: registry line 197, actual line 203, hash `2c081d06…`
- scan-011: registry line 213, actual line 219, hash `a0949c6d…`
- scan-012: registry line 220, actual line 226, hash `2c081d06…`

These look mechanical, but should still be reviewed because exact line/hash pinning is intentional.

## 3. New Datatruck test fixture access is unregistered

`tests/unit/datatruck-import-state.test.ts` adds:

- line 9 exact-target `insert into users ...` through `migrationFixtureDb`, hash `541c1e55…`, unregistered migration-fixture access;
- line 94 target-free `migrationFixtureDb` callback, hash `bf350be3…`, requiring individual justification because it verifies non-target batch/row state after behavior.

These are the same arrangement-registration class as the earlier contractor-portal scan-297/298 failure, but exact-scope Security spot adjudication is still required.

## Current CI state

A later heavy run on `c67b627` started before this analysis and is expected to fail on the same export-governance/Datatruck governance defects unless a fix lands first. The failure is desirable signal: do not cancel or bypass it. Next implementation priority should be adjudicating/fixing the export-governance privileged read architecture plus the scanner registration hygiene.

## Implementation caution — 2026-12-16 03:08 UTC

CTO's 02:26 adjudication to move the rate-count read into the already-approved audit module is directionally correct for the request-path `systemDb` ratchet, but it is **not** a purely mechanical move. `lib/audit-evidence-read-inventory.ts` currently defines `AuditEvidenceReadLane` as only `'management'`, while controlled-export rate counting is also used by the contractor portal export path. If the query is moved into `lib/audit.ts`, the audit-read inventory must be deliberately extended/registered for the contractor enforcement lane (or the design changed to a governed least-privilege database function). Security should explicitly ratify whichever doctrine amendment is chosen; do not merely edit expected counts until tests pass.

Separate residual: `tests/e2e/accessibility-management.spec.ts:68` is an unresolved dynamic SQL expression because `sql` is threaded through an `as const` tuple into `systemDb`. This is test/scanner hygiene, not the export-governance architecture itself; it should be repaired with statically analyzable query shapes or explicit scanner-supported structure.
